"use client";

import Link from "next/link";
import { CartLines } from "@/components/cart/cart-lines";
import { FreeDeliveryMeter } from "@/components/cart/free-delivery-meter";
import { PromoField } from "@/components/cart/promo-field";
import { EmptyState } from "@/components/empty-state";
import { CountrySelect } from "@/components/market/country-select";
import { useMarket } from "@/components/market/market-provider";
import { Totals } from "@/components/order/totals";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatWindow } from "@/lib/dates";
import { arrivalFor } from "@/lib/pricing";
import { pickProducts } from "@/lib/products";
import { useCart } from "@/components/cart/use-cart";
import { useCatalog } from "@/stores/catalog";
import { useWishlist } from "@/stores/lists";
import { useHydrated, useToday } from "@/stores/local-store";

export function CartPage() {
  const isReady = useHydrated();
  const today = useToday();
  const { lines, count, totals, promo, hasProblem } = useCart();
  const { country } = useMarket();
  const products = useCatalog();
  const inCart = new Set(lines.map(({ found }) => found?.product.slug));
  const wished = pickProducts(products, useWishlist()).filter(({ slug }) => !inCart.has(slug)).slice(0, 4);

  if (!isReady) return <Skeleton className="h-96" />;

  return (
    <div className="space-y-20">
      {count === 0 ? (
        <EmptyState title="Your cart is empty" action={<Button asChild size="lg"><Link href="/shop">Browse products</Link></Button>}>
          Anything you add stays here until you order or remove it, also after you close the page.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
          <div className="border-y"><CartLines /></div>
          <section aria-label="Summary" className="space-y-6 rounded-2xl bg-muted p-6 lg:sticky lg:top-24">
            <FreeDeliveryMeter />
            <div className="space-y-2">
              <label htmlFor="cart-country" className="text-sm font-medium">Deliver to</label>
              <CountrySelect id="cart-country" />
              {today && <p className="text-sm text-muted-foreground">Arrives {formatWindow(arrivalFor(country.zone, "standard", today))}</p>}
            </div>
            <PromoField />
            <Totals totals={totals} currency={country.currency} promo={promo} delivery="Standard delivery" />
            {hasProblem
              ? <Button size="lg" className="w-full" disabled>Fix the marked items first</Button>
              : <Button size="lg" className="w-full" asChild><Link href="/checkout">Check out</Link></Button>}
          </section>
        </div>
      )}
      {wished.length > 0 && (
        <section>
          <h2 className="display mb-8 text-3xl">From your wishlist</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {wished.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      )}
    </div>
  );
}
