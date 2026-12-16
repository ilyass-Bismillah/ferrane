type Zone = { fee_cents: number; free_over_cents: number | null };

/** Shown before checkout. `place_order` computes the amount that is charged. */
export function shippingFor(zone: Zone, subtotalCents: number): number {
  const free = zone.free_over_cents !== null && subtotalCents >= zone.free_over_cents;
  return free ? 0 : zone.fee_cents;
}
