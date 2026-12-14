import { copyWithFeedback } from "../../lib/dom";
import {
  convert,
  formatNumber,
  parseInput,
  type Unit,
  type UnitCategory,
} from "./units";

export function initUnitPanel(pane: HTMLElement, cat: UnitCategory) {
  const id = cat.id;
  pane.innerHTML = `
    <h2>${cat.title}</h2>
    <div class="convert-row">
      <div class="field">
        <label for="${id}-value">Value</label>
        <input id="${id}-value" type="text" inputmode="decimal" placeholder="e.g. 12.5" autocomplete="off" />
      </div>
      <div class="field">
        <label for="${id}-from">From</label>
        <select id="${id}-from"></select>
      </div>
      <button type="button" class="btn-ghost swap" id="${id}-swap" title="Swap units" aria-label="Swap units">⇄</button>
      <div class="field">
        <label for="${id}-to">To</label>
        <select id="${id}-to"></select>
      </div>
    </div>
    <div class="result" id="${id}-result" aria-live="polite"></div>
    <div class="actions field">
      <button type="button" class="btn-ghost" id="${id}-copy">Copy result</button>
    </div>
    <h3>All units</h3>
    <table class="unit-table"><tbody id="${id}-all"></tbody></table>
  `;

  const q = <T extends HTMLElement>(suffix: string) =>
    pane.querySelector<T>(`#${id}-${suffix}`)!;
  const valueEl = q<HTMLInputElement>("value");
  const fromEl = q<HTMLSelectElement>("from");
  const toEl = q<HTMLSelectElement>("to");
  const resultEl = q("result");
  const copyBtn = q<HTMLButtonElement>("copy");
  const allEl = q("all");

  const byId = new Map<string, Unit>(cat.units.map((u) => [u.id, u]));
  const unit = (select: HTMLSelectElement) => byId.get(select.value)!;

  for (const u of cat.units) {
    fromEl.add(new Option(`${u.label} (${u.symbol})`, u.id));
    toEl.add(new Option(`${u.label} (${u.symbol})`, u.id));
  }
  fromEl.value = cat.defaultFrom;
  toEl.value = cat.defaultTo;

  let lastCopy = "";

  function show(text: string, isError = false) {
    resultEl.textContent = text;
    resultEl.classList.toggle("error", isError);
  }

  function update() {
    allEl.replaceChildren();
    lastCopy = "";
    copyBtn.disabled = true;

    let value: number | null;
    try {
      value = parseInput(valueEl.value);
    } catch (e) {
      return show((e as Error).message, true);
    }
    if (value === null) return show("");

    const from = unit(fromEl);
    const to = unit(toEl);
    lastCopy = formatNumber(convert(value, from, to));
    copyBtn.disabled = false;
    show(`${formatNumber(value)} ${from.symbol} = ${lastCopy} ${to.symbol}`);

    for (const u of cat.units) {
      const row = document.createElement("tr");
      const name = document.createElement("td");
      name.textContent = `${u.label} (${u.symbol})`;
      const val = document.createElement("td");
      val.className = "num";
      val.textContent = formatNumber(convert(value, from, u));
      row.append(name, val);
      allEl.append(row);
    }
  }

  valueEl.addEventListener("input", update);
  fromEl.addEventListener("change", update);
  toEl.addEventListener("change", update);
  q("swap").addEventListener("click", () => {
    [fromEl.value, toEl.value] = [toEl.value, fromEl.value];
    update();
  });
  copyBtn.addEventListener("click", () => copyWithFeedback(copyBtn, lastCopy));

  update();
}
