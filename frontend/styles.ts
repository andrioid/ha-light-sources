import { css } from "lit";
export const styles = css`
  * {
    box-sizing: border-box;
  }
  :host {
    display: block;
    height: 100%;
    overflow: auto;
    margin: 0;
    background: var(--primary-background-color);
    color: var(--primary-text-color);
    font:
      15px/1.45 var(--ha-font-family-body, system-ui),
      sans-serif;
    --blue: var(--ls-blue);
    --line: var(--divider-color);
    --muted: var(--secondary-text-color);
  }
  button,
  input,
  select {
    font: inherit;
    color: inherit;
  }
  button {
    background: none;
    border: 0;
    cursor: pointer;
    font-weight: 550;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 22px;
    color: var(--blue);
  }
  button:hover {
    background: var(--ls-soft);
  }
  button:focus-visible,
  input:focus,
  select:focus {
    outline: 2px solid #009bd8;
  }
  svg {
    width: 21px;
    height: 21px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
    flex: none;
  }
  header,
  .card,
  dialog {
    background: var(--card-background-color);
  }
  header {
    border-bottom: 1px solid var(--line);
  }
  main,
  .bar {
    width: min(940px, 94%);
    margin: auto;
  }
  .bar,
  .row,
  .actions,
  nav,
  .search,
  .title {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .bar {
    height: 62px;
    color: var(--muted);
    font-size: 14px;
  }
  .bar strong {
    color: var(--primary-text-color);
  }
  .grow {
    flex: 1;
    min-width: 0;
  }
  .tag {
    border-radius: 8px;
    padding: 4px 9px;
    background: #edf1f4;
    font-size: 12px;
    font-weight: 550;
  }
  main {
    padding: 32px 0 64px;
  }
  h1,
  h2,
  p {
    margin: 0;
  }
  h1 {
    font-size: 30px;
    font-weight: 600;
    letter-spacing: -0.9px;
  }
  h2 {
    font-size: 21px;
    font-weight: 550;
  }
  p,
  small {
    color: var(--muted);
    font-size: 14px;
  }
  small {
    display: block;
    margin-top: 3px;
  }
  .mark,
  .icon {
    display: grid;
    place-items: center;
    flex: none;
    border-radius: 50%;
    width: 44px;
    height: 44px;
    color: #956000;
    background: #fff3ce;
  }
  .mark {
    width: 58px;
    height: 58px;
    border-radius: 17px;
    background: #d9f2ff;
    color: #0079b5;
  }
  .mark svg {
    width: 34px;
    height: 34px;
  }
  .primary {
    background: #0079b4;
    color: white;
    padding: 11px 20px;
  }
  .primary:hover {
    background: #005e91;
  }
  nav {
    margin: 20px 0;
    border-bottom: 1px solid #d5dfe6;
    gap: 4px;
  }
  nav button {
    padding: 14px 18px;
    border-radius: 0;
    color: var(--muted);
    border-bottom: 3px solid transparent;
  }
  nav .active {
    color: var(--blue);
    border-color: #008cca;
  }
  input,
  select,
  .search {
    border: 1px solid #c8d2da;
    border-radius: 10px;
    padding: 11px;
    background: var(--card-background-color);
    min-width: 0;
    width: 100%;
  }
  .search {
    padding: 0 15px;
    color: var(--muted);
  }
  .search input {
    border: 0;
    background: transparent;
    padding-left: 0;
  }
  .card {
    border: 1px solid var(--line);
    border-radius: 16px;
    overflow: hidden;
    margin-top: 13px;
    box-shadow: 0 1px 2px #16263108;
  }
  .row {
    padding: 16px 20px;
  }
  .heading {
    width: 100%;
    border-radius: 0;
    text-align: left;
    color: inherit;
    justify-content: start;
    font-size: 17px;
  }
  .heading small {
    font-weight: 400;
  }
  .heading:hover,
  .binding:hover {
    background: var(--ls-soft);
  }
  .open {
    border-color: #99cbe4;
  }
  .open .heading {
    background: var(--ls-soft);
  }
  .code {
    color: var(--muted);
    font-size: 13px;
    margin-right: 8px;
    font-weight: 500;
  }
  .count {
    font-size: 14px;
    color: var(--muted);
    font-weight: 450;
  }
  .binding,
  .columns {
    display: grid;
    grid-template-columns: 1.55fr 1fr 0.75fr 34px;
    gap: 10px;
    align-items: center;
    border-top: 1px solid var(--line);
    padding: 11px 22px;
    width: 100%;
    border-radius: 0;
    text-align: left;
    color: inherit;
    font-weight: 400;
    font-size: 14px;
  }
  .binding b {
    font-weight: 550;
  }
  .columns {
    font-weight: 550;
    color: var(--muted);
    font-size: 12px;
    background: var(--ls-soft);
  }
  .binding svg {
    color: #647888;
    width: 18px;
  }
  .binding span {
    overflow-wrap: anywhere;
  }
  .actions {
    border-top: 1px solid var(--line);
    padding: 7px 12px;
    justify-content: space-between;
  }
  .plug {
    background: #edf1f5;
    color: #596d80;
  }
  .color {
    background: #ede6fd;
    color: #7154b2;
  }
  dialog {
    border: none;
    border-radius: 22px;
    padding: 24px;
    width: min(470px, 94%);
    color: inherit;
    box-shadow: 0 20px 70px #16263130;
  }
  dialog::backdrop {
    background: #0b192c66;
  }
  dialog p {
    margin: 6px 0 16px;
  }
  label {
    display: block;
    font-size: 14px;
    font-weight: 500;
    margin: 13px 0;
  }
  label input,
  label select {
    display: block;
    margin-top: 5px;
    font-weight: 400;
  }
  footer {
    display: flex;
    justify-content: end;
    gap: 6px;
    margin-top: 22px;
  }
  .danger {
    order: -1;
    color: #ba2929;
    margin-right: auto;
  }
  .period {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr 1fr 42px;
    align-items: center;
    padding: 18px;
    border-bottom: 1px solid var(--line);
  }
  .period:last-child {
    border: 0;
  }
  .period b {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .period:first-child {
    font-size: 13px;
    color: var(--muted);
  }
  .period svg {
    color: #007bb6;
  }
  .hint {
    padding: 16px 0;
  }
  .error {
    color: #ba2929;
  }
  #fields .row {
    padding: 0;
  }
  .plain {
    padding: 8px;
  }
  .info {
    font-size: 13px;
    text-align: center;
    margin-top: 26px;
  }
  @media (max-width: 650px) {
    main {
      padding-top: 18px;
    }
    .bar {
      gap: 6px;
      font-size: 12px;
    }
    .bar > svg:first-child,
    .mark,
    .columns {
      display: none;
    }
    h1 {
      font-size: 24px;
    }
    .row {
      padding: 12px;
      gap: 8px;
    }
    .icon {
      width: 35px;
      height: 35px;
    }
    .heading {
      font-size: 15px;
    }
    .count,
    small {
      font-size: 12px;
    }
    .heading .code {
      display: block;
    }
    .binding {
      grid-template-columns: 1fr 1fr 24px;
      padding: 12px;
      gap: 4px;
    }
    .binding b {
      grid-column: 1/3;
    }
    .binding svg {
      grid-column: 3;
      grid-row: 1/3;
    }
    .binding span {
      font-size: 13px;
      color: var(--muted);
    }
    .actions {
      padding: 5px;
      gap: 0;
    }
    button,
    .primary {
      font-size: 14px;
      padding: 10px;
    }
    .period {
      grid-template-columns: 1.3fr 1fr 0.9fr 1fr 28px;
      padding: 14px 7px;
      font-size: 13px;
    }
    .period b svg {
      display: none;
    }
    .period:first-child {
      font-size: 11px;
    }
    .title p {
      font-size: 12px;
    }
  }
  .binding,
  .columns {
    grid-template-columns: 1.75fr 0.8fr 0.8fr 1fr 22px;
  }
  .binding b {
    font-weight: 550;
  }
  .columns {
    font-weight: 600;
  }
  .binding small {
    font-size: 12px;
  }
  .switch {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0;
    cursor: pointer;
  }
  .switch input {
    appearance: none;
    flex: none;
    width: 44px;
    height: 25px;
    border: 0;
    border-radius: 20px;
    padding: 3px;
    margin: 0;
    background: #82919c;
    cursor: pointer;
  }
  .switch input:checked {
    background: #007ab5;
  }
  .switch input:before {
    display: block;
    content: "";
    background: var(--card-background-color);
    width: 19px;
    height: 19px;
    border-radius: 50%;
    transition: transform 0.15s;
  }
  .switch input:checked:before {
    transform: translateX(19px);
  }
  .switch input:disabled,
  button:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .schedule {
    border-top: 1px solid var(--line);
    background: var(--ls-soft);
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 20px;
    flex-wrap: wrap;
  }
  .schedule button {
    padding: 7px;
  }
  .schedule small {
    font-weight: 400;
  }
  .schedule label {
    flex: 1;
  }
  .note {
    padding: 12px 15px;
    border-radius: 12px;
    background: var(--ls-soft);
    color: var(--primary-text-color);
    font-size: 14px;
    margin: 12px 0;
  }
  .note button {
    padding: 2px;
  }
  .wrap {
    overflow-wrap: anywhere;
  }
  .panel {
    padding: 20px;
  }
  .panel h2 {
    font-size: 18px;
  }
  .panel .switch {
    font-size: 17px;
  }
  .panel p {
    margin-top: 7px;
  }
  .plot {
    width: calc(100% - 16px);
    margin-inline: 8px;
    height: 100px;
    margin: 16px 8px 0;
    display: block;
  }
  #scrub {
    padding: 0;
    accent-color: var(--blue);
    cursor: pointer;
    margin: 0;
    display: block;
  }
  .ticks {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: var(--muted);
  }
  .reading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .reading output {
    color: var(--blue);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .period b {
    overflow-wrap: anywhere;
    min-width: 0;
  }
  .period {
    gap: 6px;
  }
  details {
    margin-top: 14px;
    color: var(--muted);
    font-size: 14px;
  }
  summary {
    cursor: pointer;
    color: var(--blue);
    font-weight: 550;
  }
  #modal:has(#keys) {
    width: min(510px, 94%);
  }
  .choice {
    display: flex;
    align-items: center;
    padding: 11px 13px;
    border: 1px solid var(--line);
    gap: 10px;
    border-radius: 10px;
    cursor: pointer;
    margin: 6px 0;
  }
  .choice input {
    width: auto;
    margin: 0;
    accent-color: var(--blue);
  }
  .choice:has(:checked) {
    background: var(--ls-soft);
    border-color: #168ecc;
  }
  .choice:has(:disabled) {
    background: var(--ls-soft);
    color: #627480;
    cursor: default;
  }
  .choice small {
    margin: 0;
    font-size: 13px;
    text-align: right;
  }
  fieldset {
    border: 0;
    padding: 0;
    margin: 0;
  }
  legend {
    font-size: 14px;
    font-weight: 550;
  }
  #fields p {
    margin: 12px 0;
  }
  .plain {
    white-space: nowrap;
  }
  #lens {
    display: flex;
  }
  @media (max-width: 650px) {
    .binding > span:nth-child(3)::before,
    .binding > span:nth-child(4)::before {
      display: block;
      color: var(--secondary-text-color);
      font-weight: 600;
      font-size: 11px;
    }
    .binding > span:nth-child(3)::before {
      content: "Press";
    }
    .binding > span:nth-child(4)::before {
      content: "Hold";
    }
    .binding > span:nth-child(2) {
      font-weight: 550;
      color: var(--primary-text-color);
    }
    .binding {
      grid-template-columns: 1fr 1fr 1.15fr 21px;
      gap: 5px;
      font-size: 14px;
    }
    .binding b {
      grid-column: 1/4;
    }
    .binding svg {
      grid-column: 4;
      grid-row: 1/3;
    }
    .binding span {
      font-size: 12px;
    }
    .binding small {
      display: inline;
      margin-left: 6px;
    }
    .schedule {
      padding: 13px;
      gap: 6px;
    }
    .schedule .switch {
      flex-basis: 100%;
    }
    .schedule button {
      margin-left: auto;
    }
    .panel {
      padding: 14px;
    }
    .period {
      gap: 3px;
      grid-template-columns: 1.2fr 1fr 1fr 1fr 26px;
    }
    .period button {
      padding: 3px;
    }
    .heading .count {
      font-size: 0;
    }
    .count strong {
      font-size: 13px;
      background: #e6edf2;
      padding: 3px 8px;
      border-radius: 14px;
    }
    dialog {
      padding: 16px;
    }
    .bar {
      height: 50px;
    }
    .bar svg {
      width: 14px;
    }
    .tag {
      padding: 3px 5px;
    }
  }

  :host {
    --ls-blue: color-mix(
      in srgb,
      var(--primary-color) 70%,
      var(--primary-text-color)
    );
    --ls-soft: color-mix(
      in srgb,
      var(--primary-color) 7%,
      var(--card-background-color)
    );
  }
  header {
    display: flex;
    align-items: center;
    padding: 6px 12px;
    gap: 12px;
  }
  header span {
    flex: 1;
    font-size: 18px;
  }
  dialog {
    max-height: 90vh;
    color: var(--primary-text-color);
  }
  .switch input:before {
    background: white;
  }
  .switch input:disabled {
    opacity: 0.55;
  }
  input[type="radio"] {
    width: auto;
  }
  .choice:has(:disabled) {
    color: var(--secondary-text-color);
  }
  .period svg {
    color: var(--blue);
  }
  .binding ha-icon {
    color: var(--muted);
    --mdc-icon-size: 18px;
  }
  .heading .count {
    white-space: nowrap;
  }
  .error {
    color: var(--error-color);
  }
  button[disabled] {
    opacity: 0.5;
  }
  .preview {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  @media (max-width: 650px) {
    .binding ha-icon {
      grid-row: 1/3;
      grid-column: 4;
    }
    .count strong {
      color: #394954;
    }
    .title h1 {
      font-size: 21px;
    }
  }
  .room > summary {
    padding: 10px 0;
    font-size: 15px;
  }
  .room {
    margin: 12px 0;
  }
  .room article:first-of-type {
    margin-top: 0;
  }
  .event,
  .testrow {
    display: grid;
    align-items: center;
    gap: 12px;
    margin: 6px 0;
    padding: 8px 0;
  }
  .event {
    grid-template-columns: 75px 1fr 1fr 1.1fr;
    border-top: 1px solid var(--divider-color);
    overflow-wrap: anywhere;
  }
  .testrow {
    grid-template-columns: 1fr 78px 90px;
  }
  .testrow small {
    font-weight: 400;
  }
  .warning,
  .related {
    background: var(--ls-soft);
    padding: 10px 16px;
    font-size: 13px;
    border-left: 3px solid var(--primary-color);
    overflow-wrap: anywhere;
  }
  .warning {
    background: color-mix(in srgb, #ffb122 12%, var(--card-background-color));
    border-color: #e59115;
  }
  .warning a,
  .related a {
    color: var(--ls-blue);
  }
  .problem {
    font-weight: 550;
    color: light-dark(#92540c, #ffcd77);
  }
  .identify {
    background: var(--ls-soft);
    margin-bottom: 8px;
  }
  dialog {
    max-height: 92dvh;
    overflow-y: auto;
  }
  dialog footer {
    background: var(--card-background-color);
    position: sticky;
    bottom: -18px;
    padding: 12px 0;
  }
  @media (max-width: 650px) {
    nav button {
      padding: 12px 8px;
      font-size: 13px;
    }
    .event {
      grid-template-columns: 1fr 1fr;
    }
    .testrow {
      grid-template-columns: 1fr 65px 72px;
      gap: 5px;
    }
    .testrow label {
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .testrow button {
      padding: 4px;
    }
    .testrow small {
      font-size: 11px;
    }
  }
`;
