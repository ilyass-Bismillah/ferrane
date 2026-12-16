import type { Enums } from "@/lib/database.types";

export const CURRENCIES = ["USD", "EUR", "GBP"] as const;
export type Currency = Enums<"currency">;

/** An amount in cents for each currency. Set by the shop, never converted. */
export type Prices = Record<Currency, number>;

export const CURRENCY_SYMBOL: Record<Currency, string> = { USD: "$", EUR: "€", GBP: "£" };

/**
 * Formatted by hand because server and browser can ship different locale data,
 * and a price that differs by one space is a hydration error.
 */
export function formatMoney(cents: number, currency: Currency): string {
  const [units, fraction] = (cents / 100).toFixed(cents % 100 === 0 ? 0 : 2).split(".");
  const grouped = units.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${CURRENCY_SYMBOL[currency]}${grouped}${fraction ? `.${fraction}` : ""}`;
}

/** The lowest amount in each currency. */
export function lowestPrices(all: Prices[]): Prices {
  const lowest = (currency: Currency) => Math.min(...all.map((prices) => prices[currency]));
  return { USD: lowest("USD"), EUR: lowest("EUR"), GBP: lowest("GBP") };
}
