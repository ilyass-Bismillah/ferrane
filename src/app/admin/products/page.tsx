import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { store } from "@/config/store";
import { getAllProducts } from "@/data/admin-products";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";

export default function AdminProductsPage() {
  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="display text-3xl">Products</h1>
        <Button asChild><Link href="/admin/products/new"><PlusIcon /> New product</Link></Button>
      </div>
      <Suspense fallback={<Skeleton className="h-96" />}><Products /></Suspense>
    </>
  );
}

async function Products() {
  const products = await getAllProducts();
  if (products.length === 0) return <EmptyState title="No products yet">Add one to open the shop.</EmptyState>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Collection</TableHead>
          <TableHead>In stock, by finish</TableHead>
          <TableHead className="text-right">From, USD</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {products.map((product) => (
          <TableRow key={product.id} className="relative">
            <TableCell>
              <div className="flex items-center gap-3">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                  {product.variants[0] && (
                    <ProductImage photo={product.variants[0].photos[0]} sizes="48px" alt="" />
                  )}
                </div>
                <Link href={`/admin/products/${product.id}`} className="font-medium after:absolute after:inset-0">{product.name}</Link>
                {!product.is_active && <Badge variant="outline">Hidden</Badge>}
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">{product.collection.name}</TableCell>
            <TableCell>
              <ul className="flex flex-wrap gap-x-4 gap-y-1">
                {product.variants.map((variant) => (
                  <li key={variant.id} className={cn("whitespace-nowrap", !variant.is_active && "line-through opacity-60")}>
                    <span className="text-muted-foreground">{variant.name}</span>{" "}
                    <span className={cn("font-medium tabular-nums", variant.stock <= store.lowStock && "text-destructive")}>
                      {variant.stock}
                    </span>
                  </li>
                ))}
              </ul>
            </TableCell>
            <TableCell className="text-right tabular-nums">
              {product.variants.length > 0 && formatMoney(Math.min(...product.variants.map((variant) => variant.prices.USD)), "USD")}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
