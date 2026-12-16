import { useSyncExternalStore } from "react";
import { MAX_QUANTITY } from "@/lib/validation";

/**
 * The cart keeps only ids and quantities. Names, prices and stock are fetched
 * when the cart is shown, so a cart left open for a week is never out of date.
 */
export type CartItem = { variantId: string; quantity: number };

const KEY = "halfwave.cart.v1";
const MAX_LINES = 30;
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();
let items: CartItem[] | null = null;

function load(): CartItem[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(stored)) return EMPTY;
    return stored.filter(
      (item): item is CartItem =>
        typeof item?.variantId === "string" &&
        Number.isInteger(item.quantity) && item.quantity > 0 && item.quantity <= MAX_QUANTITY,
    );
  } catch {
    return EMPTY;
  }
}

function save(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage can be full or blocked. The cart still works until the tab closes.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    items = load();
    notify();
  };
  listeners.add(notify);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener("storage", onStorage);
  };
}

const snapshot = () => (items ??= load());

export const useCartItems = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

export const cart = {
  /** Returns false when the cart already holds the maximum number of lines. */
  add(variantId: string, quantity: number): boolean {
    const current = snapshot();
    const existing = current.find((item) => item.variantId === variantId);
    if (existing) {
      cart.setQuantity(variantId, existing.quantity + quantity);
      return true;
    }
    if (current.length >= MAX_LINES) return false;
    save([...current, { variantId, quantity: Math.min(quantity, MAX_QUANTITY) }]);
    return true;
  },
  setQuantity(variantId: string, quantity: number) {
    const safe = Math.min(Math.max(Math.trunc(quantity), 1), MAX_QUANTITY);
    save(snapshot().map((item) => (item.variantId === variantId ? { ...item, quantity: safe } : item)));
  },
  remove(variantId: string) {
    save(snapshot().filter((item) => item.variantId !== variantId));
  },
  clear() {
    save(EMPTY);
  },
};
