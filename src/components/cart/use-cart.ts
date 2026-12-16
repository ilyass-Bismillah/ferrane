import { useMemo } from "react";
import { useMarket } from "@/components/market/market-provider";
import { totalsFor } from "@/lib/pricing";
import { useSavedCart, type CartItem } from "@/stores/cart";
import { findVariant, useCatalog, type CatalogVariant } from "@/stores/catalog";

export type CartLine = CartItem & { found: CatalogVariant | null };

/** The cart with today's names, prices and stock, in the visitor's currency. */
export function useCart() {
  const { items, promo } = useSavedCart();
  const products = useCatalog();
  const { country } = useMarket();
  return useMemo(() => {
    const lines: CartLine[] = items.map((item) => ({ ...item, found: findVariant(products, item.variantId) }));
    const subtotal = lines.reduce(
      (sum, { found, quantity }) => sum + (found ? found.variant.prices[country.currency] * quantity : 0), 0,
    );
    return {
      lines,
      promo,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      totals: totalsFor(country, subtotal, { promo }),
      /** A line is sold out, discontinued or above what is in stock. */
      hasProblem: lines.some(({ found, quantity }) => !found || found.variant.stock < quantity),
    };
  }, [items, promo, products, country]);
}
