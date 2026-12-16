import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/order/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getOrders, ORDERS_PER_PAGE } from "@/data/orders";
import { formatDate } from "@/lib/format";
import { formatMoney } from "@/lib/money";
import { ORDER_STATUSES, STATUS_LABEL, type OrderStatus } from "@/lib/order-status";
import { cn } from "@/lib/utils";

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <h1 className="display mb-6 text-3xl">Orders</h1>
      <Suspense fallback={<Skeleton className="h-96" />}><Orders searchParams={searchParams} /></Suspense>
    </>
  );
}

const href = (status: OrderStatus | null, page = 1) => {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  if (page > 1) params.set("page", String(page));
  return `/admin/orders${params.size > 0 ? `?${params}` : ""}`;
};

async function Orders({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  const params = await searchParams;
  const status = ORDER_STATUSES.find((candidate) => candidate === params.status) ?? null;
  const page = Math.min(Math.max(Number.parseInt(String(params.page ?? "1"), 10) || 1, 1), 10_000);
  const { orders, total } = await getOrders({ status, page });
  const pages = Math.max(Math.ceil(total / ORDERS_PER_PAGE), 1);

  return (
    <>
      <nav aria-label="Filter by status" className="-mx-3 mb-4 flex flex-wrap">
        {[null, ...ORDER_STATUSES].map((option) => (
          <Link
            key={option ?? "all"}
            href={href(option)}
            aria-current={option === status ? "page" : undefined}
            className={cn(
              "px-3 py-2 text-sm underline-offset-8 hover:text-foreground",
              option === status ? "font-semibold underline decoration-2" : "text-muted-foreground",
            )}
          >
            {option ? STATUS_LABEL[option] : "All"}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <EmptyState title="No orders here">
          {status ? "Nothing has this status right now." : "New orders show up as soon as a customer checks out."}
        </EmptyState>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Placed</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id} className="relative h-14">
                <TableCell className="font-medium">
                  <Link href={`/admin/orders/${order.id}`} className="after:absolute after:inset-0">{order.number}</Link>
                </TableCell>
                <TableCell>{order.full_name}<span className="text-muted-foreground">, {order.country_name}</span></TableCell>
                <TableCell className="text-muted-foreground">{formatDate(order.created_at)}</TableCell>
                <TableCell><StatusBadge status={order.status} /></TableCell>
                <TableCell className="text-right tabular-nums">{formatMoney(order.total_cents, order.currency)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {pages > 1 && (
        <nav aria-label="Pages" className="mt-6 flex items-center justify-between text-sm">
          <p className="text-muted-foreground">Page {page} of {pages}</p>
          <div className="flex gap-2">
            {page > 1 && <Button variant="outline" asChild><Link href={href(status, page - 1)}>Newer</Link></Button>}
            {page < pages && <Button variant="outline" asChild><Link href={href(status, page + 1)}>Older</Link></Button>}
          </div>
        </nav>
      )}
    </>
  );
}
