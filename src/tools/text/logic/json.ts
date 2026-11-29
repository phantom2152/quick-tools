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
