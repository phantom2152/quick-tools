import { $, copyWithFeedback } from "../../lib/dom";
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
  const pane = $("pane-generate");
  const qrText = $<HTMLTextAreaElement>("qrText");
  const qrLevel = $<HTMLSelectElement>("qrLevel");
  const qrError = $("qrError");
  const qrPreview = $<HTMLImageElement>("qrPreview");
  const qrDownloadSvg = $<HTMLButtonElement>("qrDownloadSvg");
  const qrDownloadPng = $<HTMLButtonElement>("qrDownloadPng");
  const qrCopy = $<HTMLButtonElement>("qrCopy");

  let current: Matrix | null = null;

  function update() {
    const text = qrText.value.trim();
    let state: "empty" | "done" | "error";
    if (!text) {
      current = null;
      state = "empty";
      qrError.textContent = "";
    } else {
      try {
        const code = makeMatrix(text, qrLevel.value as Level);
        current = code;
        qrPreview.src = svgDataUrl(toSvg(code));
        qrError.textContent = "";
        state = "done";
      } catch {
        current = null;
        qrError.textContent = "Too much text for a QR code. Shorten it.";
        state = "error";
      }
    }
    pane.dataset.state = state;
    qrDownloadSvg.disabled = qrDownloadPng.disabled = qrCopy.disabled = state !== "done";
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

  qrCopy.addEventListener("click", () => {
    if (!current) return;
    const code = current;
    const blob = new Promise<Blob>((resolve, reject) => {
      toCanvas(code).toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error("Failed to create PNG image"));
      }, "image/png");
    });
    void copyWithFeedback(qrCopy, blob);
  });

  update();
}
