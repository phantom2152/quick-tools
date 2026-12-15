import { $ } from "../../../lib/dom";
import { CASES } from "../logic/casing";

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
