import { z } from "zod";
import { MAX_QUANTITY } from "@/lib/validation";
import { createStore } from "@/stores/local-store";

/** Only ids and quantities are saved. Names, prices and stock always come from the catalogue. */
export type CartItem = { variantId: string; quantity: number };
type Cart = { items: CartItem[]; promo: string | null };

const MAX_LINES = 30;
const EMPTY: Cart = { items: [], promo: null };

const saved = createStore<Cart>(
  "halfwave.cart.v2",
  z.object({
    items: z.array(z.object({ variantId: z.string(), quantity: z.int().min(1).max(MAX_QUANTITY) })),
    promo: z.string().nullable(),
  }),
  EMPTY,
);

const setItems = (change: (items: CartItem[]) => CartItem[]) =>
  saved.set((current) => ({ ...current, items: change(current.items) }));
const clamp = (quantity: number) => Math.min(Math.max(Math.trunc(quantity), 1), MAX_QUANTITY);

export const cart = {
  get: saved.get,
  /** Returns false when the cart already holds the maximum number of lines. */
  add(variantId: string, quantity: number): boolean {
    const { items } = saved.get();
    const existing = items.some((item) => item.variantId === variantId);
    if (!existing && items.length >= MAX_LINES) return false;
    setItems((current) =>
      existing
        ? current.map((item) => (item.variantId === variantId ? { ...item, quantity: clamp(item.quantity + quantity) } : item))
        : [...current, { variantId, quantity: clamp(quantity) }],
    );
    return true;
  },
  setQuantity: (variantId: string, quantity: number) =>
    setItems((items) => items.map((item) => (item.variantId === variantId ? { ...item, quantity: clamp(quantity) } : item))),
  remove: (variantId: string) => setItems((items) => items.filter((item) => item.variantId !== variantId)),
  setPromo: (promo: string | null) => saved.set((current) => ({ ...current, promo })),
  clear: () => saved.set(() => EMPTY),
};

/** For components. `useCart` adds names, prices and stock to this. */
export const useSavedCart = saved.useValue;
