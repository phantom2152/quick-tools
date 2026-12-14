export interface Unit {
  id: string;
  label: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

export interface UnitCategory {
  id: string;
  title: string;
  units: Unit[];
  defaultFrom: string;
  defaultTo: string;
}

export function linear(
  id: string,
  label: string,
  symbol: string,
  factor: number,
): Unit {
  return {
    id,
    label,
    symbol,
    toBase: (v) => v * factor,
    fromBase: (v) => v / factor,
  };
}

export function affine(
  id: string,
  label: string,
  symbol: string,
  scale: number,
  offset: number,
): Unit {
  return {
    id,
    label,
    symbol,
    toBase: (v) => v * scale + offset,
    fromBase: (v) => (v - offset) / scale,
  };
}

export function convert(value: number, from: Unit, to: Unit): number {
  return to.fromBase(from.toBase(value));
}

const NUMBER_RE = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

export function parseInput(text: string): number | null {
  const clean = text.trim().replace(/[,_\s]/g, "");
  if (!clean) return null;
  if (!NUMBER_RE.test(clean))
    throw new Error("Enter a valid number, e.g. 12.5 or 1e3");
  return Number(clean);
}

export function formatNumber(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (n === 0) return "0";
  const abs = Math.abs(n);
  if (abs >= 1e15 || abs < 1e-9)
    return Number(n.toPrecision(12)).toExponential().replace("e+", "e");
  return n.toLocaleString("en-US", {
    useGrouping: false,
    maximumSignificantDigits: 12,
  });
}
