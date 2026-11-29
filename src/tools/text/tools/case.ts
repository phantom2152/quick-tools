import { $ } from "../../../lib/dom";
import { CASES } from "../logic/casing";

export function initCase() {
  const input = $<HTMLTextAreaElement>("caseIn");
  const output = $<HTMLTextAreaElement>("caseOut");
  const buttons = $("caseBtns");
  for (const [name, convert] of Object.entries(CASES)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn-ghost";
    button.textContent = name;
    button.addEventListener("click", () => { output.value = convert(input.value); });
    buttons.append(button);
  }
}
