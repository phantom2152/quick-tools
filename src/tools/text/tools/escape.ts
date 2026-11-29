import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { htmlEscape, jsonEscape, jsonUnescape } from "../logic/escape";

function htmlUnescape(s: string): string {
  const t = document.createElement("textarea");
  t.innerHTML = s;
  return t.value;
}

export function initEscape() {
  const input = $<HTMLTextAreaElement>("escIn");
  const out = $<HTMLTextAreaElement>("escOut");
  const msg = $("escMsg");
  document.querySelectorAll<HTMLButtonElement>("[data-esc]").forEach((button) => {
    button.addEventListener("click", () => {
      try {
        const kind = button.dataset.esc;
        let value = "";
        if (kind === "jsonEsc") value = jsonEscape(input.value);
        else if (kind === "jsonUnesc") value = jsonUnescape(input.value);
        else if (kind === "htmlEsc") value = htmlEscape(input.value);
        else if (kind === "htmlUnesc") value = htmlUnescape(input.value);
        out.value = value;
        setMsg(msg, "Done", "ok");
      } catch {
        setMsg(msg, "Not a valid escaped string.", "error");
      }
    });
  });
}
