import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductsTable } from "@/components/admin/products-table";
import { WhenReady } from "@/components/admin/when-ready";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Products, admin" };

export default function AdminProductsPage() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="display text-3xl">Products</h1>
        <Button asChild><Link href="/admin/products/new"><PlusIcon /> New product</Link></Button>
      </div>
      <WhenReady><ProductsTable /></WhenReady>
    </>
  );
}
