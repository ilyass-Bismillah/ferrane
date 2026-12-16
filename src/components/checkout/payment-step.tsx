"use client";

import { useState, type FormEvent } from "react";
import { AddressFields } from "@/components/address-fields";
import { Choice } from "@/components/checkout/choice";
import { CountryField } from "@/components/market/country-select";
import { useMarket } from "@/components/market/market-provider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { RadioGroup } from "@/components/ui/radio-group";
import { PAYMENT_LABEL } from "@/lib/order-status";
import type { PaymentMethod } from "@/lib/types";
import { checkAddress } from "@/lib/validation";
import { checkoutDraft, useCheckoutDraft } from "@/stores/checkout-draft";

const notes: Record<PaymentMethod, string> = {
  card: "A made-up card for trying the checkout",
  paypal: "Simulated, you stay on this page",
  on_delivery: "Pay the courier by card or cash",
};

/**
 * There are no card fields on purpose: nothing is charged here, and a portfolio
 * must never hold a real card number. A payment provider's own form goes here.
 */
export function PaymentStep({ onDone }: { onDone: () => void }) {
  const draft = useCheckoutDraft();
  const { country, countries } = useMarket();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const billing = { ...draft.billing, country: draft.billing.country || country.code };
  const billingCountry = countries.find(({ code }) => code === billing.country) ?? country;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft.billing_same) return onDone();
    const checked = checkAddress(billing, billingCountry);
    setErrors(checked.errors ?? {});
    if (checked.data) {
      checkoutDraft.set({ billing: checked.data });
      return onDone();
    }
    const form = event.currentTarget;
    requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-6">
      <RadioGroup aria-label="Payment method" value={draft.payment} onValueChange={(next) => checkoutDraft.set({ payment: next as PaymentMethod })} className="gap-3">
        {(Object.keys(PAYMENT_LABEL) as PaymentMethod[]).map((option) => (
          <Choice key={option} value={option} title={PAYMENT_LABEL[option]}>{notes[option]}</Choice>
        ))}
      </RadioGroup>

      <label htmlFor="billing-same" className="flex cursor-pointer items-center gap-3 py-1">
        <Checkbox id="billing-same" checked={draft.billing_same} onCheckedChange={(checked) => checkoutDraft.set({ billing_same: checked === true })} />
        Billing address is the delivery address
      </label>
      {!draft.billing_same && (
        <fieldset className="space-y-5">
          <legend className="mb-4 font-semibold">Billing address</legend>
          <Field>
            <FieldLabel htmlFor="billing-country">Country</FieldLabel>
            <CountryField
              id="billing-country" autoComplete="billing country" value={billing.country}
              onValue={(code) => checkoutDraft.set({ billing: { ...billing, country: code } })}
            />
          </Field>
          <AddressFields
            prefix="billing" section="billing" values={billing} errors={errors} country={billingCountry}
            onChange={(change) => checkoutDraft.set({ billing: { ...billing, ...change } })}
          />
        </fieldset>
      )}
      <Button type="submit" size="lg" className="max-sm:w-full">Continue to review</Button>
    </form>
  );
}
