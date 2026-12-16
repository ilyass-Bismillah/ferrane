"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { cart, useCartItems } from "@/components/cart/cart-store";
import { CoverageCalculator } from "@/components/product/coverage-calculator";
import { QuantityInput } from "@/components/quantity-input";
import { SwatchPicker } from "@/components/swatch-picker";
import { TileImage } from "@/components/tile-image";
import { Button } from "@/components/ui/button";
import CountUp from "@/components/vendor/count-up";
import { store } from "@/config/store";
import type { CatalogProduct, Variant } from "@/data/catalog";
import { boxes, formatArea, formatMoney } from "@/lib/format";
import type { Grout } from "@/lib/tiles/render";
import { cn } from "@/lib/utils";

const firstAvailable = (product: CatalogProduct) =>
  product.variants.find((variant) => variant.stock > 0) ?? product.variants[0];

/** Reads the chosen glaze from `?glaze=SKU`, so a colour can be linked to. */
export function ProductConfigurator({ product }: { product: CatalogProduct }) {
  const sku = useSearchParams().get("glaze");
  const pathname = usePathname();
  const variant = product.variants.find((candidate) => candidate.sku === sku) ?? firstAvailable(product);
  return (
    <ConfiguratorView
      product={product}
      variant={variant}
      // Keeps the URL in step without a server round trip or a history entry.
      onVariant={(next) => window.history.replaceState(null, "", `${pathname}?glaze=${next}`)}
    />
  );
}

/** Prerendered stand-in shown until the URL is known. */
export function ProductConfiguratorFallback({ product }: { product: CatalogProduct }) {
  return <ConfiguratorView product={product} variant={firstAvailable(product)} onVariant={() => {}} />;
}

type ViewProps = { product: CatalogProduct; variant: Variant; onVariant: (sku: string) => void };

function ConfiguratorView({ product, variant, onVariant }: ViewProps) {
  const [requested, setRequested] = useState(1);
  const [grout, setGrout] = useState<Grout>("light");
  const { setOpen } = useCart();
  const inCart = useCartItems().find((item) => item.variantId === variant.id)?.quantity ?? 0;

  const available = Math.max(variant.stock - inCart, 0);
  const quantity = Math.min(requested, Math.max(available, 1));
  const total = (variant.price_cents * quantity) / 100;
  const [initialTotal] = useState(total);
  const wasteful = product.pattern === "herringbone" || product.pattern === "star-cross";

  function addToCart() {
    if (cart.add(variant.id, quantity)) {
      setRequested(1);
      setOpen(true);
    } else {
      toast.error("Your cart already holds 30 different tiles. Remove one to add this.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
        <div className="relative aspect-square overflow-hidden bg-muted sm:aspect-5/4">
          <AnimatePresence initial={false}>
            <motion.div
              key={`${variant.sku}-${grout}`}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            >
              <TileImage
                pattern={product.pattern}
                palette={variant.palette}
                grout={grout}
                alt={`${product.name} in ${variant.name}, laid with ${grout} grout`}
                loading="eager"
                fetchPriority="high"
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <div role="group" aria-label="Preview grout" className="flex items-center gap-1 text-sm">
          <span className="mr-2 text-muted-foreground">Preview grout</span>
          {(["light", "dark"] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={grout === option}
              onClick={() => setGrout(option)}
              className={cn(
                "px-2 py-2 capitalize underline-offset-4",
                grout === option ? "font-semibold underline" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-8">
        <div className="space-y-4">
          <h1 className="display text-4xl sm:text-5xl">{product.name}</h1>
          <p className="max-w-prose leading-relaxed text-muted-foreground">{product.description}</p>
        </div>

        <div className="space-y-3">
          <p aria-live="polite" className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">{variant.name}</span>
            <span className="tabular-nums">
              {formatMoney(variant.price_cents)} <span className="text-muted-foreground">a box</span>
            </span>
          </p>
          <SwatchPicker
            legend="Glaze"
            size="lg"
            value={variant.sku}
            onChange={onVariant}
            options={product.variants.map((item) => ({
              value: item.sku,
              label: item.name,
              pattern: product.pattern,
              palette: item.palette,
              soldOut: item.stock === 0,
            }))}
          />
          <StockNote stock={variant.stock} inCart={inCart} />
        </div>

        {available > 0 && (
          <>
            <CoverageCalculator
              boxM2={product.box_m2}
              defaultAllowance={wasteful ? 15 : 10}
              maxBoxes={available}
              onBoxes={setRequested}
            />
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <QuantityInput label="Boxes" value={quantity} max={available} onChange={setRequested} />
                <p className="text-right">
                  <CountUp
                    to={total}
                    from={initialTotal}
                    duration={0.35}
                    decimals={Number.isInteger(total) ? 0 : 2}
                    separator=","
                    suffix={` ${store.currency}`}
                    trigger="load"
                    className="display text-2xl"
                  />
                  <span className="block text-sm text-muted-foreground">
                    {boxes(quantity)}, covers {formatArea(product.box_m2 * quantity)}
                  </span>
                </p>
              </div>
              <Button size="lg" className="w-full" onClick={addToCart}>Add to cart</Button>
            </div>
          </>
        )}

        <dl className="border-t text-sm">
          {[
            ["Piece", product.tile_size],
            ["Thickness", `${product.thickness_mm} mm`],
            ["In a box", `${product.pieces_per_box} pieces, ${formatArea(product.box_m2)}`],
            ["SKU", variant.sku],
          ].map(([term, detail]) => (
            <div key={term} className="flex justify-between gap-6 border-b py-3">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="text-right">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function StockNote({ stock, inCart }: { stock: number; inCart: number }) {
  if (stock === 0) return <p className="text-sm text-destructive">Sold out in this glaze.</p>;
  if (inCart >= stock) {
    return <p className="text-sm text-muted-foreground">Everything we have left is already in your cart.</p>;
  }
  if (stock <= store.lowStock) {
    return (
      <p className="flex items-center gap-2 text-sm">
        <span aria-hidden className="size-2 bg-saffron" /> Last {boxes(stock)}
      </p>
    );
  }
  return <p className="text-sm text-muted-foreground">{stock} boxes in stock</p>;
}
