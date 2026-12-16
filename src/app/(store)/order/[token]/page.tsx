import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DemoNote } from "@/components/demo-note";
import { OrderContact, OrderItems, OrderTimeline } from "@/components/order/order-details";
import { Skeleton } from "@/components/ui/skeleton";
import { store } from "@/config/store";
import { getOrderByToken } from "@/data/orders";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false },
  // The address is the key to this page, so it must not leak to other sites.
  referrer: "no-referrer",
};

const headline = {
  pending: "Thank you. We have your order.",
  confirmed: "Confirmed and being packed.",
  shipped: "On its way to you.",
  delivered: "Delivered.",
  cancelled: "This order was cancelled.",
};

export default function OrderPage({ params }: PageProps<"/order/[token]">) {
  return (
    <div className="shell py-10 lg:py-14">
      <Suspense
        fallback={
          <div aria-hidden className="space-y-6">
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-72" />
          </div>
        }
      >
        <Order params={params} />
      </Suspense>
    </div>
  );
}

async function Order({ params }: Pick<PageProps<"/order/[token]">, "params">) {
  const order = await getOrderByToken((await params).token);
  if (!order) notFound();

  return (
    <>
      <header className="mb-12 space-y-3">
        <h1 className="display text-4xl sm:text-5xl">{headline[order.status]}</h1>
        <p className="max-w-prose text-muted-foreground">
          Order {order.number}.{" "}
          {order.status === "pending" &&
            "Bookmark this page to check on it later."}
        </p>
      </header>
      <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        <OrderItems items={order.order_items} totals={order} />
        <div className="space-y-10">
          <section className="space-y-4">
            <h2 className="font-semibold">Progress</h2>
            <OrderTimeline events={order.order_events} />
          </section>
          <section className="space-y-4">
            <h2 className="font-semibold">Delivering to</h2>
            <OrderContact order={order} />
          </section>
          {store.isDemo && <DemoNote />}
          <p className="text-sm text-muted-foreground">
            Something wrong? Write to{" "}
            <a href={`mailto:${store.email}`} className="underline underline-offset-4">{store.email}</a> with the order number.
          </p>
        </div>
      </div>
    </>
  );
}
