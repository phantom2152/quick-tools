import { $ } from "../../lib/dom";
import { setMsg } from "./util";

export function parseCsv(text: string, delim: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQ = false;
      } else field += c;
    } else if (c === '"') inQ = true;
    else if (c === delim) {
      row.push(field); field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else {
      field += c;
    }
  }
  if (inQ) throw new Error("Unterminated quoted field");
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

export function toCsv(arr: Record<string, unknown>[], delim: string): string {
  const esc = (v: unknown): string => {
    if (v === null || v === undefined) return "";
    const s = typeof v === "object" ? JSON.stringify(v) : String(v);
    return s.includes(delim) || /["\r\n]/.test(s)
      ? '"' + s.replace(/"/g, '""') + '"'
      : s;
  };
  const keys: string[] = [];
  arr.forEach((o) =>
    Object.keys(o).forEach((k) => keys.includes(k) || keys.push(k)),
  );
  return [
    keys.map(esc).join(delim),
    ...arr.map((o) => keys.map((k) => esc(o[k])).join(delim)),
  ].join("\n");
}

export function initCsv() {
  const input = $<HTMLTextAreaElement>("csvIn");
  const output = $<HTMLTextAreaElement>("csvOut");
  const delimiter = $<HTMLSelectElement>("csvDelim");
  const msg = $("csvMsg");

  $("toCsv").addEventListener("click", () => {
    try {
      let value: unknown = JSON.parse(input.value);
      if (!Array.isArray(value)) value = [value];
      if (!Array.isArray(value) || !value.every((x) => x && typeof x === "object" && !Array.isArray(x)))
        throw new Error("expected an array of objects");
      const objects = value as Record<string, unknown>[];
      output.value = toCsv(objects, delimiter.value);
      setMsg(msg, `${objects.length} row(s) converted`, "ok");
    } catch (e) {
      output.value = "";
      setMsg(msg, "Input must be a JSON array of objects: " + ((e as Error).message || e), "error");
    }
  });

  $("toJson").addEventListener("click", () => {
    try {
      const rows = parseCsv(input.value, delimiter.value);
      if (!rows.length) throw new Error("no data");
      const [head, ...body] = rows;
      const objects = body.map((r) =>
        Object.fromEntries(head.map((h, i) => [h, r[i] ?? ""])),
      );
      output.value = JSON.stringify(objects, null, 2);
      setMsg(msg, `${objects.length} row(s) converted (all values are strings)`, "ok");
    } catch (e) {
      output.value = "";
      setMsg(msg, "CSV error: " + ((e as Error).message || e), "error");
    }
  });
}
