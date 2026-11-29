import "../../styles/base.css";
import "../../styles/components.css";
import "./markdown.css";
import { $ } from "../../lib/dom";
import { copyWithFeedback } from "../../lib/dom";
import { downloadBlob } from "../../lib/download";
import { initTabs } from "../../lib/tabs";
import { renderMarkdown } from "./render";

initTabs(["edit", "preview"]);

const mdInput = $<HTMLTextAreaElement>("mdInput");
const mdPreview = $("mdPreview");
const mdCopyHtml = $<HTMLButtonElement>("mdCopyHtml");
const mdDownload = $<HTMLButtonElement>("mdDownload");
const mdClear = $<HTMLButtonElement>("mdClear");

let html = "";
let timer: number | undefined;

function saveDraft() {
  try {
    localStorage.setItem("markdown-draft", mdInput.value);
  } catch {
    // storage unavailable, ignore
  }
}

function render() {
  html = renderMarkdown(mdInput.value);
  mdPreview.innerHTML = html;
}

try {
  mdInput.value = localStorage.getItem("markdown-draft") ?? "";
} catch {
  mdInput.value = "";
}
render();

mdInput.addEventListener("input", () => {
  if (timer !== undefined) clearTimeout(timer);
  timer = window.setTimeout(() => {
    render();
    saveDraft();
  }, 120);
});

mdCopyHtml.addEventListener("click", () => copyWithFeedback(mdCopyHtml, html));

mdDownload.addEventListener("click", () => {
  downloadBlob(
    new Blob([mdInput.value], { type: "text/markdown" }),
    "document.md",
  );
});

mdClear.addEventListener("click", () => {
  if (mdInput.value === "" || confirm("Clear the editor?")) {
    mdInput.value = "";
    render();
    saveDraft();
  }
});
