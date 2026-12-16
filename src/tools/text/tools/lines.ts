import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { LINE_OPS } from "../logic/lines";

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
