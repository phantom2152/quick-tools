import { $ } from "../../../lib/dom";

export function initUuid() {
  const count = $<HTMLInputElement>("uuidCount");
  const upper = $<HTMLInputElement>("uuidUpper");
  const noDash = $<HTMLInputElement>("uuidNoDash");
  const out = $<HTMLTextAreaElement>("uuidOut");
  function uuid4(): string {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  $("uuidGo").addEventListener("click", () => {
    const n = Math.min(500, Math.max(1, parseInt(count.value) || 1));
    let list = Array.from({ length: n }, uuid4);
    if (noDash.checked) list = list.map((u) => u.replace(/-/g, ""));
    if (upper.checked) list = list.map((u) => u.toUpperCase());
    out.value = list.join("\n");
  });
  $("uuidGo").click();
}
