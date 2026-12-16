import { store } from "@/config/store";

/**
 * Grouping is done by hand because server and browser can ship different
 * locale data, and a price that differs by one space is a hydration error.
 */
export function formatMoney(cents: number): string {
  const whole = cents % 100 === 0;
  const [units, fraction] = (cents / 100).toFixed(whole ? 0 : 2).split(".");
  const grouped = units.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${grouped}${fraction ? `.${fraction}` : ""} ${store.currency}`;
}

export function formatArea(squareMetres: number): string {
  return `${Number(squareMetres.toFixed(2))} m²`;
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: store.timeZone,
});

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export const boxes = (count: number) => `${count} ${count === 1 ? "box" : "boxes"}`;
