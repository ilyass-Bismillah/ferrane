"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { QuantityInput } from "@/components/quantity-input";
import { useMarket } from "@/components/market/market-provider";
import { ProductImage } from "@/components/product-image";
import { MAX_QUANTITY } from "@/lib/validation";
import { formatMoney } from "@/lib/money";
import { useCart, type CartLine } from "@/components/cart/use-cart";
import { cart } from "@/stores/cart";
import type { CatalogVariant } from "@/stores/catalog";

/** Editable lines, shared by the drawer and the cart page. */
export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { lines } = useCart();
  return (
    <ul>
      <AnimatePresence initial={false}>
        {lines.map((line) => (
          <motion.li
            key={line.variantId}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-b last:border-b-0"
          >
            {line.found ? (
              <Line line={line} found={line.found} onNavigate={onNavigate} />
            ) : (
              <div className="flex items-center justify-between gap-4 py-5 text-sm">
                <p className="text-destructive">This product is no longer sold.</p>
                <RemoveButton line={line} name="discontinued product" />
              </div>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

type LineProps = { line: CartLine; found: CatalogVariant; onNavigate?: () => void };

function Line({ line, found: { product, variant }, onNavigate }: LineProps) {
  const { country } = useMarket();
  const name = `${product.name}, ${variant.name}`;
  const href = `/shop/${product.slug}?finish=${variant.sku}`;
  return (
    <div className="flex gap-4 py-4">
      <Link href={href} onClick={onNavigate} className="relative size-20 shrink-0 overflow-hidden rounded-lg" tabIndex={-1} aria-hidden>
        <ProductImage photo={variant.photos[0]} sizes="80px" alt="" />
      </Link>
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link href={href} onClick={onNavigate} className="font-medium underline-offset-4 hover:underline">
              {product.name}
            </Link>
            <p className="text-sm text-muted-foreground">
              {variant.name}{product.has_plug && `, type ${country.plug} plug`}
            </p>
          </div>
          <p className="shrink-0 font-medium">{formatMoney(variant.prices[country.currency] * line.quantity, country.currency)}</p>
        </div>
        <div className="flex items-center justify-between">
          <QuantityInput
            size="sm"
            label={`Quantity of ${name}`}
            value={line.quantity}
            max={Math.min(Math.max(variant.stock, 1), MAX_QUANTITY)}
            onChange={(quantity) => cart.setQuantity(line.variantId, quantity)}
          />
          <RemoveButton line={line} name={name} />
        </div>
        {variant.stock === 0 ? (
          <p className="text-sm text-destructive">Sold out. Remove it to check out.</p>
        ) : variant.stock < line.quantity ? (
          <p className="text-sm text-destructive">
            Only {variant.stock} left.{" "}
            <button type="button" className="underline underline-offset-4" onClick={() => cart.setQuantity(line.variantId, variant.stock)}>
              Take {variant.stock === 1 ? "it" : `all ${variant.stock}`}
            </button>
          </p>
        ) : null}
      </div>
    </div>
  );
}

function RemoveButton({ line, name }: { line: CartLine; name: string }) {
  return (
    <button
      type="button"
      onClick={() => cart.remove(line.variantId)}
      aria-label={`Remove ${name}`}
      className="-m-2 p-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
    >
      Remove
    </button>
  );
}
