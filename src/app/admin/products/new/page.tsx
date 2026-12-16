import { Suspense } from "react";
import { ProductForm } from "@/components/admin/product-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollections } from "@/data/catalog";

export default function NewProductPage() {
  return <Suspense fallback={<Skeleton className="h-112" />}><NewProduct /></Suspense>;
}

async function NewProduct() {
  return <ProductForm collections={await getCollections()} product={null} />;
}
