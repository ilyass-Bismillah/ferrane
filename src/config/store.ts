/** Everything that makes this store yours rather than someone else's. */
export const store = {
  name: "Halfwave",
  tagline: "Audio, desk and power gear",
  headline: "Electronics with the right plug for where you live.",
  description:
    "Headphones, keyboards, monitors and chargers, priced in your currency and delivered with the plug your country uses.",
  email: "hello@halfwave.example",
  phone: "+1 555 010 0199",
  locale: "en",
  /** Used for dates, so the server and every browser print the same day. */
  timeZone: "UTC",
  /** Where visitors start when their browser does not name a country we ship to. */
  defaultCountry: "US",
  /** A finish at or below this many units is flagged as running low. */
  lowStock: 10,
  /** Shows that this is a portfolio project. Set to false for a real shop. */
  isDemo: true,
} as const;
