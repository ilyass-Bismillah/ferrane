import { toast } from "sonner";
import type { Product, Variant } from "@/lib/types";
import { MAX_QUANTITY } from "@/lib/validation";
import { cart } from "@/stores/cart";
import { cartPanel } from "@/stores/panels";

/** How many more of this finish fit in the cart. */
export function roomFor(variant: Pick<Variant, "id" | "stock">) {
  const inCart = cart.get().items.find((item) => item.variantId === variant.id)?.quantity ?? 0;
  return Math.max(Math.min(variant.stock, MAX_QUANTITY) - inCart, 0);
}

/** Adds and opens the cart, or says why it could not. */
export function addToCart(product: Product, variant: Variant, quantity = 1, { open = true } = {}): boolean {
  if (roomFor(variant) < quantity) {
    toast.error(variant.stock === 0 ? `${product.name} is sold out.` : `Your cart already holds all the ${product.name} we can sell you.`);
    return false;
  }
  if (!cart.add(variant.id, quantity)) {
    toast.error("Your cart already holds 30 different products. Remove one to add this.");
    return false;
  }
  if (open) cartPanel.set(true);
  return true;
}
