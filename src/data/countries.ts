import type { Country, Currency, Plug, Zone } from "@/lib/types";

/** Amounts in cents. Days are working days, from the day after the order. */
const ZONES: Zone[] = [
  {
    id: "europe", name: "Europe",
    fees: { USD: 900, EUR: 800, GBP: 700 }, free_over: { USD: 11000, EUR: 10000, GBP: 8500 }, days: [2, 4],
    express: { extra: { USD: 900, EUR: 800, GBP: 700 }, days: [1, 2] },
  },
  {
    id: "north-america", name: "North America",
    fees: { USD: 1200, EUR: 1100, GBP: 1000 }, free_over: { USD: 15000, EUR: 14000, GBP: 12000 }, days: [3, 5],
    express: { extra: { USD: 1400, EUR: 1300, GBP: 1100 }, days: [1, 2] },
  },
  {
    id: "asia-pacific", name: "Asia Pacific",
    fees: { USD: 1700, EUR: 1600, GBP: 1400 }, free_over: { USD: 25000, EUR: 23000, GBP: 20000 }, days: [4, 7],
    express: { extra: { USD: 1900, EUR: 1800, GBP: 1500 }, days: [2, 3] },
  },
  {
    id: "middle-east-and-africa", name: "Middle East and Africa",
    fees: { USD: 1900, EUR: 1800, GBP: 1600 }, free_over: { USD: 25000, EUR: 23000, GBP: 20000 }, days: [4, 8],
    express: { extra: { USD: 1900, EUR: 1800, GBP: 1600 }, days: [2, 4] },
  },
];

type Row = [code: string, name: string, zone: string, currency: Currency, plug: Plug, needsRegion: boolean, needsPostalCode: boolean];

const ROWS: Row[] = [
  ["AT", "Austria", "europe", "EUR", "C", false, true],
  ["BE", "Belgium", "europe", "EUR", "C", false, true],
  ["CZ", "Czechia", "europe", "EUR", "C", false, true],
  ["DK", "Denmark", "europe", "EUR", "C", false, true],
  ["FI", "Finland", "europe", "EUR", "C", false, true],
  ["FR", "France", "europe", "EUR", "C", false, true],
  ["DE", "Germany", "europe", "EUR", "C", false, true],
  ["GR", "Greece", "europe", "EUR", "C", false, true],
  ["IE", "Ireland", "europe", "EUR", "G", false, true],
  ["IT", "Italy", "europe", "EUR", "C", false, true],
  ["NL", "Netherlands", "europe", "EUR", "C", false, true],
  ["NO", "Norway", "europe", "EUR", "C", false, true],
  ["PL", "Poland", "europe", "EUR", "C", false, true],
  ["PT", "Portugal", "europe", "EUR", "C", false, true],
  ["ES", "Spain", "europe", "EUR", "C", false, true],
  ["SE", "Sweden", "europe", "EUR", "C", false, true],
  ["CH", "Switzerland", "europe", "EUR", "C", false, true],
  ["GB", "United Kingdom", "europe", "GBP", "G", false, true],
  ["CA", "Canada", "north-america", "USD", "A", true, true],
  ["MX", "Mexico", "north-america", "USD", "A", true, true],
  ["US", "United States", "north-america", "USD", "A", true, true],
  ["AU", "Australia", "asia-pacific", "USD", "I", true, true],
  ["HK", "Hong Kong", "asia-pacific", "USD", "G", false, false],
  ["JP", "Japan", "asia-pacific", "USD", "A", true, true],
  ["MY", "Malaysia", "asia-pacific", "USD", "G", false, true],
  ["NZ", "New Zealand", "asia-pacific", "USD", "I", false, true],
  ["SG", "Singapore", "asia-pacific", "USD", "G", false, true],
  ["KR", "South Korea", "asia-pacific", "USD", "C", false, true],
  ["TW", "Taiwan", "asia-pacific", "USD", "A", false, true],
  ["EG", "Egypt", "middle-east-and-africa", "USD", "C", false, true],
  ["MA", "Morocco", "middle-east-and-africa", "EUR", "C", false, true],
  ["QA", "Qatar", "middle-east-and-africa", "USD", "G", false, false],
  ["SA", "Saudi Arabia", "middle-east-and-africa", "USD", "G", false, true],
  ["TR", "Türkiye", "middle-east-and-africa", "EUR", "C", false, true],
  ["AE", "United Arab Emirates", "middle-east-and-africa", "USD", "G", false, false],
];

export const COUNTRIES: Country[] = ROWS.map(([code, name, zone, currency, plug, needs_region, needs_postal_code]) => ({
  code, name, currency, plug, needs_region, needs_postal_code,
  zone: ZONES.find(({ id }) => id === zone)!,
}));

export { ZONES };
