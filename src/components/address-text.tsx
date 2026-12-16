import { COUNTRIES } from "@/data/countries";
import type { Address } from "@/lib/types";

export const countryName = (code: string) => COUNTRIES.find((country) => country.code === code)?.name ?? code;

export function AddressText({ address }: { address: Address }) {
  const lines = [
    address.full_name,
    address.address,
    address.address_extra,
    [address.city, address.region, address.postal_code].filter(Boolean).join(", "),
    countryName(address.country),
    address.phone,
  ].filter(Boolean);
  return (
    <address className="leading-relaxed not-italic">
      {lines.map((line, index) => <span key={index} className="block break-words">{line}</span>)}
    </address>
  );
}
