import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { parseCsv, toCsv } from "../logic/csv";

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
