import type { Worker } from "tesseract.js";

let worker: Promise<Worker> | null = null;
let onProgress: (pct: number, status: string) => void = () => {};

/** Loaded lazily so the library is only fetched when needed. */
function getWorker(): Promise<Worker> {
  worker ??= import("tesseract.js").then(({ createWorker }) =>
    createWorker("eng", 1, {
      logger: (m) => {
        if (typeof m.progress === "number") onProgress(Math.round(m.progress * 100), m.status);
      },
    }),
  );
  return worker;
}

export async function recognize(
  file: File,
  progress: (pct: number, status: string) => void,
): Promise<string> {
  onProgress = progress;
  const w = await getWorker();
  const { data } = await w.recognize(file);
  return data.text.trim();
}
