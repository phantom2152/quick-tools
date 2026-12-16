import { $ } from "../../lib/dom";
import { setMsg } from "./util";

export function initJson() {
  const input = $<HTMLTextAreaElement>("jsonIn");
  const output = $<HTMLTextAreaElement>("jsonOut");
  const indent = $<HTMLSelectElement>("jsonIndent");
  const msg = $("jsonMsg");
  const indentVal = () => {
    const v = indent.value;
    return v === "tab" ? "\t" : Number(v);
  };

  const act = (mode: "format" | "minify" | "sort" | "yaml" | "unwrap") => {
    try {
      const value = mode === "unwrap" ? parseMaybeStringified(input.value) : JSON.parse(input.value);
      const pretty = mode === "sort" ? sortKeys(value) : value;
      if (mode === "yaml") output.value = toYaml(pretty);
      else {
        output.value = mode === "minify" ? JSON.stringify(value) : JSON.stringify(pretty, null, indentVal());
      }
      if (hasBigNumbers(input.value)) setMsg(msg, "Valid JSON. Warning: numbers with 16+ digits may lose precision.", "warn");
      else setMsg(msg, "Valid JSON", "ok");
    } catch (e) {
      output.value = "";
      setMsg(msg, jsonErrorInfo(input.value, e), "error");
    }
  };
  document.querySelectorAll<HTMLButtonElement>("[data-json]").forEach((button) => {
    const mode = button.dataset.json as "format" | "minify" | "sort" | "yaml" | "unwrap";
    button.addEventListener("click", () => act(mode));
  });
}

export function jsonErrorInfo(text: string, e: unknown): string {
  const msg = (e as Error).message;
  const m = /position (\d+)/.exec(msg);
  if (!m) return msg;
  const lines = text.slice(0, Number(m[1])).split("\n");
  return `${msg} (line ${lines.length}, column ${lines[lines.length - 1].length + 1})`;
}

export const hasBigNumbers = (text: string) => /(?<![\w."])-?\d{16,}(?![\w."])/.test(text);

export function parseMaybeStringified(text: string): unknown {
  const v: unknown = JSON.parse(text);
  return typeof v === "string" ? JSON.parse(v) : v;
}

export function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value !== null && typeof value === "object")
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((k) => [k, sortKeys((value as Record<string, unknown>)[k])]),
    );
  return value;
}

export function toYaml(v: unknown, ind = 0): string {
  const isColl = (x: unknown): x is Record<string, unknown> | unknown[] =>
    x !== null && typeof x === "object";
  const isEmpty = (x: Record<string, unknown> | unknown[]) =>
    Array.isArray(x) ? x.length === 0 : Object.keys(x).length === 0;
  const scalar = (x: unknown): string => {
    if (x === null) return "null";
    if (Array.isArray(x)) return "[]";
    if (typeof x === "object") return "{}";
    if (typeof x === "string") {
      const risky =
        x === "" ||
        /\n/.test(x) ||
        /^[\s\-?:,\[\]{}#&*!|>'"%@`]/.test(x) ||
        /[:#]\s|\s$|:$/.test(x) ||
        /^(true|false|null|yes|no|on|off|~)$/i.test(x) ||
        /^[-+]?[\d.]/.test(x);
      return risky ? JSON.stringify(x) : x;
    }
    return String(x);
  };
  const key = (k: string) =>
    /^[A-Za-z_][\w.-]*$/.test(k) ? k : JSON.stringify(k);
  const pad = "  ".repeat(ind);
  if (Array.isArray(v)) {
    if (!v.length) return pad + "[]";
    return v.map((x) => {
      if (isColl(x) && !isEmpty(x))
        return pad + "- " + toYaml(x, ind + 1).slice((ind + 1) * 2);
      return pad + "- " + scalar(x);
    }).join("\n");
  }
  if (isColl(v)) {
    const ks = Object.keys(v);
    if (!ks.length) return pad + "{}";
    return ks.map((k) => {
      const x = (v as Record<string, unknown>)[k];
      if (isColl(x) && !isEmpty(x))
        return pad + key(k) + ":\n" + toYaml(x, ind + 1);
      return pad + key(k) + ": " + scalar(x);
    }).join("\n");
  }
  return pad + scalar(v);
}
