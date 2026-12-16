/** Exact rational number: n / d with d > 0, always reduced. */
export interface Ratio {
  n: bigint;
  d: bigint;
}

function gcd(a: bigint, b: bigint): bigint {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b) [a, b] = [b, a % b];
  return a;
}

function ratio(n: bigint, d: bigint = 1n): Ratio {
  if (d === 0n) throw new Error("Denominator can't be zero");
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}

function scaleDown(r: Ratio, divisor: bigint): Ratio {
  return ratio(r.n, r.d * divisor);
}

const clean = (text: string) => text.trim().replace(/[,_\s]/g, "");

const DEC_RE = /^([+-])?(\d*)\.?(\d*)(?:e([+-]?\d+))?$/i;

function parseDecimal(text: string): Ratio {
  const m = DEC_RE.exec(clean(text));
  if (!m || (!m[2] && !m[3]))
    throw new Error("Not a valid decimal number, e.g. 12.5 or 1e-3");
  const [, sign, int = "", frac = "", exp = "0"] = m;

  const e = Number(exp) - frac.length;
  if (Math.abs(e) > 1000) throw new Error("Exponent is too large");

  let n = BigInt(int + frac || "0");
  if (sign === "-") n = -n;
  return e >= 0 ? ratio(n * 10n ** BigInt(e)) : ratio(n, 10n ** BigInt(-e));
}

function parseRadix(text: string, base: 2 | 16): Ratio {
  let s = clean(text).toLowerCase();
  let neg = false;
  if (s[0] === "-" || s[0] === "+") {
    neg = s[0] === "-";
    s = s.slice(1);
  }
  const prefix = base === 2 ? "0b" : "0x";
  if (s.startsWith(prefix)) s = s.slice(2);

  const valid = base === 2 ? /^[01]+$/ : /^[0-9a-f]+$/;
  if (!valid.test(s)) {
    throw new Error(
      base === 2
        ? "Binary digits are 0 and 1 only"
        : "Hex digits are 0-9 and A-F",
    );
  }
  const n = BigInt(prefix + s);
  return ratio(neg ? -n : n);
}

/** Accepts "3/4", "-3/4" and mixed numbers like "1 1/2". */
function parseFraction(text: string): Ratio {
  const m = /^([+-])?\s*(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(
    text.trim().replace(/_/g, ""),
  );
  if (!m)
    throw new Error("Use a fraction like 3/4 or a mixed number like 1 1/2");
  const [, sign, whole = "0", num = "0", den = "1"] = m;
  const d = BigInt(den);
  const n = BigInt(whole) * d + BigInt(num);
  return ratio(sign === "-" ? -n : n, d);
}

/**
 * Decimal string of r, to about `sig` significant digits.
 * Adds "…" when the true value has more digits than shown (e.g. 1/3).
 */
function formatDecimal(
  r: Ratio,
  suffix = "",
  sig = 12,
  maxFrac = 60,
): string {
  const neg = r.n < 0n;
  const n = neg ? -r.n : r.n;
  const int = n / r.d;
  let rem = n % r.d;
  const intStr = int.toString();

  let frac = "";
  let digits = int > 0n ? intStr.length : 0;
  while (rem !== 0n && digits < sig && frac.length < maxFrac) {
    rem *= 10n;
    const digit = rem / r.d;
    rem %= r.d;
    frac += digit.toString();
    if (digits > 0 || digit !== 0n) digits++;
  }

  const text = (neg ? "-" : "") + intStr + (frac ? "." + frac : "");
  return text + (rem === 0n ? "" : "…") + suffix;
}

function formatFraction(r: Ratio): string {
  if (r.d === 1n) return r.n.toString();
  const improper = `${r.n}/${r.d}`;
  const abs = r.n < 0n ? -r.n : r.n;
  if (abs < r.d) return improper;
  const mixed = `${r.n < 0n ? "-" : ""}${abs / r.d} ${abs % r.d}/${r.d}`;
  return `${improper}  (${mixed})`;
}

/** Binary / hex digits. Null when r isn't a whole number. Negatives get a minus sign (not two's complement). */
function formatRadix(r: Ratio, base: 2 | 16): string | null {
  if (r.d !== 1n) return null;
  const neg = r.n < 0n;
  let s = (neg ? -r.n : r.n).toString(base);

  if (base === 2) {
    s = s
      .padStart(Math.ceil(s.length / 8) * 8, "0")
      .match(/.{8}/g)!
      .join(" ");
  } else {
    s = s.toUpperCase();
  }
  return (neg ? "-" : "") + s;
}

export type FormatId = "dec" | "bin" | "hex" | "frac" | "perc" | "ppm";

export interface NumberFormat {
  id: FormatId;
  parse: (text: string) => Ratio;
  /** Null means "can't be shown for this value" (e.g. 0.5 in binary). */
  format: (r: Ratio) => string | null;
}

// ids must match the <option> values of #number-from in convert.html
export const FORMATS: NumberFormat[] = [
  {
    id: "dec",
    parse: parseDecimal,
    format: (r) => formatDecimal(r),
  },
  {
    id: "bin",
    parse: (t) => parseRadix(t, 2),
    format: (r) => formatRadix(r, 2),
  },
  {
    id: "hex",
    parse: (t) => parseRadix(t, 16),
    format: (r) => formatRadix(r, 16),
  },
  {
    id: "frac",
    parse: parseFraction,
    format: formatFraction,
  },
  {
    id: "perc",
    parse: (t) => scaleDown(parseDecimal(t.replace(/%\s*$/, "")), 100n),
    format: (r) => formatDecimal({ n: r.n * 100n, d: r.d }, "%"),
  },
  {
    id: "ppm",
    parse: (t) =>
      scaleDown(parseDecimal(t.replace(/\s*ppm\s*$/i, "")), 1000000n),
    format: (r) => formatDecimal({ n: r.n * 1000000n, d: r.d }, " ppm"),
  },
];
