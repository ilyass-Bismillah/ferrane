"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { OrderStatusControl } from "@/components/admin/order-status-control";
import { EmptyState } from "@/components/empty-state";
import { OrderItems } from "@/components/order/order-details";
import { OrderFacts } from "@/components/order/order-facts";
import { OrderProgress } from "@/components/order/order-progress";
import { StatusBadge } from "@/components/order/status-badge";
import { formatWindow } from "@/lib/dates";
import { METHOD_LABEL } from "@/lib/order-status";
import { useOrders } from "@/stores/orders";

export function OrderEditor({ id }: { id: string }) {
  const order = useOrders().find((candidate) => candidate.id === id);
  if (!order) return <EmptyState title="This order is not in this browser" />;
  return (
    <div className="space-y-10">
      <div>
        <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 py-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon className="size-4" /> Orders
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h1 className="display text-3xl">Order {order.number}</h1>
            <StatusBadge status={order.status} />
          </div>
          <OrderStatusControl orderId={order.id} number={order.number} status={order.status} />
        </div>
        <p className="mt-3 text-muted-foreground">
          {METHOD_LABEL[order.method]}, promised {formatWindow(order.arrives)}, tracking {order.tracking}.{" "}
          <Link href={`/order/${order.id}`} className="text-foreground underline underline-offset-4">What the customer sees</Link>
        </p>
      </div>
      <OrderProgress order={order} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.8fr_1fr] lg:gap-16">
        <OrderItems order={order} />
        <OrderFacts order={order} />
      </div>
    </div>
  );
}
