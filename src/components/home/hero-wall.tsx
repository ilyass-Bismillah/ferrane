"use client";

import { ArrowRightIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { SwatchPicker } from "@/components/swatch-picker";
import { TileImage } from "@/components/tile-image";
import { Button } from "@/components/ui/button";
import type { CatalogProduct } from "@/data/catalog";
import { formatMoney } from "@/lib/format";

/** The first screen is the product: a wall you can retile from the sample card. */
export function HeroWall({ products, title }: { products: CatalogProduct[]; title: string }) {
  const [productId, setProductId] = useState(products[0].id);
  const product = products.find((candidate) => candidate.id === productId) ?? products[0];
  const [sku, setSku] = useState(product.variants[0].sku);
  const variant = product.variants.find((candidate) => candidate.sku === sku) ?? product.variants[0];

  return (
    <section className="relative isolate flex flex-col md:min-h-[min(84svh,48rem)] md:justify-end">
      <div className="relative -z-10 h-[38svh] overflow-hidden bg-muted md:absolute md:inset-0 md:h-auto">
        <AnimatePresence initial={false}>
          <motion.div
            key={variant.sku}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          >
            <TileImage
              pattern={product.pattern}
              palette={variant.palette}
              view="wall"
              alt={`A wall of ${product.name} in ${variant.name}`}
              loading="eager"
              fetchPriority="high"
              className="object-none min-[90rem]:object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="md:shell">
        <div className="space-y-6 bg-background px-5 pt-8 pb-10 md:max-w-[28.5rem] md:px-8 md:pb-8">
          <h1 className="display text-[2.5rem] sm:text-5xl">{title}</h1>

          <SwatchPicker
            legend="Cut"
            size="fill"
            value={product.id}
            onChange={(id) => {
              const next = products.find((candidate) => candidate.id === id);
              if (!next) return;
              setProductId(id);
              setSku(next.variants[0].sku);
            }}
            options={products.map((item) => ({
              value: item.id,
              label: item.name,
              pattern: item.pattern,
              palette: item.variants[0].palette,
            }))}
          />

          <div className="space-y-4 border-t pt-5">
            <div aria-live="polite">
              <p className="text-lg font-semibold">{product.name}</p>
              <p className="text-muted-foreground">
                {variant.name}, {formatMoney(variant.price_cents)} a box
              </p>
            </div>
            <SwatchPicker
              legend="Glaze"
              value={variant.sku}
              onChange={setSku}
              options={product.variants.map((item) => ({
                value: item.sku,
                label: item.name,
                pattern: product.pattern,
                palette: item.palette,
                soldOut: item.stock === 0,
              }))}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button size="lg" asChild>
              <Link href={`/shop/${product.slug}?glaze=${variant.sku}`}>
                Order this tile <ArrowRightIcon />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/shop">See all</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
