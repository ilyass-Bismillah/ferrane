import type { Metadata } from "next";
import { ProductForm } from "@/components/admin/product-form";
import { WhenReady } from "@/components/admin/when-ready";

export const metadata: Metadata = { title: "New product, admin" };

export default function NewProductPage() {
  return <WhenReady><ProductForm product={null} /></WhenReady>;
}
