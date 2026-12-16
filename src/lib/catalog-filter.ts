import type { CatalogProduct } from "@/data/catalog";
import type { Enums } from "@/lib/database.types";

export const COLORS: { value: Enums<"color_family">; label: string; swatch: string }[] = [
  { value: "white", label: "White", swatch: "#e9e6dc" },
  { value: "blue", label: "Blue", swatch: "#1f4aa0" },
  { value: "green", label: "Green", swatch: "#1d5a44" },
  { value: "yellow", label: "Yellow", swatch: "#d79a1e" },
  { value: "red", label: "Red", swatch: "#7c2a26" },
  { value: "black", label: "Black", swatch: "#23272b" },
];

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "name", label: "Name" },
] as const;

export type Sort = (typeof SORTS)[number]["value"];

export type CatalogFilters = {
  query: string;
  collection: string | null;
  color: Enums<"color_family"> | null;
  sort: Sort;
};

type RawParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

/** Reads filters from the URL. Anything unknown falls back instead of failing. */
export function parseFilters(params: RawParams): CatalogFilters {
  const color = first(params.color);
  const sort = first(params.sort);
  return {
    query: first(params.q).trim().slice(0, 60),
    collection: first(params.collection) || null,
    color: COLORS.find((option) => option.value === color)?.value ?? null,
    sort: SORTS.find((option) => option.value === sort)?.value ?? "featured",
  };
}

/** Lowercases and strips accents, so "fes" finds "Fès Blue". */
const normalise = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

const lowestPrice = (product: CatalogProduct) =>
  Math.min(...product.variants.map((variant) => variant.price_cents));

/**
 * Each result keeps only its matching variants, so a search for green shows the
 * green glaze on the card and prices it correctly.
 */
export function filterCatalog(products: CatalogProduct[], filters: CatalogFilters): CatalogProduct[] {
  const words = normalise(filters.query).split(/\s+/).filter(Boolean);

  const matches = products.flatMap((product) => {
    if (filters.collection && product.collection.slug !== filters.collection) return [];
    const productText = normalise(`${product.name} ${product.collection.name} ${product.tile_size}`);

    const variants = product.variants.filter((variant) => {
      if (filters.color && variant.color_family !== filters.color) return false;
      const text = `${productText} ${normalise(`${variant.name} ${variant.sku} ${variant.color_family}`)}`;
      return words.every((word) => text.includes(word));
    });
    return variants.length > 0 ? [{ ...product, variants }] : [];
  });

  const order: Record<Sort, (a: CatalogProduct, b: CatalogProduct) => number> = {
    featured: (a, b) => Number(b.is_featured) - Number(a.is_featured) || a.name.localeCompare(b.name),
    "price-asc": (a, b) => lowestPrice(a) - lowestPrice(b),
    "price-desc": (a, b) => lowestPrice(b) - lowestPrice(a),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return matches.sort(order[filters.sort]);
}
