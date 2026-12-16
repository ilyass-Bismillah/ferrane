"use client";

import { CheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { addToCart } from "@/components/cart/add";
import { FinishPicker } from "@/components/finish-picker";
import { DeliveryNote } from "@/components/market/delivery";
import { useMarket } from "@/components/market/market-provider";
import { Price } from "@/components/market/price";
import { QuantityInput } from "@/components/quantity-input";
import { Stars } from "@/components/stars";
import { Button } from "@/components/ui/button";
import CountUp from "@/components/vendor/count-up";
import { WishButton } from "@/components/wish-button";
import { store } from "@/config/store";
import { count } from "@/lib/format";
import { CURRENCY_SYMBOL } from "@/lib/money";
import type { Product, Variant } from "@/lib/types";
import { MAX_QUANTITY } from "@/lib/validation";
import { useCart } from "@/components/cart/use-cart";
import { useReviews } from "@/stores/lists";

type Props = { product: Product; variant: Variant; onVariant: (sku: string) => void };

export function BuyBox({ product, variant, onVariant }: Props) {
  const router = useRouter();
  const [requested, setRequested] = useState(1);
  const { reviews, average } = useReviews(product.slug);
  const inCart = useCart().lines.find((line) => line.variantId === variant.id)?.quantity ?? 0;

  const available = Math.max(Math.min(variant.stock, MAX_QUANTITY) - inCart, 0);
  const quantity = Math.min(requested, Math.max(available, 1));

  function add(open: boolean) {
    const added = addToCart(product, variant, quantity, { open });
    if (added) setRequested(1);
    return added;
  }

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="display text-5xl sm:text-6xl">{product.name}</h1>
            <p className="mt-2 text-lg">{product.summary}</p>
          </div>
          <WishButton slug={product.slug} name={product.name} className="border" />
        </div>
        {reviews.length > 0 && (
          <a href="#reviews" className="inline-flex items-center gap-2 text-sm underline-offset-4 hover:underline">
            <Stars rating={average} /> {average.toFixed(1)} from {count(reviews.length, reviews.every(({ is_sample }) => is_sample) ? "sample review" : "review")}
          </a>
        )}
        <p className="max-w-prose leading-relaxed text-muted-foreground">{product.description}</p>
        {product.highlights.length > 0 && (
          <ul className="space-y-2">
            {product.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-2.5">
                <CheckIcon aria-hidden className="mt-0.5 size-5 shrink-0 text-signal" /> {highlight}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-4 border-t pt-6">
        <p aria-live="polite" className="flex items-baseline justify-between gap-4">
          <span className="text-lg font-semibold">{variant.name}</span>
          <span className="display text-3xl"><Price prices={variant.prices} /></span>
        </p>
        <FinishPicker variants={product.variants} value={variant.sku} onChange={onVariant} />
        <StockNote stock={variant.stock} available={available} />
      </div>

      {available > 0 ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <QuantityInput label="Quantity" value={quantity} max={available} onChange={setRequested} />
            <Total variant={variant} quantity={quantity} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="lg" onClick={() => add(true)}>Add to cart</Button>
            <Button size="lg" variant="outline" onClick={() => add(false) && router.push("/checkout")}>Buy now</Button>
          </div>
        </div>
      ) : inCart > 0 && (
        <Button size="lg" className="w-full" asChild><Link href="/cart">Go to cart</Link></Button>
      )}

      <DeliveryNote hasPlug={product.has_plug} />
      <p className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <Link href={`/compare?p=${product.slug}`} className="underline underline-offset-4 hover:decoration-2">Compare with another</Link>
        <Link href="/returns" className="underline underline-offset-4 hover:decoration-2">{store.returnDays} days to return</Link>
      </p>
    </div>
  );
}

function Total({ variant, quantity }: { variant: Variant; quantity: number }) {
  const { currency } = useMarket().country;
  const total = (variant.prices[currency] * quantity) / 100;
  const [initial] = useState(total);
  // One unit costs the price above, so the sum only earns its place from two.
  if (quantity === 1) return null;
  return (
    <p>
      <span className="text-muted-foreground">Total </span>
      <CountUp
        to={total}
        from={initial}
        duration={0.35}
        decimals={Number.isInteger(total) ? 0 : 2}
        separator=","
        prefix={CURRENCY_SYMBOL[currency]}
        trigger="load"
        className="display text-2xl"
      />
    </p>
  );
}

function StockNote({ stock, available }: { stock: number; available: number }) {
  if (stock === 0) return <p className="text-sm text-destructive">Sold out. Save it to your wishlist to find it again.</p>;
  if (available === 0) {
    return <p className="text-sm text-muted-foreground">Your cart already holds the most we can sell you of this one.</p>;
  }
  if (stock <= store.lowStock) {
    return (
      <p className="flex items-center gap-2 text-sm">
        <span aria-hidden className="size-2 rounded-full bg-signal" /> Only {stock} left
      </p>
    );
  }
  return <p className="text-sm text-muted-foreground">In stock</p>;
}
