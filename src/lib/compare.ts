import type { CatalogProduct } from "@/data/catalog";

export const MAX_COMPARED = 3;

export const compareHref = (slugs: string[]) => (slugs.length > 0 ? `/compare?p=${slugs.join(",")}` : "/compare");

/** Reads `?p=arc,pip`. Unknown and repeated products are dropped. */
export function parseCompared<Product extends { slug: string }>(
  param: string | string[] | undefined,
  catalog: Product[],
): Product[] {
  const slugs = new Set([param ?? ""].flat().join(",").split(","));
  return [...slugs]
    .flatMap((slug) => catalog.find((product) => product.slug === slug) ?? [])
    .slice(0, MAX_COMPARED);
}

type Row = { label: string; values: (string | null)[] };

/** One row per spec label, in the order labels first appear. Shared ones come first. */
export function specRows(products: Pick<CatalogProduct, "specs">[]): Row[] {
  const labels = new Set(products.flatMap((product) => product.specs.map((spec) => spec.label)));
  const rows = [...labels].map((label) => ({
    label,
    values: products.map((product) => product.specs.find((spec) => spec.label === label)?.value ?? null),
  }));
  const known = (row: Row) => row.values.filter((value) => value !== null).length;
  return rows.toSorted((a, b) => known(b) - known(a));
}
