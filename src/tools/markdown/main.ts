import { $ } from "../../lib/dom";
import { copyWithFeedback } from "../../lib/dom";
import { downloadBlob } from "../../lib/download";
import { renderMarkdown } from "./render";

const workspace = document.querySelector<HTMLElement>("main.workspace")!;
const viewToggle = $("viewToggle");
const mdInput = $<HTMLTextAreaElement>("mdInput");
const mdPreview = $("mdPreview");
const mdCopyHtml = $<HTMLButtonElement>("mdCopyHtml");
const mdDownload = $<HTMLButtonElement>("mdDownload");
const mdClear = $<HTMLButtonElement>("mdClear");

let html = "";
let timer: number | undefined;

type MarkdownView = "split" | "edit" | "preview";

function applyView(view: MarkdownView) {
  workspace.dataset.view = view;
  viewToggle.querySelectorAll<HTMLButtonElement>("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
}

let view: MarkdownView = "split";
try {
  const saved = localStorage.getItem("markdown-view");
  if (saved === "split" || saved === "edit" || saved === "preview") view = saved;
} catch {
  // storage unavailable, ignore
}
applyView(view);

viewToggle.addEventListener("click", (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
    "[data-view]",
  );
  if (!button) return;
  const next = button.dataset.view as MarkdownView;
  applyView(next);
  try {
    localStorage.setItem("markdown-view", next);
  } catch {
    // storage unavailable, ignore
  }
});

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
