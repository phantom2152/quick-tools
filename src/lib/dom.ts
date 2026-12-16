export function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} not found`);
  return el as T;
}

export async function copyWithFeedback(
  btn: HTMLButtonElement,
  text: string | Promise<Blob>,
) {
  const label = btn.textContent;
  try {
    if (typeof text === "string") {
      await navigator.clipboard.writeText(text);
    } else {
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": text }),
      ]);
    }
    btn.textContent = "Copied!";
  } catch {
    btn.textContent = "Copy failed";
  }
  setTimeout(() => (btn.textContent = label), 1500);
}
