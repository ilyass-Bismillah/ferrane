import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderStatusControl } from "@/components/admin/order-status-control";
import { OrderContact, OrderItems, OrderTimeline } from "@/components/order/order-details";
import { StatusBadge } from "@/components/order/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getOrder } from "@/data/orders";

export default function AdminOrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 py-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Orders
      </Link>
      <Suspense fallback={<Skeleton className="h-96" />}><Order params={params} /></Suspense>
    </>
  );
}

async function Order({ params }: Pick<PageProps<"/admin/orders/[id]">, "params">) {
  const order = await getOrder((await params).id);
  if (!order) notFound();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <h1 className="display text-3xl">Order {order.number}</h1>
          <StatusBadge status={order.status} />
        </div>
        <OrderStatusControl orderId={order.id} number={order.number} status={order.status} />
      </div>
      <div className="grid gap-10 lg:grid-cols-[1.8fr_1fr] lg:gap-16">
        <OrderItems items={order.order_items} totals={order} />
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="font-semibold">Progress</h2>
            <OrderTimeline events={order.order_events} />
          </section>
          <section className="space-y-3">
            <h2 className="font-semibold">Customer</h2>
            <OrderContact order={order} />
          </section>
        </div>
      </div>
    </>
  );
}
