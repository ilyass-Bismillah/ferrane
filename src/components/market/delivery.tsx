"use client";

import Link from "next/link";
import { CountrySelect } from "@/components/market/country-select";
import { useMarket } from "@/components/market/market-provider";
import { PLUGS, PlugFace } from "@/components/market/plug-face";
import { formatWindow } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { arrivalFor } from "@/lib/pricing";
import type { Zone } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useToday } from "@/stores/local-store";
import { useProfile } from "@/stores/profile";

export const daysText = ([from, to]: Zone["days"]) => `${from}–${to} working days`;

export function FreeDeliveryLine() {
  const { country: { name, zone, currency } } = useMarket();
  return <p className="truncate">Free delivery to {name} from {formatMoney(zone.free_over[currency], currency)}</p>;
}

/** Home page: pick a country, see what changes. */
export function DeliveryPanel() {
  const { country } = useMarket();
  const { zone, currency } = country;
  return (
    <div className="space-y-10">
      <div className="max-w-sm space-y-2">
        <label htmlFor="delivery-country" className="font-medium">Deliver to</label>
        <CountrySelect id="delivery-country" />
      </div>

      <dl aria-live="polite" className="grid grid-cols-2 gap-x-6 gap-y-8 xl:grid-cols-4">
        {[
          ["Working days", zone.days.join("–")],
          ["Delivery", formatMoney(zone.fees[currency], currency)],
          ["Free delivery from", formatMoney(zone.free_over[currency], currency)],
          ["You pay in", currency],
        ].map(([term, value]) => (
          <div key={term} className="flex flex-col-reverse justify-end gap-1">
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="display text-2xl sm:text-3xl">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <ul className="flex gap-3">
          {PLUGS.map((plug) => (
            <li key={plug} className={cn("transition-[color,opacity] duration-300", plug === country.plug ? "text-foreground" : "text-muted-foreground opacity-35")}>
              <PlugFace type={plug} className="size-14 sm:size-16" />
            </li>
          ))}
        </ul>
        <p className="max-w-xs">Chargers, speakers and monitors come with a type {country.plug} plug.</p>
      </div>
    </div>
  );
}

/** Product page: the same facts, about this product and the signed-in customer. */
export function DeliveryNote({ hasPlug }: { hasPlug: boolean }) {
  const { country } = useMarket();
  const today = useToday();
  const profile = useProfile();
  const home = profile?.addresses.find(({ country: code }) => code === country.code);
  const { zone, currency } = country;
  return (
    <section aria-label="Delivery" className="space-y-4 rounded-xl border p-5">
      <div className="flex items-center justify-between gap-4">
        <label htmlFor="product-country" className="shrink-0 font-medium">Deliver to</label>
        <CountrySelect id="product-country" className="w-52" />
      </div>
      <div aria-live="polite" className="flex items-center gap-4">
        {hasPlug && <PlugFace type={country.plug} className="size-12 shrink-0" />}
        <div className="space-y-1 text-sm leading-relaxed text-muted-foreground">
          <p>
            {today
              ? <>Arrives <span className="font-medium text-foreground">{formatWindow(arrivalFor(zone, "standard", today))}</span></>
              : <>Arrives in {daysText(zone.days)}</>}
            {home && <> at your address in {home.city}</>}.
            {hasPlug && <> Comes with a type {country.plug} plug.</>}
          </p>
          <p>
            {formatMoney(zone.fees[currency], currency)}, or free from {formatMoney(zone.free_over[currency], currency)}.{" "}
            <Link href="/shipping" className="text-foreground underline underline-offset-4">All delivery options</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
