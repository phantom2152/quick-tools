import { generate, correction } from "lean-qr";

export type Level = "L" | "M" | "Q" | "H";
export type Matrix = ReturnType<typeof generate>;

const QUIET = 2; // margin in modules

/** Throws if the text is too long for a QR code. */
export function makeMatrix(text: string, level: Level): Matrix {
  return generate(text, { minCorrectionLevel: correction[level] });
}

export function toSvg(code: Matrix): string {
  const total = code.size + QUIET * 2;
  let d = "";
  for (let y = 0; y < code.size; y++)
    for (let x = 0; x < code.size; x++)
      if (code.get(x, y)) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges">` +
    `<rect width="${total}" height="${total}" fill="#fff"/><path d="${d}"/></svg>`
  );
}

export const svgDataUrl = (svg: string) =>
  "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);

/** Draw to a canvas at `scale` pixels per module. */
export function toCanvas(code: Matrix, scale = 12): HTMLCanvasElement {
  const total = code.size + QUIET * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = total * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#000";
  for (let y = 0; y < code.size; y++)
    for (let x = 0; x < code.size; x++)
      if (code.get(x, y)) ctx.fillRect((x + QUIET) * scale, (y + QUIET) * scale, scale, scale);
  return canvas;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
