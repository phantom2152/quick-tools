import { ratio, type Ratio } from "./ratio";

const clean = (text: string) => text.trim().replace(/[,_\s]/g, "");

const DEC_RE = /^([+-])?(\d*)\.?(\d*)(?:e([+-]?\d+))?$/i;

export function parseDecimal(text: string): Ratio {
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

export function parseRadix(text: string, base: 2 | 16): Ratio {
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
export function parseFraction(text: string): Ratio {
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
