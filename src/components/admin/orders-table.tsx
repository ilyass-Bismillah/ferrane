"use client";

import Link from "next/link";
import { useState } from "react";
import { countryName } from "@/components/address-text";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/order/status-badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { METHOD_LABEL, ORDER_STATUSES, STATUS_LABEL, type OrderStatus } from "@/lib/order-status";
import { cn } from "@/lib/utils";
import { useOrders } from "@/stores/orders";

const STEP = 25;

export function OrdersTable() {
  const all = useOrders();
  const [status, setStatus] = useState<OrderStatus | null>(null);
  const [limit, setLimit] = useState(STEP);
  const orders = status ? all.filter((order) => order.status === status) : all;

  return (
    <>
      <div role="group" aria-label="Filter by status" className="-mx-3 mb-4 flex flex-wrap">
        {[null, ...ORDER_STATUSES].map((option) => (
          <button
            key={option ?? "all"}
            type="button"
            aria-pressed={option === status}
            onClick={() => {
              setStatus(option);
              setLimit(STEP);
            }}
            className={cn("px-3 py-2 text-sm underline-offset-8 hover:text-foreground", option === status ? "font-semibold underline decoration-2" : "text-muted-foreground")}
          >
            {option ? STATUS_LABEL[option] : "All"} {option ? all.filter((order) => order.status === option).length : all.length}
          </button>
        ))}
      </div>

      {orders.length === 0 ? (
        <EmptyState title="No orders here">
          {status ? "Nothing has this status right now." : "Place one in the shop and it shows up here."}
        </EmptyState>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Placed</TableHead>
              <TableHead>Delivery</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.slice(0, limit).map((order) => (
              <TableRow key={order.id} className="relative h-14">
                <TableCell className="font-medium"><Link href={`/admin/orders/${order.id}`} className="after:absolute after:inset-0">{order.number}</Link></TableCell>
                <TableCell>{order.address.full_name}<span className="text-muted-foreground">, {countryName(order.address.country)}</span></TableCell>
                <TableCell className="text-muted-foreground">{formatDate(order.created_at)}</TableCell>
                <TableCell className="text-muted-foreground">{METHOD_LABEL[order.method]}</TableCell>
                <TableCell><StatusBadge status={order.status} /></TableCell>
                <TableCell className="text-right">{formatMoney(order.total, order.currency)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {orders.length > limit && <Button variant="outline" className="mt-6" onClick={() => setLimit(limit + STEP)}>Show older</Button>}
    </>
  );
}
