export function words(s: string): string[] {
  return s
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
    .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

export const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

export const CASES: Record<string, (s: string) => string> = {
  UPPERCASE: (s) => s.toUpperCase(),
  lowercase: (s) => s.toLowerCase(),
  "Title Case": (s) =>
    s.toLowerCase().replace(/(^|[\s\-_/(])(\S)/g, (_, p: string, c: string) => p + c.toUpperCase()),
  "Sentence case": (s) =>
    s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, p: string, c: string) => p + c.toUpperCase()),
  camelCase: (s) =>
    words(s).map((w, i) => (i ? cap(w) : w.toLowerCase())).join(""),
  PascalCase: (s) => words(s).map(cap).join(""),
  snake_case: (s) => words(s).map((w) => w.toLowerCase()).join("_"),
  "kebab-case": (s) => words(s).map((w) => w.toLowerCase()).join("-"),
  CONSTANT_CASE: (s) => words(s).map((w) => w.toUpperCase()).join("_"),
};
