import { affine, linear, type UnitCategory } from "../units";

// Base unit: kelvin
export const temperature: UnitCategory = {
  id: "temperature",
  title: "Temperature",
  defaultFrom: "c",
  defaultTo: "f",
  units: [
    affine("c", "Celsius", "°C", 1, 273.15),
    affine("f", "Fahrenheit", "°F", 5 / 9, 255.3722222222222),
    linear("k", "Kelvin", "K", 1),
  ],
};
