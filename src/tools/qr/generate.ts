import { $ } from "../../lib/dom";
import { downloadBlob } from "../../lib/download";
import {
  makeMatrix,
  svgDataUrl,
  toCanvas,
  toSvg,
  type Level,
  type Matrix,
} from "./render";

export function initGenerate() {
  const qrText = $<HTMLTextAreaElement>("qrText");
  const qrLevel = $<HTMLSelectElement>("qrLevel");
  const qrError = $("qrError");
  const qrPlaceholder = $("qrPlaceholder");
  const qrPreview = $<HTMLImageElement>("qrPreview");
  const qrDownloadSvg = $<HTMLButtonElement>("qrDownloadSvg");
  const qrDownloadPng = $<HTMLButtonElement>("qrDownloadPng");

  let current: Matrix | null = null;

  function update() {
    const text = qrText.value.trim();
    if (!text) {
      current = null;
      qrPlaceholder.classList.remove("hidden");
      qrPreview.classList.add("hidden");
      qrDownloadSvg.disabled = true;
      qrDownloadPng.disabled = true;
      qrError.textContent = "";
      qrError.classList.add("hidden");
      return;
    }

    try {
      const code = makeMatrix(text, qrLevel.value as Level);
      current = code;
      qrPreview.src = svgDataUrl(toSvg(code));
      qrPlaceholder.classList.add("hidden");
      qrPreview.classList.remove("hidden");
      qrDownloadSvg.disabled = false;
      qrDownloadPng.disabled = false;
      qrError.textContent = "";
      qrError.classList.add("hidden");
    } catch {
      current = null;
      qrError.textContent = "Too much text for a QR code. Shorten it.";
      qrError.classList.remove("hidden");
      qrPlaceholder.classList.remove("hidden");
      qrPreview.classList.add("hidden");
      qrDownloadSvg.disabled = true;
      qrDownloadPng.disabled = true;
    }
  }

  qrText.addEventListener("input", update);
  qrLevel.addEventListener("change", update);

  qrDownloadSvg.addEventListener("click", () => {
    if (!current) return;
    downloadBlob(
      new Blob([toSvg(current)], { type: "image/svg+xml" }),
      "qr-code.svg",
    );
  });

  qrDownloadPng.addEventListener("click", () => {
    if (!current) return;
    toCanvas(current).toBlob((blob) => {
      if (blob) downloadBlob(blob, "qr-code.png");
    });
  });

  update();
}
