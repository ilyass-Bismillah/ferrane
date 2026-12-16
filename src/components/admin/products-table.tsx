"use client";

import Link from "next/link";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { store } from "@/config/store";
import { categoryName } from "@/data/collections";
import { formatMoney } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useAllProducts } from "@/stores/catalog";

export function ProductsTable() {
  const products = useAllProducts();

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Product</TableHead>
          <TableHead>Category</TableHead>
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
            <TableCell className="text-muted-foreground">{categoryName(product.category)}</TableCell>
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
