import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductEditor } from "@/components/admin/product-editor";
import { WhenReady } from "@/components/admin/when-ready";
import { Skeleton } from "@/components/ui/skeleton";

type Props = PageProps<"/admin/products/[id]">;

export const metadata: Metadata = { title: "Edit product, admin" };

export default function EditProductPage({ params }: Props) {
  return <Suspense fallback={<Skeleton className="h-112" />}><Product params={params} /></Suspense>;
}

const Product = async ({ params }: Pick<Props, "params">) => <WhenReady><ProductEditor id={(await params).id} /></WhenReady>;
