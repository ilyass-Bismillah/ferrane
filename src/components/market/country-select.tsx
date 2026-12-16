"use client";

import { ChevronDownIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { useMarket } from "@/components/market/market-provider";
import { cn } from "@/lib/utils";

/**
 * A native select: 35 countries are quicker to pick with the phone's own wheel
 * or by typing a letter, and browsers can fill it in.
 */
function Options() {
  const { countries } = useMarket();
  const zones = [...new Map(countries.map(({ zone }) => [zone.id, zone.name]))];
  return zones.map(([id, name]) => (
    <optgroup key={id} label={name}>
      {countries.filter(({ zone }) => zone.id === id).map(({ code, name: country }) => (
        <option key={code} value={code}>{country}</option>
      ))}
    </optgroup>
  ));
}

type SelectProps = Omit<ComponentProps<"select">, "value" | "onChange"> & { value: string; onValue: (code: string) => void };

/** A country on its own, for addresses that do not decide the delivery. */
export function CountryField({ className, value, onValue, ...props }: SelectProps) {
  return (
    <div className={cn("relative", className)}>
      <select
        value={value}
        onChange={(event) => onValue(event.target.value)}
        className="h-11 w-full appearance-none truncate rounded-lg border border-input bg-card pr-9 pl-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm"
        {...props}
      >
        <Options />
      </select>
      <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

/** The delivery country. Changes prices, dates and plugs across the shop. */
export function CountrySelect(props: Omit<SelectProps, "value" | "onValue">) {
  const { country, setCountry } = useMarket();
  return <CountryField value={country.code} onValue={setCountry} {...props} />;
}

/** Short form for the header: the real select lies invisibly over the label. */
export function CountryButton() {
  const { country, setCountry } = useMarket();
  return (
    <div className="relative flex h-10 items-center whitespace-nowrap gap-1 rounded-lg px-2.5 text-sm font-medium transition-colors hover:bg-muted has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
      <span aria-hidden className="tabular-nums">
        {country.code}
        <span className="max-sm:hidden"> · {country.currency}</span>
      </span>
      <ChevronDownIcon aria-hidden className="size-3.5 text-muted-foreground max-sm:hidden" />
      <select
        aria-label="Delivery country"
        value={country.code}
        onChange={(event) => setCountry(event.target.value)}
        className="absolute inset-0 cursor-pointer appearance-none text-base opacity-0"
      >
        <Options />
      </select>
    </div>
  );
}
