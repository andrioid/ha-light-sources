import { LitElement, html, nothing, svg } from "lit";
import { styles } from "./styles";
interface Hass {
  callWS<T>(request: Record<string, unknown>): Promise<T>;
}
interface Light {
  id: string;
  name: string;
  entity: string;
  dim: boolean;
  color: boolean;
  available: boolean;
}
interface Controller {
  ieee: string;
  device_id: string;
  model: string;
  name: string;
  keys: string[];
}
interface Binding {
  ieee: string;
  device_id: string;
  key: string;
  behavior: string;
}
interface Managed {
  id: string;
  enabled: boolean;
  overrides: Record<string, number>;
  buttons: Binding[];
}
interface Period {
  name: string;
  start: string;
  brightness: number;
  kelvin: number;
}
interface Settings {
  enabled: boolean;
  lights: Managed[];
  periods: Period[];
}
interface Snapshot {
  received: boolean;
  lights: Light[];
  controllers: Controller[];
  settings: Settings;
  revision: number;
}
type Editor =
  | { kind: "add" }
  | { kind: "button" | "brightness" | "remove"; id: string; index?: number }
  | { kind: "period"; index?: number };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const label = (key: string) =>
  key === "pair" ? "Up + Down" : Number(key) ? "Key " + key : cap(key);
const time = (p: Period) =>
  Number(p.start.slice(0, 2)) * 60 + Number(p.start.slice(3));
const icon = (name: string) => html`<ha-icon .icon=${"mdi:" + name}></ha-icon>`;
class LightSourcesPanel extends LitElement {
  static styles = styles;
  static properties = {
    hass: { attribute: false },
    data: { state: true },
    error: { state: true },
    query: { state: true },
    tab: { state: true },
    expanded: { state: true },
    editor: { state: true },
    device: { state: true },
    newLight: { state: true },
    busy: { state: true },
    minute: { state: true },
  };
  hass?: Hass;
  data?: Snapshot;
  error = "";
  query = "";
  tab = "lights";
  expanded = "";
  editor?: Editor;
  device = "";
  newLight = "";
  busy = false;
  minute = 1325;
  get config() {
    return this.data!.settings;
  }
  get dialog() {
    return this.renderRoot.querySelector("dialog")!;
  }
  get available() {
    return this.data!.lights.filter(
      (x) => x.available && !this.config.lights.some((l) => l.id === x.id),
    ).sort((a, b) => a.name.localeCompare(b.name));
  }
  info(id: string) {
    return this.data!.lights.find((l) => l.id === id);
  }
  controller(ieee: string) {
    return this.data!.controllers.find((c) => c.ieee === ieee);
  }
  protected firstUpdated() {
    void this.load();
  }
  private async load(settings?: Settings) {
    if (this.busy) return;
    this.busy = true;
    this.error = "";
    try {
      this.data = await this.hass!.callWS<Snapshot>(
        settings
          ? {
              type: "light_sources/save",
              settings,
              revision: this.data!.revision,
            }
          : { type: "light_sources/inventory" },
      );
      if (this.editor) this.close();
    } catch (err) {
      this.error =
        (err as Error).message ||
        "Unable to reach Light Sources. Refresh to retry.";
    } finally {
      this.busy = false;
      this.requestUpdate();
    }
  }
  async edit(e: Editor) {
    this.error = "";
    this.device =
      e.kind === "button" && e.index !== undefined
        ? this.config.lights.find((l) => l.id === e.id)!.buttons[e.index].ieee
        : (this.data?.controllers[0]?.ieee ?? "");
    if (e.kind === "add") this.newLight = this.available[0]?.id ?? "";
    this.editor = e;
    await this.updateComplete;
    this.dialog.showModal();
  }
  close() {
    this.dialog.close();
    this.editor = undefined;
    this.error = "";
  }
  toggle(id?: string) {
    const next = structuredClone(this.config);
    if (id) {
      const light = next.lights.find((l) => l.id === id)!;
      light.enabled = !light.enabled;
    } else next.enabled = !next.enabled;
    void this.load(next);
  }
  submit(event: SubmitEvent, remove = false) {
    event.preventDefault();
    const form = new FormData(event.currentTarget as HTMLFormElement);
    const value = (k: string) => String(form.get(k) ?? "");
    const e = this.editor!,
      s = structuredClone(this.config);
    if (e.kind === "add") {
      const id = value("light");
      if (!id) return;
      s.lights.push({
        id,
        buttons: [],
        enabled: this.info(id)!.dim && form.has("enabled"),
        overrides: {},
      });
      this.expanded = id;
      this.query = "";
    } else if (e.kind === "period") {
      const idx = e.index ?? s.periods.length,
        old = s.periods[idx];
      const period = {
        name: value("name").trim(),
        start: value("start"),
        brightness: +value("brightness"),
        kelvin: +value("kelvin"),
      };
      if (remove) s.periods.splice(idx, 1);
      else s.periods[idx] = period;
      if (old)
        for (const l of s.lights) {
          const pairs = Object.entries(l.overrides);
          l.overrides = Object.fromEntries(
            pairs
              .filter(([n]) => !remove || n !== old.name)
              .map(([n, b]) => [n === old.name ? period.name : n, b]),
          );
        }
    } else {
      const light = s.lights.find((l) => l.id === e.id)!;
      if (e.kind === "remove") s.lights.splice(s.lights.indexOf(light), 1);
      if (e.kind === "brightness")
        light.overrides = Object.fromEntries(
          s.periods.flatMap((p, i) =>
            value(String(i)) ? [[p.name, +value(String(i))]] : [],
          ),
        );
      if (e.kind === "button") {
        if (remove) light.buttons.splice(e.index!, 1);
        else {
          const d = this.controller(this.device);
          if (!d || !value("key")) return;
          light.buttons[e.index ?? light.buttons.length] = {
            device_id: d.device_id,
            ieee: d.ieee,
            key: value("key"),
            behavior: value("behavior") || "toggle",
          };
        }
      }
    }
    void this.load(s);
  }
  owner(ieee: string, key: string, ignore?: Binding) {
    return this.config.lights.find((l) =>
      l.buttons.some((b) => b !== ignore && b.ieee === ieee && b.key === key),
    );
  }
  buttonForm(l: Managed, old?: Binding) {
    const devices = this.data!.controllers;
    const d = this.controller(this.device);
    const pair = d?.keys.includes("pair"),
      fuga = d?.keys.includes("1");
    const first = d?.keys.find((k) => !this.owner(d.ieee, k, old));
    const selected = old && old.ieee === d?.ieee ? old.key : first;
    return html`<label
        >Controller<select
          required
          @change=${(ev: Event) => (this.device = (ev.target as HTMLSelectElement).value)}
        >
          ${!d ? html`<option value="">Select a controller</option>` : nothing}
          ${devices.map((x) => html`<option value=${x.ieee} .selected=${x === d}>${x.name} · ${x.model}</option>`)}
        </select></label
      >
      ${
        !d
          ? html`<p>
              Controller unavailable. Check MQTT discovery and refresh.
            </p>`
          : html` <fieldset>
                <legend>${pair || fuga ? "Key" : "Gesture"}</legend>
                ${d.keys.map((k) => {
                  const owner = this.owner(d.ieee, k, old);
                  return html`<label class="choice"
                    ><input
                      type="radio"
                      name="key"
                      value=${k}
                      required
                      ?disabled=${!!owner}
                      .checked=${selected === k}
                    /><span class="grow">${label(k)}</span
                    ><small
                      >${owner ? "Assigned to " + (this.info(owner.id)?.name ?? owner.id) : "Available"}</small
                    ></label
                  >`;
                })}
              </fieldset>
              ${
                pair
                  ? nothing
                  : html`<label
                      >Press behaviour<select name="behavior">
                        ${["toggle", "on", "off"].map((x) => html`<option .selected=${old?.behavior === x} value=${x}>${cap(x)}</option>`)}
                      </select></label
                    >`
              }
              <p class="note">
                ${pair ? "Up turns on and Down turns off. Arrows stay free." : fuga ? "Double and triple presses stay free." : "Each gesture can control a different light. Long is a press."}
                ${this.info(l.id)?.dim && (pair || fuga) ? (pair ? "Hold Up to brighten or Down to dim." : "Hold to alternate dimming direction.") + " From off, hold to brighten from minimum. Release to stop. Full range in 8 seconds." : ""}
              </p>`
      }`;
  }
  modal() {
    const e = this.editor;
    if (!e) return nothing;
    let title = "",
      body = nothing as unknown,
      del = false,
      disabled = false;
    if (e.kind === "add") {
      title = "Add light";
      disabled = !this.available.length;
      body = disabled
        ? html`<p>No other available lights. Refresh after discovery.</p>`
        : html`<label
              >Light<select
                name="light"
                @change=${(ev: Event) => (this.newLight = (ev.target as HTMLSelectElement).value)}
              >
                ${this.available.map((x) => html`<option value=${x.id}>${x.name} · ${x.entity}</option>`)}
              </select></label
            >${
              this.info(this.newLight)?.dim
                ? html`<label class="switch"
                    ><input
                      type="checkbox"
                      role="switch"
                      name="enabled"
                      checked
                    /><span
                      >Day periods<small
                        >${this.config.enabled ? "If this light is on, apply the current schedule when saved." : "Paused by the global switch."}</small
                      ></span
                    ></label
                  >`
                : nothing
            }`;
    } else if (e.kind === "period") {
      const p =
        e.index === undefined ? undefined : this.config.periods[e.index];
      title = p ? "Edit period" : "Add period";
      del = !!p && this.config.periods.length > 1;
      body = html`<p>Home Assistant local time · 15-minute fade</p>
        <label
          >Name<input
            name="name"
            required
            maxlength="128"
            .value=${p?.name ?? ""}
        /></label>
        <label
          >Starts<input
            name="start"
            type="time"
            required
            .value=${p?.start ?? ""}
        /></label>
        <label
          >Brightness (%)<input
            type="number"
            name="brightness"
            min="1"
            max="100"
            required
            .value=${String(p?.brightness ?? 50)}
        /></label>
        <label
          >Colour temperature (K)<input
            type="number"
            name="kelvin"
            min="2020"
            max="6329"
            required
            .value=${String(p?.kelvin ?? 3000)}
        /></label>`;
    } else {
      const l = this.config.lights.find((x) => x.id === e.id)!;
      const name = this.info(e.id)?.name ?? e.id;
      if (e.kind === "remove") {
        title = "Remove " + name + "?";
        body = html`<p>
          Remove its bindings and settings from Light Sources. The light stays
          in Home Assistant.
        </p>`;
      } else if (e.kind === "brightness") {
        title = "Brightness";
        body = html`<p>${name} · Leave blank to use the period default.</p>
          ${this.config.periods.map((p, i) => html`<label>${p.name} · ${p.start} (%)<input type="number" name=${i} min="1" max="100" placeholder=${"Default · " + p.brightness + "%"} .value=${String(Object.hasOwn(l.overrides, p.name) ? l.overrides[p.name] : "")} /></label>`)}`;
      } else {
        const old = e.index === undefined ? undefined : l.buttons[e.index];
        title = old ? "Edit button" : "Add button";
        del = !!old;
        const d = this.controller(this.device);
        disabled = !d || d.keys.every((k) => this.owner(this.device, k, old));
        body = html`<p>${name}</p>
          ${this.buttonForm(l, old)}`;
      }
    }
    return html`<form
      @submit=${(ev: SubmitEvent) => this.submit(ev, ev.submitter?.id === "delete")}
    >
      <h2 id="editor-title">${title}</h2>
      ${body}
      <div role="alert" class="error">${this.error}</div>
      <footer>
        <button type="button" @click=${this.close}>Cancel</button
        ><button class="primary" ?disabled=${disabled || this.busy}>
          ${e.kind === "remove" ? "Remove" : "Save"}
        </button>
        ${del ? html`<button class="danger" id="delete" formnovalidate ?disabled=${this.busy}>Remove</button>` : nothing}
      </footer>
    </form>`;
  }
  card(l: Managed) {
    const info = this.info(l.id),
      open = this.expanded === l.id,
      dim = info?.dim,
      active = l.enabled && this.config.enabled;
    const status = !info?.available
      ? "Unavailable"
      : !dim
        ? "On/off only"
        : (info.color ? "Colour temperature" : "Dimmable") +
          " · " +
          (!l.enabled
            ? "Day periods off"
            : !active
              ? "Day periods paused"
              : Object.keys(l.overrides).length
                ? "Custom brightness"
                : "Day periods on");
    return html`<article class=${open ? "card open" : "card"}>
      <button
        class="row heading"
        aria-expanded=${String(open)}
        @click=${() => (this.expanded = open ? "" : l.id)}
      >
        <span class=${"icon " + (!dim ? "plug" : info?.color ? "color" : "")}
          >${icon(dim ? "lightbulb-outline" : "power-plug-outline")}</span
        >
        <span class="grow">${info?.name ?? l.id}<small>${status}</small></span>
        <span class="count"
          ><strong>${l.buttons.length}</strong>
          binding${l.buttons.length === 1 ? "" : "s"}</span
        >${icon(open ? "chevron-up" : "chevron-down")}
      </button>
      ${
        open
          ? html` ${l.buttons.length ? html`<div class="columns"><span>Controller</span><span>Key / gesture</span><span>Press</span><span>Hold</span></div>` : html`<p class="row">No buttons assigned yet.</p>`}
              ${l.buttons.map((b, index) => {
                const d = this.controller(b.ieee),
                  pair = b.key === "pair";
                return html`<button
                  class="binding"
                  @click=${() => this.edit({ kind: "button", id: l.id, index })}
                >
                  <b
                    >${d?.name ?? "Unavailable controller"}<small
                      >${d?.model ?? b.ieee}</small
                    ></b
                  ><span>${label(b.key)}</span
                  ><span>${pair ? "On / Off" : cap(b.behavior)}</span
                  ><span
                    >${!dim ? "—" : pair ? "Brighten / Dim" : Number(b.key) ? "Alternate" : "—"}</span
                  >${icon("pencil-outline")}
                </button>`;
              })}
              <div class="actions">
                <button @click=${() => this.edit({ kind: "button", id: l.id })}>
                  ${icon("plus")}Add button</button
                ><button
                  @click=${() => this.edit({ kind: "remove", id: l.id })}
                >
                  Remove light
                </button>
              </div>
              ${
                dim
                  ? html`<div class="schedule">
                      <label class="switch"
                        ><input
                          type="checkbox"
                          role="switch"
                          .checked=${l.enabled}
                          ?disabled=${this.busy || !this.config.enabled}
                          @change=${() => this.toggle(l.id)}
                        />
                        <span
                          >Day periods<small
                            >${active ? "15 min fades · 2 min manual recall" : (l.enabled ? "Paused globally. " : "") + "The light controls its own brightness."}</small
                          ></span
                        ></label
                      >
                      ${active ? html`<button @click=${() => this.edit({ kind: "brightness", id: l.id })}>${icon("tune")}Brightness</button>` : nothing}
                    </div>`
                  : nothing
              }`
          : nothing
      }
    </article>`;
  }
  schedule() {
    const periods = this.config.periods;
    function value(m: number) {
      const idx = periods.findLastIndex((p) => time(p) <= m);
      const i = idx < 0 ? periods.length - 1 : idx;
      const cur = periods[i],
        prev = periods.at(i - 1)!;
      const f = Math.min(1, ((m - time(cur) + 1440) % 1440) / 15);
      const blend = (a: number, b: number) => Math.round(a + (b - a) * f);
      return {
        name: cur.name,
        level: blend(prev.brightness, cur.brightness),
        k: blend(prev.kelvin, cur.kelvin),
        fade: f < 1 && periods.length > 1,
      };
    }
    const m = this.minute,
      v = value(m);
    const line = [
      0,
      ...periods.flatMap((p) => [time(p), (time(p) + 15) % 1440]),
      1440,
    ]
      .sort((a, b) => a - b)
      .map((t) => t + "," + (110 - value(t % 1440).level))
      .join(" ");
    const stamp = [Math.floor(m / 60), m % 60]
      .map((t) => String(t).padStart(2, "0"))
      .join(":");
    return html`<section class="card panel">
        <label class="switch"
          ><strong class="grow">Enable day periods</strong>
          <input
            type="checkbox"
            role="switch"
            .checked=${this.config.enabled}
            ?disabled=${this.busy}
            @change=${() => this.toggle()}
        /></label>
        <p>
          ${this.config.enabled ? "Switching this off stops active fades at their current level." : "Turning this on applies the current schedule immediately to enabled lights that are on."}
        </p>
      </section>
      <section class="card panel">
        <div class="reading">
          <h2>Schedule preview</h2>
          <output for="scrub"
            >${stamp} · ${v.name}${v.fade ? " fade" : ""} · ${v.level}% · ${v.k}
            K</output
          >
        </div>
        ${svg`<svg class="plot" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-label="Default brightness over 24 hours">
 <polygon points=${"0,120 " + line + " 1440,120"} fill="#65c7f5" opacity=".22" stroke="none"/>
 <polyline points=${line} fill="none" stroke="#0079b4" stroke-width="3" vector-effect="non-scaling-stroke"/>
 <path d=${"M" + m + " 0v120"} stroke="#aa7100" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
        <input
          aria-label="Preview time"
          type="range"
          min="0"
          max="1439"
          id="scrub"
          .value=${String(m)}
          @input=${(e: Event) => (this.minute = +(e.target as HTMLInputElement).value)}
        />
        <div class="ticks">
          <span>00:00</span><span>06:00</span><span>12:00</span
          ><span>18:00</span><span>24:00</span>
        </div>
        <p>
          Drag to preview the defaults. Each period starts a 15-minute fade.
          Colour temperature applies to compatible lights.
        </p>
      </section>
      <section class="card">
        <div class="period">
          <span>Period</span><span>Starts</span><span>Brightness</span
          ><span>Colour</span>
        </div>
        ${periods.map((p, index) => html`<div class="period"><b class="wrap">${p.name}</b><span>${p.start}</span><span>${p.brightness}%</span><span>${p.kelvin} K</span><button aria-label=${"Edit " + p.name} @click=${() => this.edit({ kind: "period", index })}>${icon("pencil-outline")}</button></div>`)}
      </section>
      <details>
        <summary>How manual adjustments work</summary>
        <p>
          A manual change stops the fade. Turn off and back on within two
          minutes to recall that brightness once. A new period or restart clears
          recall.
        </p>
      </details>`;
  }
  render() {
    const periods = this.tab === "periods",
      q = this.query.toLowerCase().trim();
    const managed = this.data?.settings.lights ?? [];
    const total = managed.reduce((sum, l) => sum + l.buttons.length, 0);
    const rows = managed.filter((l) =>
      [
        this.info(l.id)?.name,
        this.info(l.id)?.entity,
        ...l.buttons.map(
          (b) =>
            this.controller(b.ieee)?.name +
            " " +
            this.controller(b.ieee)?.model +
            " " +
            label(b.key),
        ),
      ]
        .join(" ")
        .toLowerCase()
        .includes(q),
    );
    return html`<header>
        <ha-menu-button .hass=${this.hass}></ha-menu-button
        ><span>Light Sources</span>
        <button
          @click=${() => this.load()}
          ?disabled=${this.busy}
          aria-label="Refresh"
        >
          ${icon("refresh")}
        </button>
      </header>
      <main>
        ${!this.editor && this.error ? html`<p role="alert" class="error">${this.error}</p>` : nothing}
        ${
          this.data
            ? html`<div class="title">
                  <div class="mark">${icon("lightbulb-group-outline")}</div>
                  <div class="grow">
                    <h1>Light Sources</h1>
                    <p>
                      ${managed.length} light${managed.length === 1 ? "" : "s"}
                      · ${total} binding${total === 1 ? "" : "s"}
                    </p>
                  </div>
                  <button
                    class="primary"
                    @click=${() => this.edit(periods ? { kind: "period" } : { kind: "add" })}
                  >
                    ${icon("plus")}${periods ? "Add period" : "Add light"}
                  </button>
                </div>
                <nav>
                  <button
                    class=${periods ? "" : "active"}
                    @click=${() => (this.tab = "lights")}
                  >
                    Lights</button
                  ><button
                    class=${periods ? "active" : ""}
                    @click=${() => (this.tab = "periods")}
                  >
                    Day periods
                  </button>
                </nav>
                ${
                  periods
                    ? this.schedule()
                    : html`<div class="search">
                          ${icon("magnify")}<input
                            type="search"
                            aria-label="Search lights or buttons"
                            placeholder="Search lights or buttons"
                            .value=${this.query}
                            @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)}
                          />
                        </div>
                        ${!this.data.received ? html`<p class="note">Waiting for Zigbee2MQTT. Refresh to retry.</p>` : nothing}
                        ${!this.config.enabled ? html`<p class="note">Day periods are off for all lights. <button @click=${() => (this.tab = "periods")}>Manage day periods</button></p>` : nothing}
                        ${
                          rows.length
                            ? rows.map((l) => this.card(l))
                            : html`<section class="card panel">
                                <h2>
                                  ${managed.length ? "No matching lights" : "Choose your first light"}
                                </h2>
                                <p>
                                  ${managed.length ? "Try a different search." : "Add a light, then assign buttons and choose whether it follows day periods."}
                                </p>
                              </section>`
                        }
                        <p class="info">
                          ${this.data.lights.length} lights and
                          ${this.data.controllers.length} controllers discovered
                        </p>`
                }`
            : nothing
        }
      </main>
      <dialog
        aria-labelledby="editor-title"
        @cancel=${() => {
          this.editor = undefined;
          this.error = "";
        }}
      >
        ${this.modal()}
      </dialog>`;
  }
}
customElements.define("light-sources-panel", LightSourcesPanel);
