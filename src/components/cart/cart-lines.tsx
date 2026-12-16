"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCart, type CartLine } from "@/components/cart/cart-provider";
import { cart } from "@/components/cart/cart-store";
import { QuantityInput } from "@/components/quantity-input";
import { TileImage } from "@/components/tile-image";
import { Skeleton } from "@/components/ui/skeleton";
import { boxes, formatArea, formatMoney } from "@/lib/format";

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
                <p className="text-destructive">This tile is no longer sold.</p>
                <RemoveButton line={line} name="discontinued tile" />
              </div>
            )}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function Line({ line, product, onNavigate }: { line: CartLine; product: NonNullable<CartLine["product"]>; onNavigate?: () => void }) {
  const name = `${product.product.name}, ${product.name}`;
  return (
    <div className="flex gap-4 py-4">
      <Link href={`/shop/${product.product.slug}?glaze=${product.sku}`} onClick={onNavigate} className="size-20 shrink-0" tabIndex={-1} aria-hidden>
        <TileImage pattern={product.product.pattern} palette={product.palette} view="thumb" alt="" />
      </Link>
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/shop/${product.product.slug}?glaze=${product.sku}`} onClick={onNavigate} className="font-medium underline-offset-4 hover:underline">
              {product.product.name}
            </Link>
            <p className="text-sm text-muted-foreground">
              {product.name} · covers {formatArea(product.product.box_m2 * line.quantity)}
            </p>
          </div>
          <p className="shrink-0 font-medium tabular-nums">{formatMoney(product.price_cents * line.quantity)}</p>
        </div>
        <div className="flex items-center justify-between">
          <QuantityInput
            size="sm"
            label={`Boxes of ${name}`}
            value={line.quantity}
            max={Math.max(product.stock, 1)}
            onChange={(quantity) => cart.setQuantity(line.variantId, quantity)}
          />
          <RemoveButton line={line} name={name} />
        </div>
        {product.stock === 0 ? (
          <p className="text-sm text-destructive">Sold out. Remove it to check out.</p>
        ) : product.stock < line.quantity ? (
          <p className="text-sm text-destructive">
            Only {boxes(product.stock)} left.{" "}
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
