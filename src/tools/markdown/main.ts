import { $ } from "../../lib/dom";
import { copyWithFeedback } from "../../lib/dom";
import { downloadBlob } from "../../lib/download";
import { renderMarkdown } from "./render";

const workspace = document.querySelector<HTMLElement>(".workspace")!;
const viewToggle = $("viewToggle");
const layout = document.querySelector<HTMLElement>(".md-layout")!;
const sidebarToggle = $<HTMLButtonElement>("sidebarToggle");
const mdInput = $<HTMLTextAreaElement>("mdInput");
const mdPreview = $("mdPreview");
const mdCopyHtml = $<HTMLButtonElement>("mdCopyHtml");
const mdDownload = $<HTMLButtonElement>("mdDownload");
const mdClear = $<HTMLButtonElement>("mdClear");
const noteAdd = $<HTMLButtonElement>("noteAdd");
const noteList = $("noteList");
const noteFilter = $<HTMLInputElement>("noteFilter");

let html = "";
let timer: number | undefined;
let filterText = "";

type MarkdownView = "split" | "edit" | "preview";
type SidebarState = "open" | "closed";
type Note = { id: string; body: string; updated: number };
type NotesData = { active: string; notes: Note[] };

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function saveNotes() {
  try {
    localStorage.setItem("markdown-notes", JSON.stringify(notes));
  } catch {
    // storage unavailable, ignore
  }
}

function noteTitle(note: Note) {
  for (const line of note.body.split(/\r?\n/)) {
    const title = line.trim().replace(/^#+\s*/, "").trim();
    if (title) return title.length > 40 ? title.slice(0, 40) : title;
  }
  return "Untitled";
}

function activeNote() {
  return notes.notes.find((note) => note.id === notes.active);
}

let notes: NotesData;
try {
  const stored = localStorage.getItem("markdown-notes");
  if (stored) {
    const parsed = JSON.parse(stored) as NotesData;
    if (
      !Array.isArray(parsed.notes) ||
      !parsed.notes.every(
        (note) =>
          typeof note.id === "string" &&
          typeof note.body === "string" &&
          typeof note.updated === "number",
      )
    ) {
      throw new Error("Invalid notes data");
    }
    notes = parsed;
    if (!activeNote() && notes.notes.length) notes.active = notes.notes[0].id;
  } else {
    throw new Error("No notes data");
  }
} catch {
  const id = newId();
  notes = { active: id, notes: [{ id, body: "", updated: Date.now() }] };
}

if (!notes.notes.length) {
  const id = newId();
  notes = { active: id, notes: [{ id, body: "", updated: Date.now() }] };
}
saveNotes();

function renderList() {
  noteList.replaceChildren();
  const filtered = [...notes.notes]
    .filter((note) => {
      if (!filterText) return true;
      return (
        note.body.toLowerCase().includes(filterText) ||
        noteTitle(note).toLowerCase().includes(filterText)
      );
    })
    .sort((a, b) => b.updated - a.updated);
  if (filterText && !filtered.length) {
    const li = document.createElement("li");
    li.className = "note-empty";
    li.textContent = "No matching notes";
    noteList.append(li);
    return;
  }
  for (const note of filtered) {
    const li = document.createElement("li");
    const open = document.createElement("button");
    open.type = "button";
    open.className = "note-open";
    open.textContent = noteTitle(note);
    open.classList.toggle("active", note.id === notes.active);
    open.addEventListener("click", () => {
      if (timer !== undefined) clearTimeout(timer);
      const active = activeNote();
      if (active) active.body = mdInput.value;
      notes.active = note.id;
      mdInput.value = note.body;
      render();
      saveNotes();
      renderList();
    });
    const del = document.createElement("button");
    del.type = "button";
    del.className = "note-del";
    del.textContent = "×";
    del.setAttribute("aria-label", `Delete note: ${noteTitle(note)}`);
    del.title = "Delete note";
    del.addEventListener("click", () => {
      if (note.body !== "" && !confirm("Delete this note?")) return;
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      const deletedActive = note.id === notes.active;
      notes.notes = notes.notes.filter((candidate) => candidate.id !== note.id);
      if (!notes.notes.length) {
        const id = newId();
        notes.notes = [{ id, body: "", updated: Date.now() }];
        notes.active = id;
      } else if (deletedActive) {
        notes.active = [...notes.notes].sort((a, b) => b.updated - a.updated)[0].id;
      }
      if (deletedActive) {
        mdInput.value = activeNote()?.body ?? "";
        render();
      }
      saveNotes();
      renderList();
    });
    li.append(open, del);
    noteList.append(li);
  }
}

noteFilter.addEventListener("input", () => {
  filterText = noteFilter.value.trim().toLowerCase();
  renderList();
});

function applySidebar(state: SidebarState) {
  layout.dataset.sidebar = state;
  sidebarToggle.setAttribute("aria-expanded", String(state === "open"));
}

let sidebar: SidebarState;
try {
  const saved = localStorage.getItem("markdown-sidebar");
  sidebar =
    saved === "open" || saved === "closed"
      ? saved
      : window.matchMedia("(max-width: 899px)").matches
        ? "closed"
        : "open";
} catch {
  sidebar = window.matchMedia("(max-width: 899px)").matches ? "closed" : "open";
}
applySidebar(sidebar);

sidebarToggle.addEventListener("click", () => {
  const next: SidebarState =
    layout.dataset.sidebar === "open" ? "closed" : "open";
  applySidebar(next);
  try {
    localStorage.setItem("markdown-sidebar", next);
  } catch {
    // storage unavailable, ignore
  }
});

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

function render() {
  html = renderMarkdown(mdInput.value);
  mdPreview.innerHTML = html;
}

mdInput.value = activeNote()?.body ?? "";
render();
renderList();

mdInput.addEventListener("input", () => {
  if (timer !== undefined) clearTimeout(timer);
  timer = window.setTimeout(() => {
    render();
    const active = activeNote();
    if (active) {
      active.body = mdInput.value;
      active.updated = Date.now();
      saveNotes();
      renderList();
    }
  }, 120);
});

noteAdd.addEventListener("click", () => {
  const active = activeNote();
  if (active?.body === "") {
    mdInput.focus();
    return;
  }
  const id = newId();
  const note = { id, body: "", updated: Date.now() };
  notes.notes.push(note);
  notes.active = id;
  mdInput.value = "";
  noteFilter.value = "";
  filterText = "";
  render();
  saveNotes();
  renderList();
  mdInput.focus();
});

mdCopyHtml.addEventListener("click", () => copyWithFeedback(mdCopyHtml, html));

mdDownload.addEventListener("click", () => {
  const title = noteTitle(activeNote()!);
  const cleaned = title
    .replace(/[\\/:"*?<>|]/g, "")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  const filename = (!cleaned || cleaned === "Untitled" ? "document" : cleaned) + ".md";
  downloadBlob(
    new Blob([mdInput.value], { type: "text/markdown" }),
    filename,
  );
});

mdClear.addEventListener("click", () => {
  if (mdInput.value === "" || confirm("Clear the editor?")) {
    mdInput.value = "";
    const active = activeNote();
    if (active) {
      active.body = "";
      active.updated = Date.now();
    }
    render();
    saveNotes();
    renderList();
  }
});
