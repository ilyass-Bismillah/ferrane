import type { CatalogProduct } from "@/data/catalog";
import type { Enums } from "@/lib/database.types";

export const COLORS: { value: Enums<"color_family">; label: string; swatch: string }[] = [
  { value: "black", label: "Black", swatch: "#26282c" },
  { value: "white", label: "White", swatch: "#f1efe9" },
  { value: "grey", label: "Grey", swatch: "#a9aeb2" },
  { value: "blue", label: "Blue", swatch: "#2e54c4" },
  { value: "green", label: "Green", swatch: "#4e8a6b" },
  { value: "red", label: "Red", swatch: "#c4432f" },
  { value: "yellow", label: "Yellow", swatch: "#f2c230" },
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

/** Lowercases and strips accents, so "cafe" finds "Café". */
const normalise = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Prices keep the same order in every currency, so one of them is enough to sort by.
const lowestPrice = (product: CatalogProduct) =>
  Math.min(...product.variants.map((variant) => variant.prices.USD));

/**
 * Each result keeps only its matching variants, so a search for green shows the
 * green finish on the card and prices it correctly.
 */
export function filterCatalog(products: CatalogProduct[], filters: CatalogFilters): CatalogProduct[] {
  const words = normalise(filters.query).split(/\s+/).filter(Boolean);

  const matches = products.flatMap((product) => {
    if (filters.collection && product.collection.slug !== filters.collection) return [];
    const productText = normalise(
      [product.name, product.summary, product.collection.name, ...product.specs.map((spec) => spec.value)].join(" "),
    );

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
