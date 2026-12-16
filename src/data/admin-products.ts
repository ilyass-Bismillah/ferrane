import "server-only";
import { requireAdmin } from "@/data/session";
import { createSessionClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validation";

export async function getAllProducts() {
  await requireAdmin();
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("products")
    .select("id, slug, name, pattern, is_active, is_featured, collection:collections(name), variants:product_variants(id, name, palette, price_cents, stock, is_active, position)")
    .order("name")
    .order("position", { referencedTable: "variants" });
  if (error) throw new Error(`Could not load products: ${error.message}`);
  return data;
}

export async function getProductForEdit(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("products")
    .select("*, variants:product_variants(*)")
    .eq("id", id)
    .order("position", { referencedTable: "variants" })
    .maybeSingle();
  if (error) throw new Error(`Could not load the product: ${error.message}`);
  return data;
}

export type EditableProduct = NonNullable<Awaited<ReturnType<typeof getProductForEdit>>>;
