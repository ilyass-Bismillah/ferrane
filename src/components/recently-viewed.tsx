"use client";

import { ProductCard } from "@/components/product-card";
import { pickProducts } from "@/lib/products";
import { useCatalog } from "@/stores/catalog";
import { useRecentlyViewed } from "@/stores/lists";

/** Renders nothing until something has been looked at. */
export function RecentlyViewed({ except, className }: { except?: string; className?: string }) {
  const slugs = useRecentlyViewed().filter((slug) => slug !== except);
  const items = pickProducts(useCatalog(), slugs).slice(0, 4);
  if (items.length === 0) return null;
  return (
    <section className={className}>
      <h2 className="display mb-8 text-3xl">You looked at</h2>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
        {items.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </section>
  );
}
