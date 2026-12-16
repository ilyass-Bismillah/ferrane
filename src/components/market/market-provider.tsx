"use client";

import { createContext, use, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { store } from "@/config/store";
import { COUNTRY_KEY } from "@/lib/market";
import type { Country } from "@/lib/types";

type Market = {
  countries: Country[];
  /** The delivery country. Until the page is interactive this is the default one. */
  country: Country;
  setCountry: (code: string) => void;
};

const MarketContext = createContext<Market | null>(null);
const listeners = new Set<() => void>();

// `marketScript` has already put the visitor's country on <html>, which also
// decides the currency shown by <Price>. That attribute is the single source.
const snapshot = () => document.documentElement.dataset.country ?? store.defaultCountry;

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => void listeners.delete(notify);
}

export function MarketProvider({ countries, children }: { countries: Country[]; children: ReactNode }) {
  const code = useSyncExternalStore(subscribe, snapshot, () => store.defaultCountry);
  const value = useMemo<Market>(() => ({
    countries,
    country: countries.find((country) => country.code === code) ?? countries[0],
    setCountry(next) {
      const chosen = countries.find((country) => country.code === next);
      if (!chosen) return;
      document.documentElement.dataset.country = chosen.code;
      document.documentElement.dataset.currency = chosen.currency;
      try {
        localStorage.setItem(COUNTRY_KEY, chosen.code);
      } catch {
        // Without storage the choice lasts until the page is closed.
      }
      listeners.forEach((notify) => notify());
    },
  }), [countries, code]);

  return <MarketContext value={value}>{children}</MarketContext>;
}

export function useMarket(): Market {
  const value = use(MarketContext);
  if (!value) throw new Error("useMarket must be used inside MarketProvider");
  return value;
}
