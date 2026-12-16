"use client";

import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { OrderActions } from "@/components/order/order-actions";
import { OrderItems } from "@/components/order/order-details";
import { OrderFacts } from "@/components/order/order-facts";
import { OrderProgress } from "@/components/order/order-progress";
import { StatusBadge } from "@/components/order/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { store } from "@/config/store";
import { formatDate, formatWindow } from "@/lib/dates";
import { useHydrated } from "@/stores/local-store";
import { useOrders } from "@/stores/orders";
import { useProfile } from "@/stores/profile";

export function OrderPage({ id }: { id: string }) {
  const isReady = useHydrated();
  const order = useOrders().find((candidate) => candidate.id === id);
  const profile = useProfile();

  if (!isReady) return <Skeleton className="h-112" />;
  if (!order) {
    return (
      <EmptyState title="We cannot find this order" action={<Button asChild><Link href="/track">Track an order</Link></Button>}>
        Orders are kept in the browser they were placed in. Open this page there.
      </EmptyState>
    );
  }

  const isOpen = order.status !== "cancelled" && order.status !== "delivered";
  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-3">
          <p className="flex items-center gap-3 text-muted-foreground"><StatusBadge status={order.status} /> Placed {formatDate(order.created_at)}</p>
          <h1 className="display text-4xl sm:text-5xl">Order {order.number}</h1>
          {order.status === "pending" && <p className="text-lg">Thank you, {order.address.full_name.split(" ")[0]}. We have your order.</p>}
        </div>
        <OrderActions order={order} />
      </header>

      <section aria-label="Progress" className="space-y-8 rounded-2xl bg-muted p-6 sm:p-8">
        {isOpen && (
          <dl className="flex flex-wrap gap-x-16 gap-y-5">
            <div><dt className="text-muted-foreground">Expected</dt><dd className="display mt-1 text-2xl sm:text-3xl">{formatWindow(order.arrives)}</dd></div>
            <div><dt className="text-muted-foreground">Tracking number</dt><dd className="display mt-1 text-2xl sm:text-3xl">{order.tracking}</dd></div>
          </dl>
        )}
        <OrderProgress order={order} />
        {store.isDemo && isOpen && (
          <p className="text-sm text-muted-foreground print:hidden">
            Nothing is really shipped. To see the steps change, move the order along in the{" "}
            <Link href={`/admin/orders/${order.id}`} className="text-foreground underline underline-offset-4">shop admin</Link>.
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.8fr_1fr] lg:gap-16">
        <OrderItems order={order} />
        <OrderFacts order={order} />
      </div>

      {!profile && (
        <p className="border-t pt-6 print:hidden">
          <Link href="/account" className="font-medium underline underline-offset-4">Create a profile</Link> with {order.email} and this order will be in it.
        </p>
      )}
    </div>
  );
}
