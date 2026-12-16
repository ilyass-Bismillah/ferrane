"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { addToCart } from "@/components/cart/add";
import { CompareSlot } from "@/components/compare/compare-slot";
import { Price } from "@/components/market/price";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { categoryName } from "@/data/collections";
import { MAX_COMPARED, parseCompared, specRows } from "@/lib/compare";
import { lowestPrices } from "@/lib/money";
import { firstAvailable } from "@/lib/products";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useCatalog } from "@/stores/catalog";

export function Comparison() {
  const catalog = useCatalog();
  const chosen = parseCompared(useSearchParams().get("p"), catalog);
  const slugs = chosen.map((product) => product.slug);
  const options = catalog.map(({ slug, name, category }) => ({ slug, name, category: categoryName(category) }));
  // One empty column invites the next product, up to the limit.
  const columns: (Product | null)[] = chosen.length < MAX_COMPARED ? [...chosen, null] : chosen;
  const grid = { gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` };
  const row = "grid gap-x-4 sm:gap-x-6";

  return (
    // Roles are explicit because the grid layout would otherwise hide the table from screen readers.
    <div role="table" aria-label="Product comparison">
      <div role="row" className={cn(row, "pb-8")} style={grid}>
        {columns.map((product, index) => (
          <div role="columnheader" key={product?.slug ?? "add"} className={cn("space-y-4", chosen.length === 0 && "max-w-sm")}>
            {product ? (
              <Link href={`/shop/${product.slug}`} className="block space-y-3">
                <span className="relative block aspect-4/3 overflow-hidden rounded-xl">
                  <ProductImage photo={product.variants[0].photos[0]} sizes="(min-width: 1280px) 400px, 33vw" alt="" loading="eager" />
                </span>
                <span className="block text-xl font-semibold underline-offset-4 hover:underline">{product.name}</span>
              </Link>
            ) : (
              <p className="grid aspect-4/3 place-items-center rounded-xl border-2 border-dashed p-4 text-center text-muted-foreground">
                {chosen.length === 0 ? "Choose the first product" : "Add one more"}
              </p>
            )}
            <CompareSlot index={index} slugs={slugs} options={options} />
          </div>
        ))}
      </div>

      {chosen.length > 0 && (
        <div role="rowgroup">
          {[
            { label: "Price", cells: chosen.map((product) => <Price key={product.id} prices={lowestPrices(product.variants.map((variant) => variant.prices))} />) },
            { label: "What it is", cells: chosen.map((product) => product.summary) },
            ...specRows(chosen).map(({ label, values }) => ({ label, cells: values.map((value) => value ?? "–") })),
            { label: "Finishes", cells: chosen.map((product) => product.variants.map((variant) => variant.name).join(", ")) },
            { label: "In the box", cells: chosen.map((product) => product.in_box.join(", ")) },
            {
              label: "Buy",
              cells: chosen.map((product) => {
                const variant = firstAvailable(product);
                return variant.stock > 0
                  ? <Button key={product.id} className="max-sm:px-3" onClick={() => addToCart(product, variant)} aria-label={`Add ${product.name} to cart`}>Add<span className="max-sm:hidden"> to cart</span></Button>
                  : "Sold out";
              }),
            },
          ].map(({ label, cells }) => (
            <div role="row" key={label} className="border-t py-4">
              <div role="rowheader" className="mb-1 text-sm text-muted-foreground">{label}</div>
              <div role="presentation" className={row} style={grid}>
                {cells.map((cell, index) => <div role="cell" key={chosen[index].slug} className="font-medium break-words">{cell}</div>)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
