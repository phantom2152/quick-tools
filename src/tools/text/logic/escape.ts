export const jsonEscape = (s: string) => JSON.stringify(s).slice(1, -1);

export function jsonUnescape(s: string): string {
  const t = s.trim();
  const quoted = t.length > 1 && t.startsWith('"') && t.endsWith('"');
  return JSON.parse(quoted ? t : `"${t}"`) as string;
}

const HTML: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const htmlEscape = (s: string) => s.replace(/[&<>"']/g, (c) => HTML[c]);
