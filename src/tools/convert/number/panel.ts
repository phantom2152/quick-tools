import { copyWithFeedback } from "../../../lib/dom";
import { FORMATS, type NumberFormat } from "./formats";
import type { Ratio } from "./ratio";

/** What gets copied: drops the "(1 1/2)" mixed-number hint and the trailing "…" marker. */
const copyText = (s: string) => s.split("  (")[0].replace(/…/g, "");

/** Builds the number-format converter inside `pane`. */
export function initNumberPanel(pane: HTMLElement) {
  const q = <T extends HTMLElement>(id: string) =>
    pane.querySelector<T>(`#number-${id}`)!;
  const input = q<HTMLInputElement>("input");
  const fromEl = q<HTMLSelectElement>("from");
  const msg = q("msg");
  const rows = q("rows");

  for (const f of FORMATS) fromEl.add(new Option(f.label, f.id));
  fromEl.value = "dec";

  const current = (): NumberFormat =>
    FORMATS.find((f) => f.id === fromEl.value)!;

  function syncPlaceholder() {
    input.placeholder = current().placeholder;
  }

  function addRow(fmt: NumberFormat, out: string | null) {
    const tr = document.createElement("tr");

    const label = document.createElement("th");
    label.scope = "row";
    label.textContent = fmt.label;

    const value = document.createElement("td");
    value.className = "fmt-value";

    const action = document.createElement("td");
    if (out === null) {
      value.textContent = "— not a whole number";
      value.classList.add("muted");
    } else {
      value.textContent = out;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-ghost";
      btn.textContent = "Copy";
      btn.addEventListener("click", () => copyWithFeedback(btn, copyText(out)));
      action.append(btn);
    }

    tr.append(label, value, action);
    rows.append(tr);
  }

  function update() {
    rows.replaceChildren();
    msg.textContent = "";
    msg.classList.remove("error");
    if (!input.value.trim()) return;

    let r: Ratio;
    try {
      r = current().parse(input.value);
    } catch (e) {
      msg.textContent = (e as Error).message;
      msg.classList.add("error");
      return;
    }

    for (const fmt of FORMATS) addRow(fmt, fmt.format(r));
  }

  input.addEventListener("input", update);
  fromEl.addEventListener("change", () => {
    syncPlaceholder();
    update();
  });

  syncPlaceholder();
}
