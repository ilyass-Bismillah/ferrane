"use client";

import { MotionConfig } from "motion/react";
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useCartItems } from "@/components/cart/cart-store";
import { useMarket } from "@/components/market/market-provider";
import type { CartProduct } from "@/data/cart";

export type CartLine = { variantId: string; quantity: number; product: CartProduct | null };

type CartContextValue = {
  lines: CartLine[];
  /** Units in the cart. Known immediately, before prices have loaded. */
  count: number;
  status: "loading" | "ready" | "error";
  /** In the visitor's currency. Null until every line has a price. */
  subtotalCents: number | null;
  /** A line is sold out, discontinued or above what is in stock. */
  hasProblem: boolean;
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  reload: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

type Loaded = { request: string; products: Map<string, CartProduct> | null };

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useCartItems();
  const { currency } = useMarket().country;
  const [isOpen, setIsOpen] = useState(false);
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState<Loaded>({ request: "", products: new Map() });

  const ids = useMemo(() => items.map((item) => item.variantId).sort().join(","), [items]);
  // Changing a quantity keeps the same request, so steppers do not refetch.
  const request = ids ? `${version}:${ids}` : "";

  useEffect(() => {
    if (!request) return;
    const controller = new AbortController();
    fetch(`/api/cart?ids=${ids}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((products: CartProduct[]) =>
        setLoaded({ request, products: new Map(products.map((product) => [product.id, product])) }),
      )
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ request, products: null });
      });
    return () => controller.abort();
  }, [ids, request]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const setOpen = useCallback(
    (open: boolean) => {
      if (open) reload();
      setIsOpen(open);
    },
    [reload],
  );

  const value = useMemo<CartContextValue>(() => {
    const status = !request || loaded.request === request ? (request && !loaded.products ? "error" : "ready") : "loading";
    const lines = items.map((item) => ({ ...item, product: loaded.products?.get(item.variantId) ?? null }));
    return {
      lines,
      status,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotalCents: lines.every((line) => line.product)
        ? lines.reduce((sum, line) => sum + line.product!.prices[currency] * line.quantity, 0)
        : null,
      hasProblem: lines.some((line) =>
        line.product ? line.product.stock < line.quantity : status === "ready",
      ),
      isOpen,
      setOpen,
      reload,
    };
  }, [items, loaded, request, currency, isOpen, setOpen, reload]);

  return (
    <MotionConfig reducedMotion="user">
      <CartContext value={value}>{children}</CartContext>
    </MotionConfig>
  );
}

export function useCart(): CartContextValue {
  const value = use(CartContext);
  if (!value) throw new Error("useCart must be used inside CartProvider");
  return value;
}
