import { LitElement, html, nothing, svg } from "lit";
import { styles } from "./styles";
import { normalize } from "./search";
interface Hass {
  callWS<T>(request: Record<string, unknown>): Promise<T>;
}
interface Light {
  area: string;
  state: string;
  level?: number;
  manual?: boolean;
  target?: number;
  period?: string;
  recall?: boolean;
  kelvin?: number;
  id: string;
  name: string;
  entity: string;
  dim: boolean;
  color: boolean;
  available: boolean;
}
interface Controller {
  area: string;
  gestures: Record<string, string>;
  automations: {
    name: string;
    id?: string;
    enabled: boolean;
    gestures: string[];
  }[];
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
  mqtt: boolean;
  automations: boolean;
  events: {
    seq: number;
    controller: string;
    gesture: string;
    ieee: string;
    key: string | null;
    time: string;
    result: string;
  }[];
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
    key: { state: true },
    confirming: { state: true },
    listening: { state: true },
    detected: { state: true },
    level: { state: true },
    testIndex: { state: true },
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
  level = 0;
  testIndex = -1;
  testing = "";
  pending = Promise.resolve();
  debounce = 0;
  expiry = 0;
  timer = 0;
  polls = 0;
  polling = false;
  collapsed = new Set<string>();
  key = "";
  confirming = false;
  listening = 0;
  detected = "";
  afterSeq = 0;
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
    const previous =
      e.kind === "button" && e.index !== undefined
        ? this.config.lights.find((l) => l.id === e.id)?.buttons[e.index]
        : undefined;
    this.pick(previous?.ieee ?? "", previous?.key);
    this.newLight = "";
    this.editor = e;
    await this.updateComplete;
    this.dialog.showModal();
    if (e.kind === "add" || (e.kind === "button" && e.index === undefined)) {
      this.dialog
        .querySelector("source-search")
        ?.shadowRoot?.querySelector("input")
        ?.focus();
    }
  }
  async close() {
    this.listening = 0;
    if (!(await this.stopTesting())) return;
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
  async submit(event: SubmitEvent, remove = false) {
    event.preventDefault();
    const form = new FormData(event.currentTarget as HTMLFormElement);
    const value = (k: string) => String(form.get(k) ?? "");
    const e = this.editor!,
      s = structuredClone(this.config);
    if (e.kind === "add") {
      const id = this.newLight;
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
          const old =
            e.index === undefined
              ? undefined
              : this.config.lights.find((x) => x.id === e.id)!.buttons[e.index];
          const owner = this.owner(d.ieee, value("key"), old);
          if (owner && !this.confirming) {
            this.confirming = true;
            return;
          }
          if (owner) {
            const source = s.lights.find((l) => l.id === owner.id)!;
            source.buttons = source.buttons.filter(
              (b) => b.ieee !== d.ieee || b.key !== value("key"),
            );
          }
          light.buttons[e.index ?? light.buttons.length] = {
            device_id: d.device_id,
            ieee: d.ieee,
            key: value("key"),
            behavior: value("behavior") || "toggle",
          };
        }
      }
    }
    if (!(await this.stopTesting())) return;
    void this.load(s);
  }
  owner(ieee: string, key: string, ignore?: Binding) {
    return this.config.lights.find((l) =>
      l.buttons.some((b) => b !== ignore && b.ieee === ieee && b.key === key),
    );
  }
  connectedCallback() {
    super.connectedCallback();
    this.timer = window.setInterval(() => void this.poll(), 1000);
  }
  disconnectedCallback() {
    window.clearInterval(this.timer);
    void this.stopTesting();
    super.disconnectedCallback();
  }
  async poll() {
    if (
      !this.hass ||
      this.busy ||
      this.polling ||
      document.hidden ||
      (this.editor && !this.listening)
    )
      return;
    if (!this.listening && ++this.polls % 4 !== 0) return;
    this.polling = true;
    const before = this.data;
    try {
      const latest = await this.hass.callWS<Snapshot>({
        type: "light_sources/inventory",
      });
      if (this.busy || this.data !== before) return;
      if (!this.editor) {
        this.data = latest;
        return;
      }
      if (!this.listening) return;
      const hit = latest.events.find(
        (e) =>
          e.seq > this.afterSeq &&
          e.key &&
          !e.gesture.endsWith("release") &&
          e.gesture !== "brightness_stop",
      );
      if (hit && this.controller(hit.ieee)) {
        this.pick(hit.ieee, hit.key!);
        this.detected = "Detected " + hit.controller + " · " + label(hit.key!);
      } else if (Date.now() > this.listening) {
        this.listening = 0;
        this.detected = "No supported gesture detected. Try again.";
      }
    } catch {
      this.error = "Could not refresh Light Sources. Check your connection.";
    } finally {
      this.polling = false;
    }
  }
  async identify() {
    if (this.listening) {
      this.listening = 0;
      return;
    }
    const editor = this.editor;
    try {
      const current = await this.hass!.callWS<Snapshot>({
        type: "light_sources/inventory",
      });
      if (this.editor !== editor) return;
      this.afterSeq = current.events[0]?.seq ?? 0;
      this.detected = "";
      this.listening = Date.now() + 20000;
    } catch {
      this.error = "Could not start identification.";
    }
  }
  pick(ieee: string, key = "") {
    this.device = ieee;
    this.key = key;
    this.listening = 0;
    this.detected = "";
    this.confirming = false;
  }
  async resume(uid: string) {
    try {
      await this.hass!.callWS({
        type: "light_sources/control",
        action: "resume",
        uid,
      });
      await this.load();
    } catch (e) {
      this.error = (e as Error).message;
    }
  }
  async stopTesting() {
    clearTimeout(this.debounce);
    clearTimeout(this.expiry);
    const uid = this.testing;
    this.testing = "";
    this.testIndex = -1;
    if (!uid) return true;
    try {
      await this.pending;
      await this.hass!.callWS({
        type: "light_sources/control",
        action: "stop",
        uid,
      });
      return true;
    } catch (e) {
      this.error = (e as Error).message;
      return false;
    }
  }
  preview(uid: string, index: number, level: number) {
    const period = this.config.periods[index].name;
    if (!Number.isInteger(level) || level < 1 || level > 100) {
      this.error = "Choose a brightness from 1 to 100%.";
      return;
    }
    this.error = "";
    this.testing = uid;
    this.testIndex = index;
    this.level = level;
    clearTimeout(this.expiry);
    this.expiry = window.setTimeout(() => void this.stopTesting(), 59000);
    clearTimeout(this.debounce);
    this.debounce = window.setTimeout(() => {
      this.pending = this.pending.then(async () => {
        if (
          this.testing !== uid ||
          this.testIndex !== index ||
          this.level !== level
        )
          return;
        try {
          await this.hass!.callWS({
            type: "light_sources/control",
            action: "preview",
            uid,
            period,
            level,
          });
        } catch (e) {
          this.error = (e as Error).message;
        }
      });
    }, 100);
  }
  brightness(l: Managed) {
    return html`${this.config.periods.map(
        (p, i) =>
          html` <div class="testrow">
              <label
                >${p.name}<small
                  >${p.start} · ${p.brightness}% default</small
                ></label
              >
              <input
                aria-label=${p.name + " brightness"}
                type="number"
                name=${i}
                min="1"
                max="100"
                placeholder=${p.brightness + "%"}
                .value=${String(Object.hasOwn(l.overrides, p.name) ? l.overrides[p.name] : "")}
                @input=${(e: Event) => {
                  const input = e.target as HTMLInputElement;
                  if (this.testIndex === i && input.validity.valid)
                    this.preview(l.id, i, Number(input.value || p.brightness));
                }}
              />
              <button
                type="button"
                @click=${() => this.preview(l.id, i, Number(this.dialog.querySelector<HTMLInputElement>('input[name="' + i + '"]')?.value || p.brightness))}
              >
                ${icon("play-outline")}Test
              </button>
            </div>
            ${
              this.testIndex === i
                ? html`<div class="note">
                    <strong
                      >Testing ${p.name} ·
                      ${this.level}%${this.info(l.id)?.color ? " · " + p.kelvin + " K" : ""}</strong
                    >
                    <input
                      type="range"
                      min="1"
                      max="100"
                      aria-label="Test brightness"
                      .value=${String(this.level)}
                      @input=${(ev: Event) => {
                        const value = (ev.target as HTMLInputElement).value;
                        this.dialog.querySelector<HTMLInputElement>(
                          'input[name="' + i + '"]',
                        )!.value = value;
                        this.preview(l.id, i, +value);
                      }}
                    />
                    <button type="button" @click=${() => this.stopTesting()}>
                      Stop testing
                    </button>
                  </div>`
                : nothing
            }`,
      )}
      <small
        >Test uses unsaved values and may turn on this light. Stop, save or
        cancel to restore its original state. Tests stop after one minute of
        inactivity.</small
      >`;
  }
  warnings(d: Controller | undefined, key: string, dim: boolean) {
    if (!d) return nothing;
    return d.automations.map((a) => {
      const exact = a.gestures.some(
        (x) =>
          d.gestures[x] === key && (dim || !/hold|release|brightness_/.test(x)),
      );
      return html`<div class=${exact && a.enabled ? "warning" : "related"}>
        <strong
          >${exact ? "Matching trigger" : "Same controller"} ·
          ${a.enabled ? "Enabled" : "Disabled"}</strong
        >
        <div>
          ${a.name} ·
          <a
            target="_blank"
            rel="noopener"
            href=${a.id ? "/config/automation/edit/" + encodeURIComponent(a.id) : "/config/automation/dashboard"}
            >View automation ↗</a
          >
        </div>
      </div>`;
    });
  }
  issues(l: Managed) {
    const problems = [];
    if (!this.info(l.id)) problems.push("Light removed");
    else if (!this.info(l.id)?.available) problems.push("Light unavailable");
    if (l.buttons.length) {
      if (!this.data?.mqtt) problems.push("MQTT disconnected");
      else if (!this.data.received) problems.push("Waiting for inventory");
      else if (
        l.buttons.some((b) => !this.controller(b.ieee)?.keys.includes(b.key))
      )
        problems.push("Binding needs repair");
      if (
        l.buttons.some((b) => {
          const d = this.controller(b.ieee);
          return d?.automations.some(
            (a) =>
              a.enabled &&
              a.gestures.some(
                (g) =>
                  d.gestures[g] === b.key &&
                  (this.info(l.id)?.dim || !/hold|release|brightness_/.test(g)),
              ),
          );
        })
      )
        problems.push("Automation overlap");
    }
    return problems.join(" · ");
  }
  buttonForm(l: Managed, old?: Binding) {
    const room = this.info(l.id)?.area;
    const devices = [...this.data!.controllers].sort(
      (a, b) =>
        Number(!!room && b.area === room) - Number(!!room && a.area === room) ||
        a.name.localeCompare(b.name),
    );
    const d = this.controller(this.device);
    const pair = d?.keys.includes("pair"),
      fuga = d?.model === "QUAD-ZIG-SW";
    const owner = this.owner(this.device, this.key, old);
    const items = devices.map((x) => ({
      value: x.ieee,
      name: x.name,
      detail: [
        x.area,
        x.model,
        x.keys.filter((k) => !this.owner(x.ieee, k, old)).length +
          " of " +
          x.keys.length +
          " available",
      ]
        .filter(Boolean)
        .join(" · "),
      terms: x.device_id + " " + x.ieee,
    }));
    return html`<source-search
        label="Controller"
        .selected=${this.device}
        .items=${items}
        @pick=${(ev: CustomEvent) => this.pick(ev.detail)}
      ></source-search>
      <button class="identify" type="button" @click=${this.identify}>
        ${icon("gesture-tap-button")}${this.listening ? "Stop listening" : "Identify by pressing a button"}
      </button>
      <small role="status"
        >${this.listening ? "Press a key now. Existing actions will still run." : this.detected}</small
      >
      ${
        !d
          ? old
            ? html`<p>Choose a controller to repair this binding.</p>`
            : nothing
          : html` <fieldset>
                <legend>${pair || fuga ? "Key" : "Gesture"}</legend>
                ${d.keys.map((k) => {
                  const used = this.owner(d.ieee, k, old);
                  return html`<label class="choice"
                    ><input
                      type="radio"
                      name="key"
                      value=${k}
                      required
                      .checked=${this.key === k}
                      @change=${() => {
                        this.key = k;
                        this.confirming = false;
                      }}
                    />
                    <span class="grow">${label(k)}</span
                    ><small
                      >${used ? "Assigned to " + (this.info(used.id)?.name ?? "removed light") : "Available"}</small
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
              <small
                >${pair ? "Up turns on and Down turns off. Arrows stay free." : fuga ? "Double and triple presses stay free." : "Long is a press. Each gesture can control a different light."}
                ${this.info(l.id)?.dim && (pair || fuga) ? "Hold to dim. From off, hold to brighten from minimum. Release to stop." : ""}</small
              >
              ${
                owner
                  ? html`<div class="warning">
                      <b>Button already assigned</b>
                      <div>
                        Moving ${d.name} · ${label(this.key)} will remove it
                        from
                        ${this.info(owner.id)?.name ?? "the previous light"} and
                        assign it to
                        ${this.info(l.id)?.name}.${old ? " This replaces the binding being edited." : ""}
                      </div>
                    </div>`
                  : nothing
              }
              ${this.warnings(d, this.key, !!this.info(l.id)?.dim)}
              <small
                >${this.data!.automations ? "Checks cover visible triggers and controller references. Templates may hide other matches." : "Automation checks unavailable."}
                Existing automations remain active.</small
              >`
      }`;
  }
  group(rows: Managed[]) {
    const rooms = new Map<string, Managed[]>();
    for (const l of rows) {
      const name = this.info(l.id)?.area || "Unassigned";
      if (!rooms.has(name)) rooms.set(name, []);
      rooms.get(name)!.push(l);
    }
    return [...rooms]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(
        ([room, items]) =>
          html`<details
            class="room"
            .open=${!!this.query || !this.collapsed.has(room)}
            @toggle=${(event: Event) => {
              if (!this.query) {
                if ((event.target as HTMLDetailsElement).open)
                  this.collapsed.delete(room);
                else this.collapsed.add(room);
              }
            }}
          >
            <summary>${room} · ${items.length}</summary>
            ${items.map((l) => this.card(l))}
          </details>`,
      );
  }
  diagnostics() {
    const d = this.data!;
    return html`<section class="card panel">
        <h2>Connection health</h2>
        <p>MQTT · ${d.mqtt ? "Connected" : "Disconnected"}</p>
        <p>Zigbee2MQTT inventory · ${d.received ? "Received" : "Waiting"}</p>
        <p>
          Automation checks · ${d.automations ? "Available" : "Unavailable"}
        </p>
        ${this.config.lights
          .filter((l) => this.issues(l))
          .map(
            (l) =>
              html`<button
                @click=${() => {
                  this.tab = "lights";
                  this.query = "";
                  this.collapsed.clear();
                  this.expanded = l.id;
                }}
              >
                ${this.info(l.id)?.name ?? "Removed light"} · ${this.issues(l)}
              </button>`,
          )}
      </section>
      <section class="card panel">
        <h2>Recent activity</h2>
        <p>Last 20 button events · Cleared on restart</p>
        ${d.events.length ? d.events.map((e) => html`<div class="event"><small>${e.time}</small><b>${e.controller}</b><span>${e.gesture}</span><span>${e.result}</span></div>`) : html`<p>No button activity yet.</p>`}
      </section>`;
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
      disabled = !this.newLight;
      body = !this.available.length
        ? html`<p>No other available lights. Refresh after discovery.</p>`
        : html` <source-search
              label="Light"
              .selected=${this.newLight}
              .items=${this.available.map((x) => ({ value: x.id, name: x.name, detail: [x.area, x.dim ? "Dimmable" : "On/off", x.entity].filter(Boolean).join(" · "), terms: x.id }))}
              @pick=${(e: CustomEvent) => (this.newLight = e.detail)}
            ></source-search>
            ${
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
          ${this.brightness(l)}`;
      } else {
        const old = e.index === undefined ? undefined : l.buttons[e.index];
        title = old ? "Edit button" : "Add button";
        del = !!old;
        const d = this.controller(this.device);
        disabled =
          !d || !this.key || !d.keys.includes(this.key) || !!this.listening;
        if (this.confirming) title = "Confirm reassignment";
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
          ${e.kind === "remove" ? "Remove" : this.confirming ? "Move binding" : "Save"}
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
    const issues = this.issues(l);
    const status = !info?.available
      ? ""
      : [
          cap(info.state),
          info.level ? info.level + "%" : "",
          !active
            ? "Button control only"
            : info.state === "off"
              ? "Next turn-on " +
                info.target +
                "%" +
                (info.recall ? " · Recall" : "") +
                (info.kelvin ? " · " + info.kelvin + " K" : "")
              : info.manual
                ? "Manual"
                : "Automatic · " + info.period,
        ]
          .filter(Boolean)
          .join(" · ");
    return html`<article class=${open ? "card open" : "card"}>
      <button
        class="row heading"
        aria-expanded=${String(open)}
        @click=${() => (this.expanded = open ? "" : l.id)}
      >
        <span class=${"icon " + (!dim ? "plug" : info?.color ? "color" : "")}
          >${icon(dim ? "lightbulb-outline" : "power-plug-outline")}</span
        >
        <span class="grow"
          >${info?.name ?? "Removed light"}<small>${status}</small>${issues ? html`<small class="problem">${issues}</small>` : nothing}</span
        >
        <span class="count"
          ><strong>${l.buttons.length}</strong>
          binding${l.buttons.length === 1 ? "" : "s"}</span
        >${icon(open ? "chevron-up" : "chevron-down")}
      </button>
      ${
        open
          ? html` ${active && info?.state === "on" ? html`<div class="actions"><small>Automatic target · ${info.target}%${info.kelvin ? " · " + info.kelvin + " K" : ""}</small>${info.manual ? html`<button @click=${() => this.resume(l.id)}>Resume schedule</button>` : nothing}</div>` : nothing}
              ${l.buttons.length ? html`<div class="columns"><span>Controller</span><span>Key / gesture</span><span>Press</span><span>Hold</span></div>` : html`<p class="row">No buttons assigned yet.</p>`}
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
                    >${icon("pencil-outline")}</button
                  >${this.warnings(d, b.key, !!dim)}`;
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
          Manual brightness stays until turn-off, even across periods. Resume
          schedule to return early. Turn off and back on within two minutes to
          recall that brightness once. A new period or restart clears recall.
        </p>
      </details>`;
  }
  render() {
    const periods = this.tab === "periods",
      q = normalize(this.query);
    const managed = this.data?.settings.lights ?? [];
    const total = managed.reduce((sum, l) => sum + l.buttons.length, 0);
    const rows = managed.filter((l) =>
      normalize(
        [
          this.info(l.id)?.name,
          this.info(l.id)?.entity,
          this.info(l.id)?.area,
          ...l.buttons.map(
            (b) =>
              this.controller(b.ieee)?.name +
              " " +
              this.controller(b.ieee)?.area +
              " " +
              this.controller(b.ieee)?.model +
              " " +
              label(b.key),
          ),
        ].join(" "),
      ).includes(q),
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
                    class=${this.tab === "lights" ? "active" : ""}
                    @click=${() => (this.tab = "lights")}
                  >
                    Lights</button
                  ><button
                    class=${periods ? "active" : ""}
                    @click=${() => (this.tab = "periods")}
                  >
                    Day periods
                  </button>
                  <button
                    class=${this.tab === "diagnostics" ? "active" : ""}
                    @click=${() => (this.tab = "diagnostics")}
                  >
                    Diagnostics
                  </button>
                </nav>
                ${
                  this.tab === "diagnostics"
                    ? this.diagnostics()
                    : periods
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
                          ${!this.data.mqtt ? html`<p class="warning">MQTT disconnected</p>` : !this.data.received ? html`<p class="note">Waiting for Zigbee2MQTT. Refresh to retry.</p>` : nothing}
                          ${!this.config.enabled ? html`<p class="note">Day periods are off for all lights. <button @click=${() => (this.tab = "periods")}>Manage day periods</button></p>` : nothing}
                          ${
                            rows.length
                              ? this.group(rows)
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
                            ${this.data.controllers.length} controllers
                            discovered
                          </p>`
                }`
            : nothing
        }
      </main>
      <dialog
        aria-labelledby="editor-title"
        @cancel=${(ev: Event) => {
          ev.preventDefault();
          void this.close();
        }}
      >
        ${this.modal()}
      </dialog>`;
  }
}
customElements.define("light-sources-panel", LightSourcesPanel);
