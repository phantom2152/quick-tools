import { linear, type UnitCategory } from "../units";

// Base unit: metre
export const length: UnitCategory = {
  id: "length",
  title: "Length",
  defaultFrom: "ft",
  defaultTo: "m",
  units: [
    linear("nm", "Nanometre", "nm", 1e-9),
    linear("um", "Micrometre", "µm", 1e-6),
    linear("mm", "Millimetre", "mm", 1e-3),
    linear("cm", "Centimetre", "cm", 1e-2),
    linear("m", "Metre", "m", 1),
    linear("km", "Kilometre", "km", 1e3),
    linear("in", "Inch", "in", 0.0254),
    linear("ft", "Foot", "ft", 0.3048),
    linear("yd", "Yard", "yd", 0.9144),
    linear("mi", "Mile", "mi", 1609.344),
    linear("nmi", "Nautical mile", "nmi", 1852),
  ],
};
