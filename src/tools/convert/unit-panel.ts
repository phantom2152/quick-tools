import { copyWithFeedback } from "../../lib/dom";

const NUMBER_RE = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

function parseInput(text: string): number | null {
  const clean = text.trim().replace(/[,_\s]/g, "");
  if (!clean) return null;
  if (!NUMBER_RE.test(clean)) throw new Error("Enter a valid number, e.g. 12.5 or 1e3");
  return Number(clean);
}

function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-9)
    return Number(n.toPrecision(12)).toExponential().replace("e+", "e");
  return n.toLocaleString("en-US", { useGrouping: false, maximumSignificantDigits: 12 });
}

// <option value="factor" data-offset="offset?" data-symbol="sym">
// base = v * factor + offset
const offset = (o: HTMLOptionElement) => Number(o.dataset.offset ?? 0);
const convert = (v: number, from: HTMLOptionElement, to: HTMLOptionElement) =>
  (v * Number(from.value) + offset(from) - offset(to)) / Number(to.value);
const chosen = (s: HTMLSelectElement) => s.selectedOptions[0];

function initUnitPanel(pane: HTMLElement) {
  const id = pane.id.replace(/^pane-/, "");
  const q = <T extends HTMLElement>(suffix: string) =>
    pane.querySelector<T>(`#${id}-${suffix}`)!;
  const valueEl = q<HTMLInputElement>("value");
  const fromEl = q<HTMLSelectElement>("from");
  const toEl = q<HTMLSelectElement>("to");
  const resultEl = q("result");
  const copyBtn = q<HTMLButtonElement>("copy");
  const allEl = q("all");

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

    const from = chosen(fromEl);
    const to = chosen(toEl);
    lastCopy = formatNumber(convert(value, from, to));
    copyBtn.disabled = false;
    show(`${formatNumber(value)} ${from.dataset.symbol} = ${lastCopy} ${to.dataset.symbol}`);

    for (const o of fromEl.options) {
      const row = document.createElement("tr");
      const name = document.createElement("td");
      name.textContent = o.text;
      const val = document.createElement("td");
      val.className = "num";
      val.textContent = formatNumber(convert(value, from, o));
      row.append(name, val);
      allEl.append(row);
    }
  }

  valueEl.addEventListener("input", update);
  fromEl.addEventListener("change", update);
  toEl.addEventListener("change", update);
  q("swap").addEventListener("click", () => {
    [fromEl.selectedIndex, toEl.selectedIndex] = [toEl.selectedIndex, fromEl.selectedIndex];
    update();
  });
  copyBtn.addEventListener("click", () => copyWithFeedback(copyBtn, lastCopy));

  update();
}

export function initUnitPanels() {
  document.querySelectorAll<HTMLElement>("[data-unit-panel]").forEach(initUnitPanel);
}
