"use client";

import Link from "next/link";
import { addToCart } from "@/components/cart/add";
import { EmptyState } from "@/components/empty-state";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { count } from "@/lib/format";
import { firstAvailable, pickProducts } from "@/lib/products";
import { useCatalog } from "@/stores/catalog";
import { useWishlist } from "@/stores/lists";
import { useHydrated } from "@/stores/local-store";
import { cartPanel } from "@/stores/panels";

export function Wishlist() {
  const isReady = useHydrated();
  const items = pickProducts(useCatalog(), useWishlist());
  if (!isReady) return <Skeleton className="h-96" />;
  if (items.length === 0) {
    return (
      <EmptyState title="Nothing saved yet" action={<Button asChild size="lg"><Link href="/shop">Browse products</Link></Button>}>
        Tap the heart on a product to keep it here.
      </EmptyState>
    );
  }

  const available = items.map((product) => ({ product, variant: firstAvailable(product) })).filter(({ variant }) => variant.stock > 0);
  function addAll() {
    const added = available.filter(({ product, variant }) => addToCart(product, variant, 1, { open: false }));
    if (added.length > 0) cartPanel.set(true);
  }

  return (
    <>
      <div className="mb-8 flex items-center justify-between gap-4">
        <p className="text-muted-foreground">{count(items.length, "product")}</p>
        {available.length > 1 && <Button variant="outline" onClick={addAll}>Add all to cart</Button>}
      </div>
      <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </>
  );
}
