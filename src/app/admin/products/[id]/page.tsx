import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getProductForEdit } from "@/data/admin-products";
import { getCollections } from "@/data/catalog";

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return <Suspense fallback={<Skeleton className="h-112" />}><EditProduct params={params} /></Suspense>;
}

async function EditProduct({ params }: Pick<PageProps<"/admin/products/[id]">, "params">) {
  const [product, collections] = await Promise.all([getProductForEdit((await params).id), getCollections()]);
  if (!product) notFound();
  return <ProductForm collections={collections} product={product} />;
}
