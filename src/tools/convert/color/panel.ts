import { copyWithFeedback } from "../../../lib/dom";
import {
  hslToRgb,
  parseHex,
  parseHsl,
  parseRgb,
  rgbToHsl,
  toHex,
  toHsl,
  toRgb,
  type HslColor,
  type RgbColor,
} from "./convert";

const FORMATS = ["hex", "rgb", "hsl"] as const;
type Format = (typeof FORMATS)[number];

const SLIDERS = [
  { key: "h", label: "Hue", max: 360 },
  { key: "s", label: "Saturation", max: 100 },
  { key: "l", label: "Lightness", max: 100 },
] as const;

export function initColorPanel(pane: HTMLElement) {
  pane.innerHTML = `
    <h2>Color</h2>
    <p class="hint">Pick a color, drag the sliders, or type a HEX, RGB, or HSL value.</p>
    <div class="color-layout">
      <input id="color-picker" class="color-swatch" type="color" aria-label="Color picker" />
      <div class="color-fields">
        ${FORMATS.map(
          (f) => `
          <div class="color-field">
            <label for="color-${f}">${f.toUpperCase()}</label>
            <input id="color-${f}" type="text" autocomplete="off" spellcheck="false" />
            <button type="button" class="btn-ghost" data-copy="${f}">Copy</button>
            <small id="color-${f}-error" aria-live="polite"></small>
          </div>`,
        ).join("")}
      </div>
      <div class="color-sliders">
        ${SLIDERS.map(
          ({ key, label, max }) => `
          <div class="color-slider">
            <label for="color-${key}">${label}</label>
            <input id="color-${key}" type="range" min="0" max="${max}" step="1" />
            <output id="color-${key}-out"></output>
          </div>`,
        ).join("")}
      </div>
    </div>
  `;

  const q = <T extends HTMLElement>(id: string) =>
    pane.querySelector<T>(`#color-${id}`)!;
  const picker = q<HTMLInputElement>("picker");

  const values: Record<Format, string> = { hex: "", rgb: "", hsl: "" };
  let current: HslColor;

  function setError(format: Format, message: string) {
    q(`${format}-error`).textContent = message;
    q(format).setAttribute("aria-invalid", String(message !== ""));
  }

  // hsl is kept separately so hue survives when saturation hits 0
  function setColor(rgb: RgbColor, hsl = rgbToHsl(rgb), source?: Format) {
    current = hsl;
    values.hex = toHex(rgb);
    values.rgb = toRgb(rgb);
    values.hsl = toHsl(hsl);
    picker.value = values.hex.toLowerCase();

    for (const f of FORMATS) {
      if (f !== source) q<HTMLInputElement>(f).value = values[f];
      setError(f, "");
    }

    for (const { key } of SLIDERS) {
      q<HTMLInputElement>(key).value = String(Math.round(hsl[key]));
      q(`${key}-out`).textContent =
        `${Math.round(hsl[key])}${key === "h" ? "°" : "%"}`;
    }

    const { h, s, l } = hsl;
    q("s").style.background =
      `linear-gradient(to right, hsl(${h} 0% ${l}%), hsl(${h} 100% ${l}%))`;
    q("l").style.background =
      `linear-gradient(to right, #000, hsl(${h} ${s}% 50%), #fff)`;
  }

  function readInput(format: Format) {
    const text = q<HTMLInputElement>(format).value;
    try {
      if (format === "hsl") {
        const hsl = parseHsl(text);
        setColor(hslToRgb(hsl), hsl, format);
      } else {
        const rgb = format === "hex" ? parseHex(text) : parseRgb(text);
        setColor(rgb, undefined, format);
      }
    } catch (e) {
      setError(format, (e as Error).message);
    }
  }

  for (const f of FORMATS) {
    const input = q<HTMLInputElement>(f);
    input.addEventListener("input", () => readInput(f));
    // Tidy up the typed value on Enter or blur
    input.addEventListener("change", () => {
      if (input.getAttribute("aria-invalid") !== "true")
        input.value = values[f];
    });

    const copy = pane.querySelector<HTMLButtonElement>(`[data-copy="${f}"]`)!;
    copy.addEventListener("click", () => copyWithFeedback(copy, values[f]));
  }

  for (const { key } of SLIDERS) {
    const slider = q<HTMLInputElement>(key);
    slider.addEventListener("input", () => {
      const hsl = { ...current, [key]: Number(slider.value) };
      setColor(hslToRgb(hsl), hsl);
    });
  }

  picker.addEventListener("input", () => setColor(parseHex(picker.value)));

  setColor(parseHex("#4C8DFF"));
}
