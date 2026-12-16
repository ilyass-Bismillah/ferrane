"use client";

import { ArrowRightIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useId, useState } from "react";
import { FinishPicker } from "@/components/finish-picker";
import { Price } from "@/components/market/price";
import { ProductImage } from "@/components/product-image";
import type { CatalogProduct } from "@/data/catalog";
import { cn } from "@/lib/utils";

/** The photos bring the colour: choosing a product changes the whole right half. */
export function Hero({ products, title }: { products: CatalogProduct[]; title: string }) {
  const group = useId();
  const [productId, setProductId] = useState(products[0].id);
  const product = products.find((candidate) => candidate.id === productId) ?? products[0];
  const [sku, setSku] = useState(product.variants[0].sku);
  const variant = product.variants.find((candidate) => candidate.sku === sku) ?? product.variants[0];

  return (
    <section className="border-b">
      <div className="grid md:min-h-[min(80svh,44rem)] md:grid-cols-2">
        <div className="flex flex-col justify-center gap-8 px-5 py-8 md:gap-10 md:py-12 md:pr-10 md:pl-[max(2.5rem,100%-39.5rem)]">
          <h1 className="display text-[2.75rem] sm:text-6xl md:text-5xl xl:text-6xl">{title}</h1>
          <div className="max-md:hidden">
            <Details product={product} variant={variant} onFinish={setSku} />
          </div>
        </div>

        <div className="relative aspect-4/3 overflow-hidden bg-muted md:aspect-auto">
          <AnimatePresence initial={false}>
            <motion.div
              key={variant.sku}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <ProductImage
                photo={variant.photos[0]}
                alt={`${product.name} in ${variant.name}`}
                sizes="(min-width: 768px) 50vw, 100vw"
                loading="eager"
                fetchPriority="high"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="px-5 pt-6 md:hidden">
          <Details product={product} variant={variant} onFinish={setSku} />
        </div>
      </div>

      <div className="shell py-5">
        <fieldset>
          <legend className="sr-only">Product on show</legend>
          <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
            {products.map((item) => (
              <label
                key={item.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-lg border-2 border-transparent p-1.5 transition-colors max-sm:flex-col max-sm:items-stretch max-sm:gap-1 hover:border-foreground/25",
                  "has-checked:border-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring",
                )}
              >
                <input
                  type="radio"
                  name={group}
                  className="sr-only"
                  checked={item.id === product.id}
                  onChange={() => {
                    setProductId(item.id);
                    setSku(item.variants[0].sku);
                  }}
                />
                <span className="relative aspect-4/3 shrink-0 overflow-hidden rounded-md sm:w-18">
                  <ProductImage photo={item.variants[0].photos[0]} sizes="120px" alt="" loading="eager" />
                </span>
                <span className="truncate text-sm font-medium">{item.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </section>
  );
}

type DetailsProps = {
  product: CatalogProduct;
  variant: CatalogProduct["variants"][number];
  onFinish: (sku: string) => void;
};

function Details({ product, variant, onFinish }: DetailsProps) {
  return (
    <div className="space-y-6">
      <div aria-live="polite">
        <p className="text-xl font-semibold">{product.name}, <Price prices={variant.prices} /></p>
        <p>{product.summary}, in {variant.name}</p>
      </div>
      <FinishPicker variants={product.variants} value={variant.sku} onChange={onFinish} />
      <div className="flex flex-wrap gap-3">
        <Link
          href={`/shop/${product.slug}?finish=${variant.sku}`}
          className="inline-flex h-12 items-center gap-2 rounded-lg bg-primary px-6 font-medium text-primary-foreground transition-opacity hover:opacity-85"
        >
          See {product.name} <ArrowRightIcon className="size-4" />
        </Link>
        <Link href="/shop" className="inline-flex h-12 items-center rounded-lg border-2 border-foreground px-6 font-medium transition-opacity hover:opacity-70">
          All products
        </Link>
      </div>
    </div>
  );
}
