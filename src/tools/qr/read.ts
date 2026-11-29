import { $ } from "../../lib/dom";
import { initDropzone } from "../../lib/dropzone";
import { copyWithFeedback } from "../../lib/dom";

export function initRead() {
  const rdUpload = $("rdUpload");
  const rdUploader = $<HTMLInputElement>("rdUploader");
  const rdMain = $("rdMain");
  const rdPreview = $<HTMLImageElement>("rdPreview");
  const rdStatus = $("rdStatus");
  const rdResult = $("rdResult");
  const rdCopy = $<HTMLButtonElement>("rdCopy");
  const rdOpen = $<HTMLAnchorElement>("rdOpen");
  const rdReset = $<HTMLButtonElement>("rdReset");

  let objectUrl: string | null = null;
  let run = 0;

  function clearOpenLink() {
    rdOpen.classList.add("hidden");
    rdOpen.removeAttribute("href");
  }

  function handleFile(file: File) {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    rdPreview.src = objectUrl;
    rdUpload.classList.add("hidden");
    rdMain.classList.remove("hidden");
    rdStatus.textContent = "Scanning...";
    rdStatus.className = "hint";
    rdResult.textContent = "";
    clearOpenLink();

    const thisRun = ++run;

    void (async () => {
      try {
        const { default: QrScanner } = await import("qr-scanner");
        const res = await QrScanner.scanImage(file, { returnDetailedScanResult: true });
        if (thisRun !== run) return;
        rdResult.textContent = res.data;
        rdStatus.textContent = "Decoded";
        rdStatus.className = "ok";

        if (/^https?:\/\//i.test(res.data)) {
          rdOpen.href = res.data;
          rdOpen.classList.remove("hidden");
        } else {
          clearOpenLink();
        }
      } catch {
        if (thisRun !== run) return;
        rdResult.textContent = "No QR code found in this image.";
        rdStatus.textContent = "";
        rdStatus.className = "error";
      }
    })();
  }

  initDropzone({
    area: rdUpload,
    input: rdUploader,
    onFile: handleFile,
    pasteActive: () => $("pane-read").classList.contains("active"),
  });

  rdCopy.addEventListener("click", () => copyWithFeedback(rdCopy, rdResult.textContent ?? ""));

  rdReset.addEventListener("click", () => {
    run++;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    rdUploader.value = "";
    rdPreview.removeAttribute("src");
    rdResult.textContent = "";
    rdStatus.textContent = "";
    rdStatus.className = "hint";
    clearOpenLink();
    rdMain.classList.add("hidden");
    rdUpload.classList.remove("hidden");
  });
}
