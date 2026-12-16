"use client";

import { TextField } from "@/components/text-field";
import type { Address, Country } from "@/lib/types";

type Props = {
  values: Address;
  errors: Record<string, string>;
  country: Pick<Country, "needs_region" | "needs_postal_code">;
  /** Keeps ids apart when two addresses are on one page. */
  prefix: string;
  /** Tells the browser which of the visitor's addresses to fill in. */
  section: "shipping" | "billing";
  onChange: (change: Partial<Address>) => void;
};

/** Everything except the country, which the delivery address shares with the shop. */
export function AddressFields({ values, errors, country, prefix, section, onChange }: Props) {
  const field = (name: keyof Address, label: string, autoComplete: string) => ({
    id: `${prefix}-${name}`,
    name,
    label,
    autoComplete: `${section} ${autoComplete}`,
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => onChange({ [name]: event.target.value }),
  });
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField {...field("full_name", "Full name", "name")} />
        <TextField {...field("phone", "Phone", "tel")} type="tel" hint="For the courier" />
      </div>
      <TextField {...field("address", "Address", "address-line1")} placeholder="Street and number" />
      <TextField {...field("address_extra", "Apartment, floor, company (optional)", "address-line2")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField {...field("city", "City", "address-level2")} />
        {country.needs_region && <TextField {...field("region", "State, province or region", "address-level1")} />}
        {country.needs_postal_code && <TextField {...field("postal_code", "Postal code", "postal-code")} />}
      </div>
    </>
  );
}
