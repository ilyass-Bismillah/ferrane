"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { placeOrder } from "@/actions/checkout";
import { CartLines } from "@/components/cart/cart-lines";
import { useCart } from "@/components/cart/cart-provider";
import { cart } from "@/components/cart/cart-store";
import { DemoNote } from "@/components/demo-note";
import { EmptyState } from "@/components/empty-state";
import { CountrySelect } from "@/components/market/country-select";
import { useMarket } from "@/components/market/market-provider";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { store } from "@/config/store";
import { formatMoney } from "@/lib/money";
import { shippingFor } from "@/lib/shipping";
import { addressErrors, checkoutSchema, fieldErrors } from "@/lib/validation";

type Props = { defaults: { fullName: string; email: string; phone: string } };

export function CheckoutForm({ defaults }: Props) {
  const router = useRouter();
  const { country } = useMarket();
  const { lines, count, status, subtotalCents, hasProblem, reload } = useCart();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState({ text: "", aboutStock: false });
  const [placed, setPlaced] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  // One key per checkout: a retry after a dropped connection cannot order twice.
  const idempotencyKey = useRef<string>(undefined);

  const { currency, zone } = country;
  const shipping = subtotalCents === null ? null : shippingFor(zone, subtotalCents, currency);
  const total = subtotalCents === null || shipping === null ? null : subtotalCents + shipping;
  const money = (cents: number | null) => (cents === null ? "…" : formatMoney(cents, currency));

  function showErrors(next: Record<string, string>) {
    setErrors(next);
    form.current?.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || placed || total === null) return;
    setMessage({ text: "", aboutStock: false });
    // Fields a country does not use are not on the page, so they start out empty.
    const fields = { region: "", postalCode: "", ...Object.fromEntries(new FormData(event.currentTarget)) };
    const parsed = checkoutSchema.safeParse(fields);
    const address = parsed.success ? addressErrors(parsed.data, country) : {};
    if (!parsed.success) return showErrors(fieldErrors(parsed.error));
    if (Object.keys(address).length > 0) return showErrors(address);
    setErrors({});

    startTransition(async () => {
      try {
        idempotencyKey.current ??= crypto.randomUUID();
        const result = await placeOrder({
          ...parsed.data,
          idempotencyKey: idempotencyKey.current,
          expectedTotal: total,
          items: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
        });
        if (result.ok) {
          setPlaced(true);
          cart.clear();
          router.push(`/order/${result.token}`);
          return;
        }
        setMessage({ text: result.message, aboutStock: result.reason === "stock" });
        if (result.errors) showErrors(result.errors);
        if (result.reason) reload();
      } catch {
        setMessage({
          text: "The connection dropped. Press the button again. The order will not be sent twice.",
          aboutStock: false,
        });
      }
    });
  }

  // A stock warning goes away as soon as the cart is corrected.
  const alert = message.aboutStock && status === "ready" && !hasProblem ? "" : message.text;

  if (placed) {
    return <p role="status" className="py-14 text-lg">Order placed. Opening your confirmation…</p>;
  }
  if (count === 0) {
    return (
      <EmptyState title="Your cart is empty" action={<Button size="lg" asChild><Link href="/shop">Browse products</Link></Button>}>
        Add something first, then come back here.
      </EmptyState>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div className="space-y-12">
        <section className="space-y-6">
          <h2 className="text-xl font-semibold">Contact</h2>
          <FieldGroup>
            <TextField name="fullName" label="Full name" autoComplete="name" defaultValue={defaults.fullName} error={errors.fullName} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="email" label="Email" type="email" autoComplete="email" defaultValue={defaults.email} error={errors.email} />
              <TextField name="phone" label="Phone" type="tel" autoComplete="tel" defaultValue={defaults.phone} error={errors.phone} hint="For the courier, with country code." />
            </div>
          </FieldGroup>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl font-semibold">Delivery address</h2>
          <FieldGroup>
            <Field data-invalid={errors.country ? true : undefined}>
              <FieldLabel htmlFor="country">Country</FieldLabel>
              <CountrySelect id="country" name="country" autoComplete="country" aria-describedby="country-hint" aria-invalid={errors.country ? true : undefined} />
              <FieldDescription id="country-hint">Sets the currency, the delivery cost and the plug you get.</FieldDescription>
              {errors.country && <FieldError>{errors.country}</FieldError>}
            </Field>
            <TextField name="address" label="Street address" autoComplete="street-address" error={errors.address} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="city" label="City" autoComplete="address-level2" error={errors.city} />
              {country.needs_postal_code && (
                <TextField name="postalCode" label="Postal code" autoComplete="postal-code" error={errors.postalCode} />
              )}
              {country.needs_region && (
                <TextField name="region" label="State, province or region" autoComplete="address-level1" error={errors.region} />
              )}
            </div>
            <TextField name="note" multiline label="Note for the courier (optional)" maxLength={500} error={errors.note} placeholder="Leave it with the neighbour at 12B" />
          </FieldGroup>
        </section>
      </div>

      <aside className="rounded-2xl border bg-card p-5 sm:p-6 lg:sticky lg:top-24 lg:self-start">
        <h2 className="text-xl font-semibold">Your order</h2>
        {status === "error" ? (
          <div className="space-y-3 py-6">
            <p className="text-muted-foreground">Prices could not be loaded.</p>
            <Button type="button" variant="outline" onClick={reload}>Try again</Button>
          </div>
        ) : (
          <CartLines />
        )}
        <dl className="space-y-2 border-t pt-4 [&_dd]:tabular-nums">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{money(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery, {zone.eta_days}</dt>
            <dd>{shipping === 0 ? "Free" : money(shipping)}</dd>
          </div>
          <div className="flex justify-between border-t pt-3 text-lg font-semibold">
            <dt>Total</dt>
            <dd>{money(total)}</dd>
          </div>
        </dl>
        {alert && <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">{alert}</p>}
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={isPending || hasProblem || total === null}>
          {isPending ? "Placing order…" : hasProblem ? "Fix the items above" : "Place order"}
        </Button>
        {store.isDemo && <div className="mt-4"><DemoNote /></div>}
      </aside>
    </form>
  );
}
