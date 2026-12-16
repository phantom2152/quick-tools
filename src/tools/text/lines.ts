import { $ } from "../../lib/dom";
import { setMsg } from "./util";

export function initLines() {
  const input = $<HTMLTextAreaElement>("linesIn");
  const ci = $<HTMLInputElement>("linesCi");
  const out = $<HTMLTextAreaElement>("linesOut");
  const msg = $("linesMsg");

  document
    .querySelectorAll<HTMLButtonElement>("#linesBtns [data-line-op]")
    .forEach((button) => {
      const op = LINE_OPS[button.dataset.lineOp!];
      button.addEventListener("click", () => {
        const inputLines = input.value.split(/\r?\n/);
        const outputLines = op(inputLines, ci.checked);
        out.value = outputLines.join("\n");
        setMsg(msg, `${inputLines.length} lines in, ${outputLines.length} lines out`);
      });
    });
}

const cmp = (ci: boolean) => (a: string, b: string) =>
  ci ? a.localeCompare(b, undefined, { sensitivity: "base" }) : a < b ? -1 : a > b ? 1 : 0;

export const LINE_OPS: Record<string, (l: string[], ci: boolean) => string[]> = {
  "sort-asc": (l, ci) => [...l].sort(cmp(ci)),
  "sort-desc": (l, ci) => [...l].sort(cmp(ci)).reverse(),
  "sort-num": (l) => [...l].sort((a, b) => parseFloat(a) - parseFloat(b) || 0),
  dedupe: (l, ci) => {
    const seen = new Set<string>();
    return l.filter((x) => {
      const k = ci ? x.toLowerCase() : x;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  },
  reverse: (l) => [...l].reverse(),
  trim: (l) => l.map((x) => x.trim()),
  "drop-empty": (l) => l.filter((x) => x.trim() !== ""),
  number: (l) => l.map((x, i) => `${i + 1}. ${x}`),
};
