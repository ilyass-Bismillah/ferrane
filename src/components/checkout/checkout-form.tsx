"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { placeOrder } from "@/actions/checkout";
import { CartLines } from "@/components/cart/cart-lines";
import { useCart } from "@/components/cart/cart-provider";
import { cart } from "@/components/cart/cart-store";
import { EmptyState } from "@/components/empty-state";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Tables } from "@/lib/database.types";
import { formatMoney } from "@/lib/format";
import { shippingFor } from "@/lib/shipping";
import { checkoutSchema, fieldErrors } from "@/lib/validation";

type Props = {
  zones: Tables<"shipping_zones">[];
  defaults: { fullName: string; email: string; phone: string };
};

export function CheckoutForm({ zones, defaults }: Props) {
  const router = useRouter();
  const { lines, count, status, subtotalCents, hasProblem, reload } = useCart();
  const [zoneId, setZoneId] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState({ text: "", aboutCart: false });
  const [placed, setPlaced] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  // One key per checkout: a retry after a dropped connection cannot order twice.
  const idempotencyKey = useRef<string>(undefined);

  const zone = zones.find((candidate) => candidate.id === zoneId);
  const shipping = zone && subtotalCents !== null ? shippingFor(zone, subtotalCents) : null;

  function showErrors(next: Record<string, string>) {
    setErrors(next);
    const first = Object.keys(next)[0];
    form.current
      ?.querySelector<HTMLElement>(`:is(input, textarea)[name="${first}"], [data-field="${first}"] button`)
      ?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isPending || placed) return;
    setMessage({ text: "", aboutCart: false });
    const fields = { ...Object.fromEntries(new FormData(event.currentTarget)), zoneId };
    const parsed = checkoutSchema.safeParse(fields);
    if (!parsed.success) return showErrors(fieldErrors(parsed.error));
    setErrors({});

    startTransition(async () => {
      try {
        idempotencyKey.current ??= crypto.randomUUID();
        const result = await placeOrder({
          ...parsed.data,
          idempotencyKey: idempotencyKey.current,
          items: lines.map(({ variantId, quantity }) => ({ variantId, quantity })),
        });
        if (result.ok) {
          setPlaced(true);
          cart.clear();
          router.push(`/order/${result.token}`);
          return;
        }
        setMessage({ text: result.message, aboutCart: Boolean(result.cartChanged) });
        if (result.errors) showErrors(result.errors);
        if (result.cartChanged) reload();
      } catch {
        setMessage({
          text: "The connection dropped. Press the button again. The order will not be sent twice.",
          aboutCart: false,
        });
      }
    });
  }

  // A stock warning goes away as soon as the cart is corrected.
  const alert = message.aboutCart && status === "ready" && !hasProblem ? "" : message.text;

  if (placed) {
    return <p role="status" className="py-14 text-lg">Order placed. Opening your confirmation…</p>;
  }
  if (count === 0) {
    return (
      <EmptyState title="Your cart is empty" action={<Button size="lg" asChild><Link href="/shop">Browse tiles</Link></Button>}>
        Add a tile first, then come back here.
      </EmptyState>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
      <div className="space-y-12">
        <section className="space-y-6">
          <h2 className="text-xl font-semibold">Who is it for?</h2>
          <FieldGroup>
            <TextField name="fullName" label="Full name" autoComplete="name" defaultValue={defaults.fullName} error={errors.fullName} />
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="phone" label="Phone" type="tel" autoComplete="tel" defaultValue={defaults.phone} error={errors.phone} hint="We call to confirm before sending." />
              <TextField name="email" label="Email" type="email" autoComplete="email" defaultValue={defaults.email} error={errors.email} />
            </div>
          </FieldGroup>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl font-semibold">Where is it going?</h2>
          <div className="space-y-3" data-field="zoneId">
            <RadioGroup value={zoneId} onValueChange={setZoneId} aria-label="Delivery zone" className="gap-0 border bg-card">
              {zones.map((option) => {
                const fee = shippingFor(option, subtotalCents ?? 0);
                return (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-start gap-3 border-b p-4 transition-colors last:border-b-0 hover:bg-muted/60 has-data-[state=checked]:bg-muted"
                  >
                    <RadioGroupItem value={option.id} className="mt-1" />
                    <span className="flex-1">
                      <span className="font-medium">{option.name}</span>
                      <span className="block text-sm text-muted-foreground">{option.cities}. {option.eta_days}.</span>
                    </span>
                    <span className="tabular-nums">{fee === 0 ? "Free" : formatMoney(fee)}</span>
                  </label>
                );
              })}
            </RadioGroup>
            {errors.zoneId && !zoneId && <FieldError>{errors.zoneId}</FieldError>}
          </div>
          <FieldGroup>
            <TextField name="address" label="Street address" autoComplete="street-address" error={errors.address} />
            <TextField name="city" label="City" autoComplete="address-level2" error={errors.city} />
            <TextField name="note" multiline label="Note for the driver (optional)" maxLength={500} error={errors.note} placeholder="Narrow street, call from the gate" />
          </FieldGroup>
        </section>
      </div>

      <aside className="border bg-card p-5 sm:p-6 lg:sticky lg:top-24 lg:self-start">
        <h2 className="text-xl font-semibold">Your order</h2>
        {status === "error" ? (
          <div className="space-y-3 py-6">
            <p className="text-muted-foreground">Prices could not be loaded.</p>
            <Button type="button" variant="outline" onClick={reload}>Try again</Button>
          </div>
        ) : (
          <CartLines />
        )}
        <dl className="space-y-2 border-t pt-4 tabular-nums">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{subtotalCents === null ? "…" : formatMoney(subtotalCents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd className={shipping === null ? "text-muted-foreground" : undefined}>
              {shipping === null ? "Choose a zone" : shipping === 0 ? "Free" : formatMoney(shipping)}
            </dd>
          </div>
          <div className="flex justify-between border-t pt-3 text-lg font-semibold">
            <dt>Cash on delivery</dt>
            <dd>{subtotalCents === null ? "…" : formatMoney(subtotalCents + (shipping ?? 0))}</dd>
          </div>
        </dl>
        {alert && <p role="alert" className="mt-4 border-l-2 border-destructive pl-3 text-sm text-destructive">{alert}</p>}
        <Button type="submit" size="lg" className="mt-5 w-full" disabled={isPending || hasProblem || subtotalCents === null}>
          {isPending ? "Placing order…" : hasProblem ? "Fix the items above" : "Place order"}
        </Button>
      </aside>
    </form>
  );
}
