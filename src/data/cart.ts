import "server-only";
import type { Tables } from "@/lib/database.types";
import { createPublicClient } from "@/lib/supabase/public";

export type CartProduct = Pick<
  Tables<"product_variants">,
  "id" | "sku" | "name" | "photos" | "prices" | "stock"
> & {
  product: Pick<Tables<"products">, "slug" | "name" | "has_plug">;
};

/** Uncached on purpose: a cart should show today's price and stock. */
export async function getCartProducts(variantIds: string[]): Promise<CartProduct[]> {
  if (variantIds.length === 0) return [];
  const { data, error } = await createPublicClient()
    .from("product_variants")
    .select("id, sku, name, photos, prices, stock, product:products!inner(slug, name, has_plug)")
    .eq("is_active", true)
    .in("id", variantIds);
  if (error) throw new Error(`Could not load the cart: ${error.message}`);
  return data;
}
