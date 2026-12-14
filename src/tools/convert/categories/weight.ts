import { linear, type UnitCategory } from "../units";

// Base unit: kilogram
export const weight: UnitCategory = {
  id: "weight",
  title: "Weight",
  defaultFrom: "lb",
  defaultTo: "kg",
  units: [
    linear("mg", "Milligram", "mg", 1e-6),
    linear("g", "Gram", "g", 1e-3),
    linear("kg", "Kilogram", "kg", 1),
    linear("t", "Metric tonne", "t", 1e3),
    linear("oz", "Ounce", "oz", 0.028349523125),
    linear("lb", "Pound", "lb", 0.45359237),
    linear("st", "Stone", "st", 6.35029318),
  ],
};
