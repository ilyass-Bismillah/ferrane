"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "@/components/cart/cart-provider";
import { cart, useCartItems } from "@/components/cart/cart-store";
import { FinishPicker } from "@/components/finish-picker";
import { DeliveryNote } from "@/components/market/delivery";
import { useMarket } from "@/components/market/market-provider";
import { Price } from "@/components/market/price";
import { ProductImage } from "@/components/product-image";
import { QuantityInput } from "@/components/quantity-input";
import { Button } from "@/components/ui/button";
import CountUp from "@/components/vendor/count-up";
import { store } from "@/config/store";
import type { CatalogProduct, Variant } from "@/data/catalog";
import { CURRENCY_SYMBOL } from "@/lib/money";
import { MAX_QUANTITY } from "@/lib/validation";

const firstAvailable = (product: CatalogProduct) =>
  product.variants.find((variant) => variant.stock > 0) ?? product.variants[0];

/** Reads the chosen finish from `?finish=SKU`, so a colour can be linked to. */
export function ProductConfigurator({ product }: { product: CatalogProduct }) {
  const sku = useSearchParams().get("finish");
  const pathname = usePathname();
  const variant = product.variants.find((candidate) => candidate.sku === sku) ?? firstAvailable(product);
  return (
    <ConfiguratorView
      product={product}
      variant={variant}
      // Keeps the URL in step without a server round trip or a history entry.
      onVariant={(next) => window.history.replaceState(null, "", `${pathname}?finish=${next}`)}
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
  const { setOpen } = useCart();
  const inCart = useCartItems().find((item) => item.variantId === variant.id)?.quantity ?? 0;

  const available = Math.max(Math.min(variant.stock, MAX_QUANTITY) - inCart, 0);
  const quantity = Math.min(requested, Math.max(available, 1));

  function addToCart() {
    if (cart.add(variant.id, quantity)) {
      setRequested(1);
      setOpen(true);
    } else {
      toast.error("Your cart already holds 30 different products. Remove one to add this.");
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <Gallery key={variant.sku} photos={variant.photos} name={`${product.name} in ${variant.name}`} />

      <div className="space-y-8">
        <div className="space-y-4">
          <div>
            <h1 className="display text-5xl sm:text-6xl">{product.name}</h1>
            <p className="mt-2 text-lg">{product.summary}</p>
          </div>
          <p className="max-w-prose leading-relaxed text-muted-foreground">{product.description}</p>
        </div>

        <div className="space-y-4">
          <p aria-live="polite" className="flex items-baseline justify-between gap-4 text-lg">
            <span className="font-semibold">{variant.name}</span>
            <span className="font-semibold"><Price prices={variant.prices} /></span>
          </p>
          <FinishPicker variants={product.variants} value={variant.sku} onChange={onVariant} />
          <StockNote stock={variant.stock} available={available} />
        </div>

        {available > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <QuantityInput label="Quantity" value={quantity} max={available} onChange={setRequested} />
              <Total variant={variant} quantity={quantity} />
            </div>
            <Button size="lg" className="w-full" onClick={addToCart}>Add to cart</Button>
          </div>
        )}

        <DeliveryNote hasPlug={product.has_plug} />

        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold">Specs</h2>
            <Link href={`/compare?p=${product.slug}`} className="py-1 text-sm font-medium underline underline-offset-4 hover:decoration-2">
              Compare with another
            </Link>
          </div>
          <dl className="border-t text-sm">
            {[...product.specs, { label: "SKU", value: variant.sku }].map((spec) => (
              <div key={spec.label} className="flex justify-between gap-6 border-b py-3">
                <dt className="text-muted-foreground">{spec.label}</dt>
                <dd className="text-right">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}

function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <ProductImage
              photo={photos[index]}
              alt={photos.length > 1 ? `${name}, photo ${index + 1} of ${photos.length}` : name}
              sizes="(min-width: 1024px) 55vw, 100vw"
              loading="eager"
              fetchPriority="high"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      {photos.length > 1 && (
        <div className="flex gap-3">
          {photos.map((photo, at) => (
            <button
              key={photo}
              type="button"
              aria-label={`Show photo ${at + 1}`}
              aria-pressed={at === index}
              onClick={() => setIndex(at)}
              className="relative aspect-4/3 w-24 cursor-pointer overflow-hidden rounded-lg outline-2 outline-offset-2 outline-transparent transition-[outline-color] hover:outline-foreground/30 focus-visible:ring-3 focus-visible:ring-ring aria-pressed:outline-foreground"
            >
              <ProductImage photo={photo} alt="" sizes="96px" />
            </button>
          ))}
        </div>
      )}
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
  if (stock === 0) return <p className="text-sm text-destructive">Sold out in this finish.</p>;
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
