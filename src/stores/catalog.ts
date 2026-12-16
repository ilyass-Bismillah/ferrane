import { z } from "zod";
import { CATEGORIES } from "@/data/collections";
import { PRODUCTS } from "@/data/products";
import type { Product, Variant } from "@/lib/types";
import { createStore } from "@/stores/local-store";

type Changes = {
  /** Products edited or added in /admin. They replace the shipped one with the same id. */
  products: Product[];
  /** Units taken by orders, by finish. */
  sold: Record<string, number>;
};

const isProduct = (value: unknown): value is Product => {
  const product = value as Partial<Product> | null;
  return typeof product?.id === "string" && typeof product.slug === "string"
    && Array.isArray(product.variants) && product.variants.length > 0 && Array.isArray(product.specs)
    && Array.isArray(product.highlights) && Array.isArray(product.in_box);
};

const EMPTY: Changes = { products: [], sold: {} };
const changes = createStore<Changes>(
  "halfwave.catalog.v1",
  z.object({ products: z.array(z.custom<Product>(isProduct)), sold: z.record(z.string(), z.number()) }),
  EMPTY,
);

/** The shipped catalogue with this browser's changes on top. */
export function applyChanges({ products, sold }: Changes): Product[] {
  const edited = new Map(products.map((product) => [product.id, product]));
  const all = [
    ...PRODUCTS.map((product) => edited.get(product.id) ?? product),
    ...products.filter((product) => !PRODUCTS.some(({ id }) => id === product.id)),
  ];
  return all.map((product) => ({
    ...product,
    // Products saved before categories existed have none.
    category: product.category ?? PRODUCTS.find(({ id }) => id === product.id)?.category ?? CATEGORIES[0].slug,
    variants: product.variants.map((variant) => ({ ...variant, stock: Math.max(variant.stock - (sold[variant.id] ?? 0), 0) })),
  }));
}

const onlyVisible = (products: Product[]) =>
  products
    .filter((product) => product.is_active)
    .map((product) => ({ ...product, variants: product.variants.filter((variant) => variant.is_active) }))
    .filter((product) => product.variants.length > 0);

// Rebuilt only when the saved changes do, so components get a stable list.
const build = (from: Changes) => {
  const all = applyChanges(from);
  return { from, all, visible: onlyVisible(all) };
};
let built = build(EMPTY);
const current = (from: Changes) => (built.from === from ? built : (built = build(from)));

/** What customers see. */
export const useCatalog = () => current(changes.useValue()).visible;
/** Hidden products and finishes included, for /admin. */
export const useAllProducts = () => current(changes.useValue()).all;

export type CatalogVariant = { product: Product; variant: Variant };
export function findVariant(products: Product[], id: string): CatalogVariant | null {
  for (const product of products) {
    const variant = product.variants.find((candidate) => candidate.id === id);
    if (variant) return { product, variant };
  }
  return null;
}

export const catalog = {
  visible: () => current(changes.get()).visible,
  all: () => current(changes.get()).all,
  /** Saves and returns null, or returns which fields another product already uses. */
  save(product: Product): Record<string, string> | null {
    const others = catalog.all().filter(({ id }) => id !== product.id);
    const skus = others.flatMap(({ variants }) => variants.map(({ sku }) => sku));
    const taken: Record<string, string> = {};
    if (others.some(({ slug }) => slug === product.slug)) taken.slug = "Another product has this address";
    product.variants.forEach(({ sku }, index) => {
      if (skus.includes(sku)) taken[`variants.${index}.sku`] = "Another finish has this SKU";
      skus.push(sku);
    });
    if (Object.keys(taken).length > 0) return taken;

    changes.set(({ products, sold }) => ({
      products: [...products.filter(({ id }) => id !== product.id), product],
      // The number typed in the form is what is left, so earlier sales are settled.
      sold: Object.fromEntries(Object.entries(sold).filter(([id]) => !product.variants.some((variant) => variant.id === id))),
    }));
    return null;
  },
  /** Takes units out of stock, or puts them back with -1. */
  move(items: { variant_id: string; quantity: number }[], direction: 1 | -1) {
    changes.set(({ products, sold }) => {
      const next = { ...sold };
      for (const { variant_id, quantity } of items) next[variant_id] = (next[variant_id] ?? 0) + direction * quantity;
      return { products, sold: next };
    });
  },
};
