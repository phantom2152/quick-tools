import "../../styles/base.css";
import "../../styles/components.css";
import "./ocr.css";
import { $ } from "../../lib/dom";
import { copyWithFeedback } from "../../lib/dom";
import { initDropzone } from "../../lib/dropzone";
import { recognize } from "./ocr";

const ocrUpload = $("ocrUpload");
const ocrUploader = $<HTMLInputElement>("ocrUploader");
const ocrMain = $("ocrMain");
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
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  ocrPreview.src = objectUrl;

  ocrUpload.classList.add("hidden");
  ocrMain.classList.remove("hidden");
  ocrResult.textContent = "";
  ocrProgress.hidden = false;
  ocrProgress.value = 0;
  setStatus("Loading OCR engine...");

  const thisRun = ++run;

  try {
    const text = await recognize(file, (pct, status) => {
      if (thisRun !== run) return;
      ocrProgress.value = pct;
      ocrStatus.textContent = status;
    });
    if (thisRun !== run) return;
    ocrResult.textContent = text || "No text detected.";
    ocrProgress.hidden = true;
    setStatus("Done", "ok");
  } catch (error) {
    if (thisRun !== run) return;
    ocrResult.textContent = "Error: " + (error instanceof Error ? error.message : String(error));
    ocrProgress.hidden = true;
    setStatus("", "error");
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
  ocrProgress.hidden = false;
  ocrStatus.textContent = "";
  ocrStatus.className = "hint";
  ocrResult.textContent = "";
  ocrMain.classList.add("hidden");
  ocrUpload.classList.remove("hidden");
});
