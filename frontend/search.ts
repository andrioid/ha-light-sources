import { html, LitElement, css } from "lit";

export function normalize(value: string) {
  return value
    .toLowerCase()
    .replaceAll("å", "aa")
    .replaceAll("ø", "oe")
    .replaceAll("æ", "ae")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .trim();
}

interface Item {
  value: string;
  name: string;
  detail: string;
  terms: string;
}
class SourceSearch extends LitElement {
  static properties = {
    items: { attribute: false },
    label: {},
    selected: {},
    query: { state: true },
    index: { state: true },
    open: { state: true },
  };
  items: Item[] = [];
  label = "";
  selected = "";
  query = "";
  index = 0;
  open = false;
  static styles = css`
    :host {
      display: block;
      margin: 16px 0;
      font: inherit;
    }
    input {
      font: inherit;
      background: var(--card-background-color);
      color: inherit;
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      width: 100%;
      padding: 12px;
      box-sizing: border-box;
      margin: 6px 0;
    }
    input:focus {
      outline: 2px solid var(--primary-color);
    }
    [role="listbox"] {
      border: 1px solid var(--divider-color);
      border-radius: 10px;
      overflow: auto;
      max-height: min(230px, 30vh);
    }
    [role="option"],
    p {
      padding: 9px 12px;
      cursor: pointer;
    }
    [role="option"]:hover,
    [aria-selected="true"] {
      background: var(--ls-soft);
    }
    small {
      display: block;
      color: var(--secondary-text-color);
      margin-top: 3px;
    }
  `;
  get results() {
    const words = normalize(this.query).split(/\s+/);
    return this.items.filter((x) =>
      words.every((w) =>
        normalize(x.name + " " + x.detail + " " + x.terms).includes(w),
      ),
    );
  }
  private choose(item: Item) {
    this.open = false;
    this.query = "";
    this.index = 0;
    this.dispatchEvent(new CustomEvent("pick", { detail: item.value }));
  }
  private key(e: KeyboardEvent) {
    const list = this.results;
    if (e.key === "Escape" && this.open) {
      e.preventDefault();
      e.stopPropagation();
      this.open = false;
      this.query = "";
      return;
    }
    if (e.key === "Enter" && this.open) {
      e.preventDefault();
      if (list[this.index]) this.choose(list[this.index]);
      return;
    }
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      this.index = this.open
        ? Math.max(
            0,
            Math.min(
              list.length - 1,
              this.index + (e.key === "ArrowUp" ? -1 : 1),
            ),
          )
        : 0;
      this.open = true;
      this.updateComplete.then(() =>
        this.renderRoot
          .querySelector("[aria-selected=true]")
          ?.scrollIntoView({ block: "nearest" }),
      );
    }
  }
  render() {
    const selection = this.items.find((i) => i.value === this.selected);
    return html`<label
        >${this.label}<input
          role="combobox"
          autocomplete="off"
          aria-autocomplete="list"
          aria-controls="choices"
          aria-expanded=${this.open}
          aria-activedescendant=${this.open ? "choice" + this.index : ""}
          placeholder=${"Search " + this.label.toLowerCase() + "s"}
          .value=${this.open ? this.query : (selection?.name ?? "")}
          @focus=${() => {
            this.open = true;
            this.index = 0;
          }}
          @click=${() => (this.open = true)}
          @input=${(e: Event) => {
            this.query = (e.target as HTMLInputElement).value;
            this.index = 0;
            this.open = true;
          }}
          @keydown=${this.key}
          @blur=${() => window.setTimeout(()=>{
            // Allow the click below the results to complete before the dialog reflows.
            if(!this.matches(":focus-within")){
              this.open=false;this.query=""
            }
          },150)}
      /></label>
      ${this.open ? html`<div id="choices" role="listbox">${this.results.length ? this.results.map((item, i) => html`<div id=${"choice" + i} role="option" aria-selected=${this.index === i} @mousedown=${(e: Event) => e.preventDefault()} @click=${() => this.choose(item)}>${item.name}<small>${item.detail}</small></div>`) : html`<p>No matching ${this.label.toLowerCase()}s</p>`}</div>` : null}`;
  }
}
customElements.define("source-search", SourceSearch);
