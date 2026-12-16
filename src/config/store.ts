/** Everything that makes this store yours rather than someone else's. */
export const store = {
  name: "Ferrane",
  tagline: "Zellige, cut by hand in Fès",
  description:
    "Hand-cut zellige and bejmat from Fès, sold by the box and delivered across Morocco. Pay when it arrives.",
  email: "atelier@ferrane.example",
  phone: "+212 5 35 00 00 00",
  locale: "en",
  currency: "MAD",
  timeZone: "Africa/Casablanca",
  /** A variant at or below this many boxes is flagged as running low. */
  lowStock: 10,
} as const;
