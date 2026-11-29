import { $ } from "../../../lib/dom";

export function initCount() {
  const input = $<HTMLTextAreaElement>("countIn");
  const output = $("countOut");
  const update = () => {
    const s = input.value;
    const w = s.trim() ? s.trim().split(/\s+/).length : 0;
    const sentences = s.split(/[.!?]+/).filter((x) => x.trim()).length;
    const bytes = new TextEncoder().encode(s).length;
    output.textContent =
      `Characters:            ${[...s].length}\n` +
      `Without spaces:        ${[...s.replace(/\s/g, "")].length}\n` +
      `Words:                 ${w}\n` +
      `Lines:                 ${s ? s.split("\n").length : 0}\n` +
      `Sentences:             ${sentences}\n` +
      `UTF-8 bytes:           ${bytes}\n` +
      `Reading time:          ~${Math.max(w ? 1 : 0, Math.round(w / 230))} min`;
  };
  input.addEventListener("input", update);
  update();
}
