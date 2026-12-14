import { scaleDown, type Ratio } from "./ratio";
import { parseDecimal, parseFraction, parseRadix } from "./parse";
import { formatDecimal, formatFraction, formatRadix } from "./format";

export type FormatId = "dec" | "bin" | "hex" | "frac" | "perc" | "ppm";

export interface NumberFormat {
  id: FormatId;
  label: string;
  placeholder: string;
  parse: (text: string) => Ratio;
  /** Null means "can't be shown for this value" (e.g. 0.5 in binary). */
  format: (r: Ratio) => string | null;
}

export const FORMATS: NumberFormat[] = [
  {
    id: "dec",
    label: "Decimal",
    placeholder: "e.g. 0.125 or 255",
    parse: parseDecimal,
    format: (r) => formatDecimal(r),
  },
  {
    id: "bin",
    label: "Binary",
    placeholder: "e.g. 1010 0101",
    parse: (t) => parseRadix(t, 2),
    format: (r) => formatRadix(r, 2),
  },
  {
    id: "hex",
    label: "Hexadecimal",
    placeholder: "e.g. FF or 0xff",
    parse: (t) => parseRadix(t, 16),
    format: (r) => formatRadix(r, 16),
  },
  {
    id: "frac",
    label: "Fraction",
    placeholder: "e.g. 3/4 or 1 1/2",
    parse: parseFraction,
    format: formatFraction,
  },
  {
    id: "perc",
    label: "Percent",
    placeholder: "e.g. 12.5 or 12.5%",
    parse: (t) => scaleDown(parseDecimal(t.replace(/%\s*$/, "")), 100n),
    format: (r) => formatDecimal({ n: r.n * 100n, d: r.d }, "%"),
  },
  {
    id: "ppm",
    label: "PPM",
    placeholder: "e.g. 2500 or 2500 ppm",
    parse: (t) =>
      scaleDown(parseDecimal(t.replace(/\s*ppm\s*$/i, "")), 1000000n),
    format: (r) => formatDecimal({ n: r.n * 1000000n, d: r.d }, " ppm"),
  },
];
