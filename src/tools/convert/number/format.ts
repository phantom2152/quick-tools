import type { Ratio } from "./ratio";

/**
 * Decimal string of r, to about `sig` significant digits.
 * Adds "…" when the true value has more digits than shown (e.g. 1/3).
 */
export function formatDecimal(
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

export function formatFraction(r: Ratio): string {
  if (r.d === 1n) return r.n.toString();
  const improper = `${r.n}/${r.d}`;
  const abs = r.n < 0n ? -r.n : r.n;
  if (abs < r.d) return improper;
  const mixed = `${r.n < 0n ? "-" : ""}${abs / r.d} ${abs % r.d}/${r.d}`;
  return `${improper}  (${mixed})`;
}

/** Binary / hex digits. Null when r isn't a whole number. Negatives get a minus sign (not two's complement). */
export function formatRadix(r: Ratio, base: 2 | 16): string | null {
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
