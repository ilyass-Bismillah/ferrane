export const CUT_ALLOWANCES = [0, 10, 15] as const;

/** Whole boxes needed for an area, with a percentage added for cuts and breakage. */
export function boxesForArea(areaM2: number, allowancePercent: number, boxM2: number): number {
  if (!(areaM2 > 0) || !(boxM2 > 0)) return 0;
  const exact = (areaM2 * (1 + allowancePercent / 100)) / boxM2;
  // Guards against 5.000000001 boxes becoming 6.
  return Math.ceil(Number(exact.toFixed(6)));
}
