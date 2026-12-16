"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { addToCart } from "@/components/cart/add";
import { Price } from "@/components/market/price";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { WishButton } from "@/components/wish-button";
import { lowestPrices } from "@/lib/money";
import { firstAvailable } from "@/lib/products";
import type { Product } from "@/lib/types";

export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  const lead = firstAvailable(product);
  const prices = product.variants.map((variant) => variant.prices);
  const from = lowestPrices(prices);
  const varies = prices.some((price) => price.USD > from.USD);
  const isSoldOut = lead.stock === 0;

  return (
    <article className="group relative">
      <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted">
        <ProductImage
          photo={lead.photos[0]}
          alt=""
          sizes="(min-width: 1280px) 420px, (min-width: 640px) 50vw, 100vw"
          loading={eager ? "eager" : "lazy"}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        {isSoldOut && <span className="absolute top-3 left-3 rounded-md bg-background px-2.5 py-1 text-sm font-medium">Sold out</span>}
      </div>
      <div className="flex items-start justify-between gap-3 pt-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold">
            <Link href={`/shop/${product.slug}?finish=${lead.sku}`} className="after:absolute after:inset-0 after:rounded-xl">
              {product.name}
            </Link>
          </h3>
          <p className="text-muted-foreground">{product.summary}</p>
        </div>
        <p className="shrink-0 pt-0.5 font-medium">
          {varies && <span className="font-normal text-muted-foreground">from </span>}
          <Price prices={from} />
        </p>
      </div>
      {product.variants.length > 1 && (
        <ul className="mt-3 flex gap-1.5" aria-label="Finishes">
          {product.variants.map((variant) => (
            <li key={variant.id} title={variant.name} className="size-4 rounded-full border border-foreground/15" style={{ backgroundColor: variant.swatch }}>
              <span className="sr-only">{variant.name}</span>
            </li>
          ))}
        </ul>
      )}
      {/* After the link, so they sit on top of its click area. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex aspect-4/3 flex-col items-end justify-between p-3 *:pointer-events-auto">
        <WishButton slug={product.slug} name={product.name} />
        {!isSoldOut && (
          <Button
            aria-label={`Add ${product.name} to cart`}
            onClick={() => addToCart(product, lead)}
            className="px-3 transition-opacity pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100"
          >
            <PlusIcon /> Add
          </Button>
        )}
      </div>
    </article>
  );
}
