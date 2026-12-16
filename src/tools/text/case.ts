import { $ } from "../../lib/dom";

export function words(s: string): string[] {
  return s
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

export const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

export const CASES: Record<string, (s: string) => string> = {
  upper: (s) => s.toUpperCase(),
  lower: (s) => s.toLowerCase(),
  title: (s) =>
    s.toLowerCase().replace(/(^|[\s\-_/(])(\S)/g, (_, p: string, c: string) => p + c.toUpperCase()),
  sentence: (s) =>
    s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, p: string, c: string) => p + c.toUpperCase()),
  camel: (s) =>
    words(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join(""),
  pascal: (s) => words(s).map(cap).join(""),
  snake: (s) => words(s).map((w) => w.toLowerCase()).join("_"),
  kebab: (s) => words(s).map((w) => w.toLowerCase()).join("-"),
  constant: (s) => words(s).map((w) => w.toUpperCase()).join("_"),
};

export function initCase() {
  const input = $<HTMLTextAreaElement>("caseIn");
  const output = $<HTMLTextAreaElement>("caseOut");
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    "#caseBtns [data-case]",
  );
  for (const button of buttons) {
    const convert = CASES[button.dataset.case!];
    button.addEventListener("click", () => { output.value = convert(input.value); });
  }
}
