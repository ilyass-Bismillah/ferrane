"use client";

import Link from "next/link";
import { PromoField } from "@/components/cart/promo-field";
import { useMarket } from "@/components/market/market-provider";
import { Totals } from "@/components/order/totals";
import { ProductImage } from "@/components/product-image";
import { formatMoney } from "@/lib/money";
import { METHOD_LABEL } from "@/lib/order-status";
import { totalsFor } from "@/lib/pricing";
import { useCart } from "@/components/cart/use-cart";
import { useCheckoutDraft } from "@/stores/checkout-draft";

export function CheckoutSummary() {
  const { lines, subtotal, promo } = useCart();
  const { method } = useCheckoutDraft();
  const { country } = useMarket();
  return (
    <section aria-label="Your order" className="space-y-6 rounded-2xl bg-muted p-6 max-lg:order-1 lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Your order</h2>
        <Link href="/cart" className="text-sm underline underline-offset-4">Edit cart</Link>
      </div>
      <ul className="space-y-4">
        {lines.map(({ variantId, quantity, found }) => found && (
          <li key={variantId} className="flex items-center gap-4">
            <div className="relative size-14 shrink-0 overflow-hidden rounded-lg"><ProductImage photo={found.variant.photos[0]} sizes="56px" alt="" /></div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{found.product.name}</p>
              <p className="text-sm text-muted-foreground">
                {quantity} × {found.variant.name}{found.product.has_plug && `, type ${country.plug} plug`}
              </p>
            </div>
            <p>{formatMoney(found.variant.prices[country.currency] * quantity, country.currency)}</p>
          </li>
        ))}
      </ul>
      <PromoField />
      <Totals
        totals={totalsFor(country, subtotal, { method, promo })}
        currency={country.currency} promo={promo} delivery={`${METHOD_LABEL[method]} delivery`}
      />
    </section>
  );
}
