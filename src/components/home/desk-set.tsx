"use client";

import Link from "next/link";
import { addToCart } from "@/components/cart/add";
import { Price } from "@/components/market/price";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { DESK_SET } from "@/data/help";
import { addPrices } from "@/lib/money";
import { firstAvailable, pickProducts } from "@/lib/products";
import { useCatalog } from "@/stores/catalog";
import { cartPanel } from "@/stores/panels";

/** Four products that work together, added to the cart in one go. */
export function DeskSet() {
  const items = pickProducts(useCatalog(), DESK_SET)
    .map((product) => ({ product, variant: firstAvailable(product) }))
    .filter(({ variant }) => variant.stock > 0);
  if (items.length < 2) return null;
  const [lead, ...rest] = items;

  function addAll() {
    const added = items.filter(({ product, variant }) => addToCart(product, variant, 1, { open: false }));
    if (added.length > 0) cartPanel.set(true);
  }

  return (
    <section className="grid grid-cols-1 overflow-hidden rounded-2xl bg-primary text-primary-foreground lg:grid-cols-[1.25fr_1fr]">
      <div className="relative aspect-4/3 lg:aspect-auto lg:min-h-136">
        <ProductImage photo={lead.variant.photos[0]} alt="" sizes="(min-width: 1024px) 55vw, 100vw" />
      </div>
      <div className="flex flex-col justify-center gap-8 p-6 sm:p-10 lg:p-12">
        <div className="space-y-3">
          <h2 className="display text-4xl">A desk on one cable</h2>
          <p className="text-primary-foreground/75">
            The screen powers the laptop, the hub takes care of the rest, and the keyboard and mouse have no cable at all.
          </p>
        </div>
        <ul className="divide-y divide-primary-foreground/15 border-y border-primary-foreground/15">
          {[lead, ...rest].map(({ product, variant }) => (
            <li key={product.id}>
              <Link href={`/shop/${product.slug}`} className="group flex items-center gap-4 py-3">
                <span className="relative aspect-4/3 w-16 shrink-0 overflow-hidden rounded-md">
                  <ProductImage photo={variant.photos[0]} alt="" sizes="64px" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium underline-offset-4 group-hover:underline">{product.name}</span>
                  <span className="block truncate text-sm text-primary-foreground/70">{product.summary}</span>
                </span>
                <Price prices={variant.prices} />
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="display text-3xl"><Price prices={addPrices(items.map(({ variant }) => variant.prices))} /></p>
          <Button variant="secondary" size="lg" onClick={addAll}>Add all {items.length} to cart</Button>
        </div>
      </div>
    </section>
  );
}
