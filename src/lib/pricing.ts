import { addWorkingDays } from "@/lib/dates";
import type { Country, Currency, DeliveryMethod, Zone } from "@/lib/types";

/** Codes customers can enter, with the percentage they take off the products. */
export const PROMOS: Record<string, number> = { WELCOME10: 10 };

export const findPromo = (code: string) => {
  const key = code.trim().toUpperCase();
  return Object.hasOwn(PROMOS, key) ? key : null;
};

/** Express costs its extra on top, also when standard delivery is free. */
export function shippingFor(zone: Zone, subtotal: number, currency: Currency, method: DeliveryMethod = "standard"): number {
  const standard = subtotal >= zone.free_over[currency] ? 0 : zone.fees[currency];
  return method === "express" ? standard + zone.express.extra[currency] : standard;
}

export function totalsFor(
  country: Pick<Country, "zone" | "currency">,
  subtotal: number,
  { method = "standard", promo = null }: { method?: DeliveryMethod; promo?: string | null } = {},
) {
  const discount = promo ? Math.round((subtotal * (PROMOS[promo] ?? 0)) / 100) : 0;
  // Free delivery looks at the subtotal before the code, so a code never adds a fee.
  const shipping = shippingFor(country.zone, subtotal, country.currency, method);
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
export type Totals = ReturnType<typeof totalsFor>;

export function arrivalFor(zone: Zone, method: DeliveryMethod, today: string): [string, string] {
  const [from, to] = method === "express" ? zone.express.days : zone.days;
  return [addWorkingDays(today, from), addWorkingDays(today, to)];
}
