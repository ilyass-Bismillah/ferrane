"use client";

import Link from "next/link";
import { DemoNote } from "@/components/demo-note";
import { useMarket } from "@/components/market/market-provider";
import { TextField } from "@/components/text-field";
import { Button } from "@/components/ui/button";
import { store } from "@/config/store";
import { formatMoney } from "@/lib/money";
import { totalsFor } from "@/lib/pricing";
import { useCart } from "@/components/cart/use-cart";
import { checkoutDraft, useCheckoutDraft } from "@/stores/checkout-draft";

type Props = { problem: string; isBlocked: boolean; onPlace: () => void };

export function ReviewStep({ problem, isBlocked, onPlace }: Props) {
  const { note, method } = useCheckoutDraft();
  const { subtotal, promo } = useCart();
  const { country } = useMarket();
  const { total } = totalsFor(country, subtotal, { method, promo });
  const message = problem || (isBlocked ? "Something in your cart is no longer available." : "");
  return (
    <div className="space-y-6">
      <TextField
        name="note" label="Note for the courier (optional)" multiline rows={3} maxLength={500} placeholder="Second door on the left"
        value={note} onChange={(event) => checkoutDraft.set({ note: event.target.value })}
      />
      {store.isDemo && <DemoNote />}
      {message && (
        <p role="alert" className="text-destructive">
          {message} <Link href="/cart" className="underline underline-offset-4">Open the cart</Link>
        </p>
      )}
      <div className="space-y-3">
        <Button size="lg" className="w-full" disabled={isBlocked} onClick={onPlace}>Place order, {formatMoney(total, country.currency)}</Button>
        <p className="text-sm text-muted-foreground">
          You can cancel until we pack it, and return it within {store.returnDays} days.
        </p>
      </div>
    </div>
  );
}
