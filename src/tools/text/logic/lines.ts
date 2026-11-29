const cmp = (ci: boolean) => (a: string, b: string) =>
  ci ? a.localeCompare(b, undefined, { sensitivity: "base" }) : a < b ? -1 : a > b ? 1 : 0;

export const LINE_OPS: Record<string, (l: string[], ci: boolean) => string[]> = {
  "Sort A→Z": (l, ci) => [...l].sort(cmp(ci)),
  "Sort Z→A": (l, ci) => [...l].sort(cmp(ci)).reverse(),
  "Sort numeric": (l) => [...l].sort((a, b) => parseFloat(a) - parseFloat(b) || 0),
  "Remove duplicates": (l, ci) => {
    const seen = new Set<string>();
    return l.filter((x) => {
      const k = ci ? x.toLowerCase() : x;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  },
  Reverse: (l) => [...l].reverse(),
  "Trim each line": (l) => l.map((x) => x.trim()),
  "Remove empty lines": (l) => l.filter((x) => x.trim() !== ""),
  "Number lines": (l) => l.map((x, i) => `${i + 1}. ${x}`),
};
