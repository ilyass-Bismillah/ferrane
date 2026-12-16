/**
 * The slides that open the home page. `color` is the backdrop of the photo, so
 * the two run into each other: pick it from the left edge of the picture.
 */
export type Slide = { product: string; headline: string; color: string; isDark?: boolean };

export const SLIDES: Slide[] = [
  { product: "arc", headline: "38 hours of quiet on one charge", color: "#ffdb38" },
  { product: "cord", headline: "One cable for every phone at home", color: "#00a2d7" },
  { product: "pip", headline: "Earbuds that stay put on a run", color: "#9cae9c" },
  { product: "pip-stem", headline: "Clear calls on a windy street", color: "#171717", isDark: true },
  { product: "slab", headline: "Two full charges in your hand luggage", color: "#e3e2e8" },
];
