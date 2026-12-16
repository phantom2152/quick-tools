import { copyWithFeedback } from "../../../lib/dom";
import { FORMATS, type FormatId, type NumberFormat } from "./formats";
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
  const table = q<HTMLTableElement>("table");
  const rows = new Map<
    FormatId,
    { value: HTMLElement; copy: HTMLButtonElement }
  >(
    [...pane.querySelectorAll<HTMLTableRowElement>("[data-format-row]")].map(
      (row) => [
        row.dataset.formatRow as FormatId,
        {
          value: row.querySelector<HTMLElement>("[data-format-value]")!,
          copy: row.querySelector<HTMLButtonElement>("[data-format-copy]")!,
        },
      ] as const,
    ),
  );

  for (const { value, copy } of rows.values()) {
    copy.addEventListener("click", () =>
      copyWithFeedback(copy, copyText(value.textContent ?? "")),
    );
  }

  for (const f of FORMATS) fromEl.add(new Option(f.label, f.id));
  fromEl.value = "dec";

  const current = (): NumberFormat =>
    FORMATS.find((f) => f.id === fromEl.value)!;

  function syncPlaceholder() {
    input.placeholder = current().placeholder;
  }

  function update() {
    msg.textContent = "";
    msg.classList.remove("error");
    table.classList.add("hidden");
    if (!input.value.trim()) return;

    let r: Ratio;
    try {
      r = current().parse(input.value);
    } catch (e) {
      msg.textContent = (e as Error).message;
      msg.classList.add("error");
      return;
    }

    for (const fmt of FORMATS) {
      const { value, copy } = rows.get(fmt.id)!;
      const out = fmt.format(r);
      value.textContent = out ?? "— not a whole number";
      value.classList.toggle("muted", out === null);
      copy.classList.toggle("hidden", out === null);
    }
    table.classList.remove("hidden");
  }

  input.addEventListener("input", update);
  fromEl.addEventListener("change", () => {
    syncPlaceholder();
    update();
  });

  syncPlaceholder();
}
