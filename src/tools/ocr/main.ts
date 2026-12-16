import { $ } from "../../lib/dom";
import { copyWithFeedback } from "../../lib/dom";
import { initDropzone } from "../../lib/dropzone";
import { recognize } from "./ocr";

const ocrUpload = $("ocrUpload");
const ocrUploader = $<HTMLInputElement>("ocrUploader");
const ocrWorkspace = $("ocrWorkspace");
const ocrPreview = $<HTMLImageElement>("ocrPreview");
const ocrProgress = $<HTMLProgressElement>("ocrProgress");
const ocrStatus = $("ocrStatus");
const ocrResult = $("ocrResult");
const ocrCopy = $<HTMLButtonElement>("ocrCopy");
const ocrReset = $<HTMLButtonElement>("ocrReset");

let objectUrl: string | null = null;
let run = 0;

function setStatus(text: string, kind = "") {
  ocrStatus.textContent = text;
  ocrStatus.className = "hint" + (kind ? " " + kind : "");
}

async function handleFile(file: File) {
  const thisRun = ++run;
  ocrWorkspace.dataset.state = "loading";

  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  ocrPreview.src = objectUrl;

  ocrResult.textContent = "";
  ocrProgress.value = 0;
  setStatus("Loading OCR engine...");

  try {
    const text = await recognize(file, (pct, status) => {
      if (thisRun !== run) return;
      ocrProgress.value = pct;
      ocrStatus.textContent = status;
    });
    if (thisRun !== run) return;
    ocrResult.textContent = text || "No text detected.";
    setStatus("Done", "ok");
    ocrWorkspace.dataset.state = "done";
  } catch (error) {
    if (thisRun !== run) return;
    ocrResult.textContent = "Error: " + (error instanceof Error ? error.message : String(error));
    setStatus("", "error");
    ocrWorkspace.dataset.state = "error";
  }
}

initDropzone({
  area: ocrUpload,
  input: ocrUploader,
  onFile: handleFile,
});

ocrCopy.addEventListener("click", () =>
  copyWithFeedback(ocrCopy, ocrResult.textContent ?? ""),
);

ocrReset.addEventListener("click", () => {
  run++;
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = null;
  ocrUploader.value = "";
  ocrPreview.removeAttribute("src");
  ocrProgress.value = 0;
  ocrStatus.textContent = "";
  ocrStatus.className = "hint";
  ocrResult.textContent = "";
  ocrWorkspace.dataset.state = "empty";
});
