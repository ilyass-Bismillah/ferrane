"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCart, type CartLine } from "@/components/cart/cart-provider";
import { cart } from "@/components/cart/cart-store";
import { QuantityInput } from "@/components/quantity-input";
import { useMarket } from "@/components/market/market-provider";
import { ProductImage } from "@/components/product-image";
import { Skeleton } from "@/components/ui/skeleton";
import { MAX_QUANTITY } from "@/lib/validation";
import { formatMoney } from "@/lib/money";

/** Editable lines, shared by the drawer and the checkout summary. */
export function CartLines({ onNavigate }: { onNavigate?: () => void }) {
  const { lines, status } = useCart();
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
            {line.product ? (
              <Line line={line} product={line.product} onNavigate={onNavigate} />
            ) : status === "loading" ? (
              <div className="flex gap-4 py-4" aria-hidden>
                <Skeleton className="size-20" />
                <div className="flex-1 space-y-2 pt-1">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              </div>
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

function Line({ line, product, onNavigate }: { line: CartLine; product: NonNullable<CartLine["product"]>; onNavigate?: () => void }) {
  const { country } = useMarket();
  const name = `${product.product.name}, ${product.name}`;
  return (
    <div className="flex gap-4 py-4">
      <Link href={`/shop/${product.product.slug}?finish=${product.sku}`} onClick={onNavigate} className="relative size-20 shrink-0 overflow-hidden rounded-lg" tabIndex={-1} aria-hidden>
        <ProductImage photo={product.photos[0]} sizes="80px" alt="" />
      </Link>
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/shop/${product.product.slug}?finish=${product.sku}`} onClick={onNavigate} className="font-medium underline-offset-4 hover:underline">
              {product.product.name}
            </Link>
            <p className="text-sm text-muted-foreground">
              {product.name}{product.product.has_plug && `, type ${country.plug} plug`}
            </p>
          </div>
          <p className="shrink-0 font-medium tabular-nums">{formatMoney(product.prices[country.currency] * line.quantity, country.currency)}</p>
        </div>
        <div className="flex items-center justify-between">
          <QuantityInput
            size="sm"
            label={`Quantity of ${name}`}
            value={line.quantity}
            max={Math.min(Math.max(product.stock, 1), MAX_QUANTITY)}
            onChange={(quantity) => cart.setQuantity(line.variantId, quantity)}
          />
          <RemoveButton line={line} name={name} />
        </div>
        {product.stock === 0 ? (
          <p className="text-sm text-destructive">Sold out. Remove it to check out.</p>
        ) : product.stock < line.quantity ? (
          <p className="text-sm text-destructive">
            Only {product.stock} left.{" "}
            <button type="button" className="underline underline-offset-4" onClick={() => cart.setQuantity(line.variantId, product.stock)}>
              Take {product.stock === 1 ? "it" : `all ${product.stock}`}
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
