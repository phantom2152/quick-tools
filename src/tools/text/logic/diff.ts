export type Op<T> = { t: " " | "+" | "-"; v: T; w?: T };

export function diffSeq<T>(
  a: T[],
  b: T[],
  eq: (x: T, y: T) => boolean = (x, y) => x === y,
): Op<T>[] | null {
  const n = a.length, m = b.length, W = m + 1;
  if ((n + 1) * W > 6e6) return null;
  const L = new Uint32Array((n + 1) * W);
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      L[i * W + j] = eq(a[i], b[j])
        ? L[(i + 1) * W + j + 1] + 1
        : Math.max(L[(i + 1) * W + j], L[i * W + j + 1]);
  const out: Op<T>[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (eq(a[i], b[j])) { out.push({ t: " ", v: a[i], w: b[j] }); i++; j++; }
    else if (L[(i + 1) * W + j] >= L[i * W + j + 1]) out.push({ t: "-", v: a[i++] });
    else out.push({ t: "+", v: b[j++] });
  }
  while (i < n) out.push({ t: "-", v: a[i++] });
  while (j < m) out.push({ t: "+", v: b[j++] });
  return out;
}

export const tokenize = (s: string): string[] =>
  s.match(/\s+|[\p{L}\p{N}_]+|[^\p{L}\p{N}_\s]/gu) ?? [];

export type Seg = { text: string; changed: boolean };
export type Row = { t: " " | "+" | "-"; segs: Seg[] };
type Norm = (s: string) => string;

function inline(x: string, y: string, norm: Norm): [Seg[], Seg[]] | null {
  const tx = tokenize(x), ty = tokenize(y);
  const ops = diffSeq(tx, ty, (p, q) => norm(p) === norm(q));
  if (!ops || tx.length + ty.length === 0) return null;
  const common = ops.filter((o) => o.t === " ").length;
  if ((common * 2) / (tx.length + ty.length) < 0.4) return null;
  const left: Seg[] = [], right: Seg[] = [];
  const push = (arr: Seg[], text: string, changed: boolean) => {
    const last = arr[arr.length - 1];
    if (last && last.changed === changed) last.text += text;
    else arr.push({ text, changed });
  };
  for (const o of ops) {
    if (o.t === " ") { push(left, o.v, false); push(right, o.w!, false); }
    else if (o.t === "-") push(left, o.v, true);
    else push(right, o.v, true);
  }
  return [left, right];
}

export function diffLines(a: string[], b: string[], norm: Norm): Row[] | null {
  const ops = diffSeq(a, b, (x, y) => norm(x) === norm(y));
  if (!ops) return null;
  const whole = (t: Row["t"], s: string): Row => ({ t, segs: [{ text: s, changed: false }] });
  const rows: Row[] = [];
  for (let k = 0; k < ops.length; ) {
    if (ops[k].t === " ") { rows.push(whole(" ", ops[k].w ?? ops[k].v)); k++; continue; }
    const del: string[] = [], add: string[] = [];
    while (k < ops.length && ops[k].t !== " ") (ops[k].t === "-" ? del : add).push(ops[k++].v);
    const delRows: Row[] = [], addRows: Row[] = [];
    const pairs = Math.min(del.length, add.length);
    for (let p = 0; p < del.length; p++) {
      const r = p < pairs ? inline(del[p], add[p], norm) : null;
      if (r) { delRows.push({ t: "-", segs: r[0] }); addRows.push({ t: "+", segs: r[1] }); }
      else { delRows.push(whole("-", del[p])); if (p < pairs) addRows.push(whole("+", add[p])); }
    }
    for (let p = pairs; p < add.length; p++) addRows.push(whole("+", add[p]));
    rows.push(...delRows, ...addRows);
  }
  return rows;
}
