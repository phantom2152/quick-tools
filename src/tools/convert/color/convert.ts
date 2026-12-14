export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number; // 0-360
  s: number; // 0-100
  l: number; // 0-100
}

export function parseHex(text: string): RgbColor {
  const match = text.trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!match) throw new Error("Enter a 3 or 6 digit HEX color, e.g. #4c8dff");

  const hex = match[1].length === 3 ? match[1].replace(/./g, "$&$&") : match[1];

  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
  };
}

// Accepts "fn(a, b, c)", "a, b, c" or "a b c"
function splitChannels(text: string, fn: "rgb" | "hsl"): string[] {
  const body = text
    .trim()
    .replace(new RegExp(`^${fn}\\s*\\(`, "i"), "")
    .replace(/\)$/, "")
    .trim();
  return body.split(/\s*,\s*|\s+/);
}

function parseNumber(text: string, max: number, error: string): number {
  const value = Number(text);
  if (text === "" || !Number.isFinite(value) || value < 0 || value > max) {
    throw new Error(error);
  }
  return value;
}

export function parseRgb(text: string): RgbColor {
  const parts = splitChannels(text, "rgb");
  if (parts.length !== 3) throw new Error("Enter 3 values, e.g. 76, 141, 255");

  const [r, g, b] = parts.map((part) =>
    Math.round(parseNumber(part, 255, "RGB values must be from 0 to 255")),
  );
  return { r, g, b };
}

export function parseHsl(text: string): HslColor {
  const parts = splitChannels(text, "hsl");
  if (parts.length !== 3)
    throw new Error("Enter 3 values, e.g. 218, 100%, 65%");

  const percent = "Saturation and lightness must be from 0 to 100%";
  return {
    h: parseNumber(
      parts[0].replace(/deg$/i, ""),
      360,
      "Hue must be from 0 to 360",
    ),
    s: parseNumber(parts[1].replace(/%$/, ""), 100, percent),
    l: parseNumber(parts[2].replace(/%$/, ""), 100, percent),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(value * 255);
  };
  return { r: channel(0), g: channel(8), b: channel(4) };
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === red) h = ((green - blue) / delta) % 6;
    else if (max === green) h = (blue - red) / delta + 2;
    else h = (red - green) / delta + 4;
    h = (h * 60 + 360) % 360;
  }

  return { h, s: s * 100, l: l * 100 };
}

export function toHex({ r, g, b }: RgbColor): string {
  const channel = (value: number) => value.toString(16).padStart(2, "0");
  return `#${channel(r)}${channel(g)}${channel(b)}`.toUpperCase();
}

export function toRgb({ r, g, b }: RgbColor): string {
  return `rgb(${r}, ${g}, ${b})`;
}

export function toHsl({ h, s, l }: HslColor): string {
  const format = (value: number) => Number(value.toFixed(1)).toString();
  return `hsl(${format(h)}, ${format(s)}%, ${format(l)}%)`;
}
