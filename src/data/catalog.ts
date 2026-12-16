import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Tables } from "@/lib/database.types";
import type { Country } from "@/lib/market";
import { createPublicClient } from "@/lib/supabase/public";

/** Expire with `updateTag` after anything that changes products, prices or stock. */
export const CATALOG_TAG = "catalog";

export type Variant = Pick<
  Tables<"product_variants">,
  "id" | "sku" | "name" | "color_family" | "swatch" | "photos" | "prices" | "stock" | "position"
>;

export type CatalogProduct = Omit<Tables<"products">, "collection_id" | "is_active" | "created_at"> & {
  collection: Pick<Tables<"collections">, "slug" | "name">;
  variants: Variant[];
};

/**
 * The whole public catalogue as one cache entry. With a few hundred products it
 * is smaller than one photo, and filtering it in memory beats caching a separate
 * query for every combination of filters.
 */
export async function getCatalog(): Promise<CatalogProduct[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("products")
    .select(
      "id, slug, name, summary, description, specs, has_plug, is_featured, collection:collections(slug, name), variants:product_variants(id, sku, name, color_family, swatch, photos, prices, stock, position)",
    )
    .eq("is_active", true)
    .eq("variants.is_active", true)
    .order("name")
    .order("position", { referencedTable: "variants" });

  if (error) throw new Error(`Could not load the catalogue: ${error.message}`);
  return data.filter((product) => product.variants.length > 0);
}

export async function getProduct(slug: string): Promise<CatalogProduct | undefined> {
  return (await getCatalog()).find((product) => product.slug === slug);
}

export async function getCollections(): Promise<Tables<"collections">[]> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("days");

  const { data, error } = await createPublicClient().from("collections").select("*").order("position");
  if (error) throw new Error(`Could not load collections: ${error.message}`);
  return data;
}

/** Where the shop delivers, grouped by zone and then by name. */
export async function getCountries(): Promise<Country[]> {
  "use cache";
  cacheLife("days");

  const { data, error } = await createPublicClient()
    .from("countries")
    .select("code, name, currency, plug, needs_region, needs_postal_code, zone:shipping_zones(*)")
    .order("name");
  if (error) throw new Error(`Could not load delivery countries: ${error.message}`);
  return data.toSorted((a, b) => a.zone.position - b.zone.position);
}
