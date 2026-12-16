import { $ } from "../../lib/dom";
import { setMsg } from "./util";

function htmlUnescape(s: string): string {
  const t = document.createElement("textarea");
  t.innerHTML = s;
  return t.value;
}

export const jsonEscape = (s: string) => JSON.stringify(s).slice(1, -1);

export function jsonUnescape(s: string): string {
  const t = s.trim();
  const quoted = t.length > 1 && t.startsWith('"') && t.endsWith('"');
  return JSON.parse(quoted ? t : `"${t}"`) as string;
}

const HTML: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const htmlEscape = (s: string) => s.replace(/[&<>"']/g, (c) => HTML[c]);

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
