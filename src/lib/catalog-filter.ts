import { categoryName, collectionOf } from "@/data/collections";
import type { ColorFamily, Currency, Product } from "@/lib/types";

export const COLORS: { value: ColorFamily; label: string; swatch: string }[] = [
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

/** In whole units of the visitor's currency. The price lists are close enough to share them. */
export const PRICE_BANDS = [
  { value: "0-50", label: "Under 50", min: 0, max: 50 },
  { value: "50-150", label: "50 to 150", min: 50, max: 150 },
  { value: "150-400", label: "150 to 400", min: 150, max: 400 },
  { value: "400", label: "400 and up", min: 400, max: Infinity },
] as const;

export type PriceBand = (typeof PRICE_BANDS)[number]["value"];
export type Sort = (typeof SORTS)[number]["value"];

export type CatalogFilters = {
  query: string;
  collection: string | null;
  /** A category already names its collection, so only one of the two is set. */
  category: string | null;
  color: ColorFamily | null;
  price: PriceBand | null;
  inStock: boolean;
  sort: Sort;
};

export const NO_FILTERS: CatalogFilters = {
  query: "", collection: null, category: null, color: null, price: null, inStock: false, sort: "featured",
};

/** Reads filters from the URL. Anything unknown falls back instead of failing. */
export function parseFilters(params: Pick<URLSearchParams, "get">): CatalogFilters {
  const [color, price, sort] = [params.get("color"), params.get("price"), params.get("sort")];
  return {
    query: (params.get("q") ?? "").trim().slice(0, 60),
    collection: params.get("category") ? null : params.get("collection") || null,
    category: params.get("category") || null,
    color: COLORS.find((option) => option.value === color)?.value ?? null,
    price: PRICE_BANDS.find((option) => option.value === price)?.value ?? null,
    inStock: params.get("stock") === "1",
    sort: SORTS.find((option) => option.value === sort)?.value ?? "featured",
  };
}

/** The other way round. Leaves out whatever is at its default. */
export function filterHref(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.collection) params.set("collection", filters.collection);
  if (filters.category) params.set("category", filters.category);
  if (filters.color) params.set("color", filters.color);
  if (filters.price) params.set("price", filters.price);
  if (filters.inStock) params.set("stock", "1");
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  return params.size > 0 ? `/shop?${params}` : "/shop";
}

/** Lowercases and strips accents, so "cafe" finds "Café". */
const normalise = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Prices keep the same order in every currency, so one of them is enough to sort by.
const lowestPrice = (product: Product) =>
  Math.min(...product.variants.map((variant) => variant.prices.USD));

/**
 * Each result keeps only its matching variants, so a search for green shows the
 * green finish on the card and prices it correctly.
 */
export function filterCatalog(products: Product[], filters: CatalogFilters, currency: Currency): Product[] {
  const band = PRICE_BANDS.find((option) => option.value === filters.price);
  const words = normalise(filters.query).split(/\s+/).filter(Boolean);

  const matches = products.flatMap((product) => {
    if (filters.category && product.category !== filters.category) return [];
    if (filters.collection && collectionOf(product.category) !== filters.collection) return [];
    const productText = normalise(
      [product.name, product.summary, categoryName(product.category), ...product.specs.map((spec) => spec.value)].join(" "),
    );

    const variants = product.variants.filter((variant) => {
      if (filters.color && variant.color_family !== filters.color) return false;
      if (filters.inStock && variant.stock === 0) return false;
      const price = variant.prices[currency] / 100;
      if (band && (price < band.min || price >= band.max)) return false;
      const text = `${productText} ${normalise(`${variant.name} ${variant.sku} ${variant.color_family}`)}`;
      return words.every((word) => text.includes(word));
    });
    return variants.length > 0 ? [{ ...product, variants }] : [];
  });

  const order: Record<Sort, (a: Product, b: Product) => number> = {
    featured: (a, b) => Number(b.is_featured) - Number(a.is_featured) || a.name.localeCompare(b.name),
    "price-asc": (a, b) => lowestPrice(a) - lowestPrice(b),
    "price-desc": (a, b) => lowestPrice(b) - lowestPrice(a),
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return matches.sort(order[filters.sort]);
}
