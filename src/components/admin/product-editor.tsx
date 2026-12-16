"use client";

import { ProductForm } from "@/components/admin/product-form";
import { EmptyState } from "@/components/empty-state";
import { useAllProducts } from "@/stores/catalog";

export function ProductEditor({ id }: { id: string }) {
  const product = useAllProducts().find((candidate) => candidate.id === id);
  return product ? <ProductForm product={product} /> : <EmptyState title="This product is not in this browser" />;
}
