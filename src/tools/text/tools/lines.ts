import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { LINE_OPS } from "../logic/lines";

export function initLines() {
  const input = $<HTMLTextAreaElement>("linesIn");
  const ci = $<HTMLInputElement>("linesCi");
  const out = $<HTMLTextAreaElement>("linesOut");
  const msg = $("linesMsg");
  const buttons = $("linesBtns");
  const copy = buttons.querySelector<HTMLButtonElement>("[data-copy]")!;

  for (const [name, op] of Object.entries(LINE_OPS)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn-ghost";
    button.textContent = name;
    button.addEventListener("click", () => {
      const inputLines = input.value.split(/\r?\n/);
      const outputLines = op(inputLines, ci.checked);
      out.value = outputLines.join("\n");
      setMsg(msg, `${inputLines.length} lines in, ${outputLines.length} lines out`);
    });
    buttons.insertBefore(button, copy);
  }
}
