interface DropzoneOptions {
  area: HTMLElement;
  input: HTMLInputElement;
  onFile: (file: File) => void;
  /** Gate for clipboard paste (e.g. only while a tab is active). */
  pasteActive?: () => boolean;
}

export function initDropzone({ area, input, onFile, pasteActive = () => true }: DropzoneOptions) {
  const accept = (f: File | null | undefined) => {
    if (f && f.type.startsWith("image/")) onFile(f);
  };

  area.addEventListener("click", (e) => {
    if (e.target !== input) input.click();
  });
  area.addEventListener("keydown", (e) => {
    if (e.target === area && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      input.click();
    }
  });
  input.addEventListener("change", () => accept(input.files?.[0]));

  area.addEventListener("dragover", (e) => {
    e.preventDefault();
    area.classList.add("drag-over");
  });
  area.addEventListener("dragleave", () => area.classList.remove("drag-over"));
  area.addEventListener("drop", (e) => {
    e.preventDefault();
    area.classList.remove("drag-over");
    accept(e.dataTransfer?.files[0]);
  });

  document.addEventListener("paste", (e) => {
    if (!pasteActive()) return;
    for (const item of e.clipboardData?.items ?? []) {
      if (item.type.startsWith("image/")) {
        accept(item.getAsFile());
        break;
      }
    }
  });
}
