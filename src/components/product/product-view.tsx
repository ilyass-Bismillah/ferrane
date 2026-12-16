"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { BuyBox } from "@/components/product/buy-box";
import { Gallery } from "@/components/product/gallery";
import { ProductTabs } from "@/components/product/product-tabs";
import { RecentlyViewed } from "@/components/recently-viewed";
import {
  Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryName, collectionOf } from "@/data/collections";
import { firstAvailable } from "@/lib/products";
import { useCatalog } from "@/stores/catalog";
import { markViewed } from "@/stores/lists";
import { useHydrated } from "@/stores/local-store";

type ViewProps = { slug: string; finish: string | null; onFinish: (sku: string) => void };

/** Reads the chosen finish from `?finish=SKU`, so a colour can be linked to. */
export function ProductPageView({ slug }: { slug: string }) {
  const pathname = usePathname();
  return (
    <View
      slug={slug}
      finish={useSearchParams().get("finish")}
      // Keeps the URL in step without a navigation or a history entry.
      onFinish={(sku) => window.history.replaceState(null, "", `${pathname}?finish=${sku}`)}
    />
  );
}

/** Prerendered stand-in shown until the URL is known. */
export function ProductPageFallback({ slug }: { slug: string }) {
  return <View slug={slug} finish={null} onFinish={() => {}} />;
}

function View({ slug, finish, onFinish }: ViewProps) {
  const products = useCatalog();
  const isReady = useHydrated();
  const product = products.find((candidate) => candidate.slug === slug);
  const exists = Boolean(product);

  useEffect(() => {
    if (exists) markViewed(slug);
  }, [exists, slug]);

  if (!product) {
    // It may be a product added in /admin, which only this browser knows about.
    if (!isReady) return <ProductSkeleton />;
    return (
      <EmptyState title="We do not sell this" action={<Button asChild><Link href="/shop">All products</Link></Button>}>
        The product may have been retired, or the link was mistyped.
      </EmptyState>
    );
  }

  const variant = product.variants.find(({ sku }) => sku === finish) ?? firstAvailable(product);
  const isRelated = (candidate: typeof product) => 
    Number(candidate.category === product.category) + Number(collectionOf(candidate.category) === collectionOf(product.category));
  const others = products
    .filter(({ id }) => id !== product.id)
    .toSorted((a, b) => isRelated(b) - isRelated(a))
    .slice(0, 4);

  return (
    <>
      <Breadcrumb className="mb-6">
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink asChild><Link href="/shop">Shop</Link></BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink asChild><Link href={`/shop?category=${product.category}`}>{categoryName(product.category)}</Link></BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>{product.name}</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
        <Gallery key={variant.sku} photos={variant.photos} name={`${product.name} in ${variant.name}`} />
        <BuyBox product={product} variant={variant} onVariant={onFinish} />
      </div>

      <ProductTabs product={product} variant={variant} />

      {others.length > 0 && (
        <section className="mt-24">
          <h2 className="display mb-8 text-3xl">Goes well with</h2>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {others.map((other) => <ProductCard key={other.id} product={other} />)}
          </div>
        </section>
      )}
      <RecentlyViewed except={slug} className="mt-24" />
    </>
  );
}

export function ProductSkeleton() {
  return (
    <div aria-hidden className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <Skeleton className="aspect-4/3 rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-24" />
        <Skeleton className="h-14 w-1/2" />
        <Skeleton className="h-52" />
      </div>
    </div>
  );
}
