import type { Enums, Tables } from "@/lib/database.types";

export type Zone = Tables<"shipping_zones">;
export type Plug = Enums<"plug_type">;

/** A delivery country together with everything that follows from choosing it. */
export type Country = Omit<Tables<"countries">, "zone_id"> & { zone: Zone };

export const COUNTRY_KEY = "halfwave.country";

/**
 * Runs in the page before anything is painted, so a returning visitor never sees
 * a price in the wrong currency first. Without a saved choice it reads the region
 * from the browser's languages: "en-GB" means United Kingdom, plain "en" nothing.
 */
export function marketScript(countries: Pick<Country, "code" | "currency">[], fallback: string): string {
  const currencies = Object.fromEntries(countries.map(({ code, currency }) => [code, currency]));
  // Data goes into a <script> tag, so it must not be able to close it.
  const data = [currencies, fallback, COUNTRY_KEY].map((value) => JSON.stringify(value).replace(/</g, "\\u003c")).join();
  return `(function(m,f,k){var c;try{c=localStorage.getItem(k)}catch(e){}
if(!m[c]){c=f;var l=navigator.languages||[navigator.language];for(var i=0;i<l.length;i++){var r=/-([A-Z]{2})$/i.exec(l[i]||"");if(r&&m[r[1].toUpperCase()]){c=r[1].toUpperCase();break}}}
var d=document.documentElement.dataset;if(m[c]){d.country=c;d.currency=m[c]}})(${data})`;
}
