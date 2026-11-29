import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

function getHtmlEntries(): Record<string, string> {
  const root = resolve(import.meta.dirname);
  const entries: Record<string, string> = {};

  for (const file of readdirSync(root)) {
    if (file.endsWith(".html")) {
      const name = file.replace(/\.html$/, "");
      entries[name] = resolve(root, file);
    }
  }

  return entries;
}

export default defineConfig({
  build: {
    rollupOptions: {
      input: getHtmlEntries(),
    },
  },
});
