import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/actions/auth";
import { ProfileForm } from "@/components/account/profile-form";
import { EmptyState } from "@/components/empty-state";
import { StatusBadge } from "@/components/order/status-badge";
import { SubmitButton } from "@/components/submit-button";
import { ProductImage } from "@/components/product-image";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getMyOrders } from "@/data/orders";
import { requireViewer } from "@/data/session";
import { formatDate } from "@/lib/format";
import { formatMoney } from "@/lib/money";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default function AccountPage() {
  return (
    <div className="shell py-10 lg:py-14">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-4xl sm:text-5xl">Your account</h1>
        <form action={signOut}>
          <SubmitButton variant="outline" pendingLabel="Signing out…">Sign out</SubmitButton>
        </form>
      </div>
      <div className="grid gap-14 lg:grid-cols-[1.8fr_1fr] lg:gap-20">
        <section>
          <h2 className="mb-5 text-xl font-semibold">Orders</h2>
          <Suspense fallback={<Skeleton className="h-64" />}><Orders /></Suspense>
        </section>
        <section>
          <h2 className="mb-5 text-xl font-semibold">Details</h2>
          <Suspense fallback={<Skeleton className="h-56" />}><Details /></Suspense>
        </section>
      </div>
    </div>
  );
}

async function Orders() {
  const orders = await getMyOrders();
  if (orders.length === 0) {
    return (
      <EmptyState title="No orders yet" action={<Button asChild><Link href="/shop">Browse products</Link></Button>}>
        Orders you place while signed in are listed here.
      </EmptyState>
    );
  }
  return (
    <ul className="border-t">
      {orders.map((order) => (
        <li key={order.number} className="relative flex flex-wrap items-center gap-x-5 gap-y-3 border-b py-5 transition-colors hover:bg-muted/60">
          <div className="flex -space-x-3">
            {order.order_items.slice(0, 3).map((item) => (
              <div key={item.id} className="relative size-14 overflow-hidden rounded-lg border-2 border-background">
                <ProductImage photo={item.photo} sizes="56px" alt="" />
              </div>
            ))}
          </div>
          <div className="min-w-0 flex-1 max-sm:basis-44">
            <Link href={`/order/${order.access_token}`} className="font-medium after:absolute after:inset-0">
              Order {order.number}
            </Link>
            <p className="truncate text-sm text-muted-foreground">
              {formatDate(order.created_at)} · {order.order_items.map((item) => item.product_name).join(", ")}
            </p>
          </div>
          <StatusBadge status={order.status} />
          <p className="text-right font-medium max-sm:ml-auto sm:w-28 tabular-nums">{formatMoney(order.total_cents, order.currency)}</p>
        </li>
      ))}
    </ul>
  );
}

async function Details() {
  const viewer = await requireViewer("/account");
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">Signed in as <span className="text-foreground">{viewer.email}</span></p>
      {viewer.isAdmin && (
        <Button variant="outline" asChild><Link href="/admin/orders">Open the admin area</Link></Button>
      )}
      <ProfileForm fullName={viewer.fullName} phone={viewer.phone} />
    </div>
  );
}
