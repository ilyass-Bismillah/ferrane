"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { AddressFields } from "@/components/address-fields";
import { countryName } from "@/components/address-text";
import { Choice } from "@/components/checkout/choice";
import { CountrySelect } from "@/components/market/country-select";
import { useMarket } from "@/components/market/market-provider";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";
import type { Address, SavedAddress } from "@/lib/types";
import { checkAddress, emailSchema, fieldErrors } from "@/lib/validation";
import { checkoutDraft, EMPTY_ADDRESS, useCheckoutDraft } from "@/stores/checkout-draft";
import { useProfile } from "@/stores/profile";

const withoutLabel = (saved: SavedAddress): Address => ({
  full_name: saved.full_name, phone: saved.phone, address: saved.address, address_extra: saved.address_extra,
  city: saved.city, region: saved.region, postal_code: saved.postal_code, country: saved.country,
});

export function AddressStep({ onDone }: { onDone: () => void }) {
  const draft = useCheckoutDraft();
  const profile = useProfile();
  const { country, setCountry } = useMarket();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const saved = profile?.addresses ?? [];
  const chosen = saved.find((item) => item.address === draft.address.address && item.city === draft.address.city && item.country === country.code);

  // Fills in what the profile knows, once, and only where nothing was typed.
  useEffect(() => {
    const { email, address } = checkoutDraft.get();
    if (!profile || email || address.full_name || address.address) return;
    const own = profile.addresses.filter((item) => item.country === country.code);
    const best = own.find(({ id }) => id === profile.default_address) ?? own[0];
    checkoutDraft.set({
      email: profile.email,
      address: best ? withoutLabel(best) : { ...EMPTY_ADDRESS, full_name: profile.full_name, phone: profile.phone },
    });
  }, [profile, country.code]);

  function choose(id: string) {
    const item = saved.find((candidate) => candidate.id === id);
    setErrors({});
    if (item) setCountry(item.country);
    checkoutDraft.set({
      address: item ? withoutLabel(item) : { ...EMPTY_ADDRESS, full_name: profile?.full_name ?? "", phone: profile?.phone ?? "" },
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const contact = emailSchema.safeParse({ email: draft.email });
    const address = checkAddress({ ...draft.address, country: country.code }, country);
    const found = { ...(!contact.success && fieldErrors(contact.error)), ...address.errors };
    setErrors(found);
    if (contact.success && address.data) {
      checkoutDraft.set({ email: contact.data.email, address: address.data });
      return onDone();
    }
    const form = event.currentTarget;
    requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {!profile && (
        <p className="text-muted-foreground">
          Ordered here before? <Link href="/account?next=/checkout" className="text-foreground underline underline-offset-4">Sign in</Link> and your address is filled in.
        </p>
      )}
      <TextField
        id="checkout-email" name="email" type="email" label="Email" autoComplete="email" hint="You need it to track the order"
        value={draft.email} error={errors.email} onChange={(event) => checkoutDraft.set({ email: event.target.value })}
      />

      {saved.length > 0 && (
        <RadioGroup aria-label="Saved addresses" value={chosen?.id ?? "new"} onValueChange={choose} className="grid gap-3 sm:grid-cols-2">
          {saved.map((item) => (
            <Choice key={item.id} value={item.id} title={item.label}>{item.address}, {item.city}, {countryName(item.country)}</Choice>
          ))}
          <Choice value="new" title="Another address" />
        </RadioGroup>
      )}

      <Field>
        <FieldLabel htmlFor="checkout-country">Country</FieldLabel>
        <CountrySelect id="checkout-country" autoComplete="shipping country" />
        <FieldDescription>Decides the currency, the delivery cost and the plug</FieldDescription>
      </Field>
      <AddressFields
        prefix="delivery" section="shipping" values={draft.address} errors={errors} country={country}
        onChange={(change) => checkoutDraft.set({ address: { ...checkoutDraft.get().address, ...change } })}
      />
      {profile && !chosen && (
        <label htmlFor="save-address" className="flex cursor-pointer items-center gap-3 py-1">
          <Checkbox id="save-address" checked={draft.save_address} onCheckedChange={(checked) => checkoutDraft.set({ save_address: checked === true })} />
          Save this address in my account
        </label>
      )}
      <Button type="submit" size="lg" className="max-sm:w-full">Continue to delivery</Button>
    </form>
  );
}
