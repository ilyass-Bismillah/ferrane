import type { Product, Variant } from "@/lib/types";

export const firstAvailable = (product: Product): Variant =>
  product.variants.find((variant) => variant.stock > 0) ?? product.variants[0];

/** Keeps the order of `slugs` and skips products that are gone. */
export const pickProducts = (products: Product[], slugs: readonly string[]) =>
  slugs.flatMap((slug) => products.find((product) => product.slug === slug) ?? []);
