import type { Currency, Prices } from "@/lib/money";

/** Shown before checkout. `place_order` computes the amount that is charged. */
export function shippingFor(zone: { fees: Prices; free_over: Prices }, subtotalCents: number, currency: Currency): number {
  return subtotalCents >= zone.free_over[currency] ? 0 : zone.fees[currency];
}
