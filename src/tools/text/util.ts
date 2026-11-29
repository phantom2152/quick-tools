import { $, copyWithFeedback } from "../../lib/dom";

export function setMsg(el: HTMLElement, text: string, kind?: "ok" | "error" | "warn") {
  el.textContent = text;
  el.className = "hint" + (kind ? " " + kind : "");
}

/** Wire every <button data-copy="elementId">. Works for textareas and divs. */
export function bindCopy() {
  document.querySelectorAll<HTMLButtonElement>("[data-copy]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const src = $(btn.dataset.copy!);
      const text = src instanceof HTMLTextAreaElement ? src.value : (src.textContent ?? "");
      copyWithFeedback(btn, text);
    }),
  );
}
