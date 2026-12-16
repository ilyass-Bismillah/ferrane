import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { CatalogToolbar } from "@/components/shop/catalog-toolbar";
import { Skeleton } from "@/components/ui/skeleton";
import { getCatalog, getCollections } from "@/data/catalog";
import { filterCatalog, parseFilters } from "@/lib/catalog-filter";

export const metadata: Metadata = {
  title: "All products",
  description: "Headphones, keyboards, monitors, chargers and more.",
};

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <h1 className="display mb-8 text-4xl sm:text-5xl">All products</h1>
      <Suspense fallback={<CatalogSkeleton />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Catalog({ searchParams }: Pick<PageProps<"/shop">, "searchParams">) {
  const filters = parseFilters(await searchParams);
  const [products, collections] = await Promise.all([getCatalog(), getCollections()]);
  const results = filterCatalog(products, filters);

  return (
    <CatalogToolbar collections={collections} filters={filters}>
      <p className="py-5 text-sm text-muted-foreground" role="status">
        {results.length} {results.length === 1 ? "product" : "products"}
      </p>
      {results.length > 0 ? (
        <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((product, index) => <ProductCard key={product.id} product={product} eager={index < 3} />)}
        </div>
      ) : (
        <EmptyState title="Nothing matches that">Try another colour, or clear the filters to see everything.</EmptyState>
      )}
    </CatalogToolbar>
  );
}

function CatalogSkeleton() {
  return (
    <div aria-hidden>
      <div className="h-36 border-y" />
      <div className="grid gap-x-6 gap-y-12 pt-16 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="aspect-4/3 rounded-xl" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
