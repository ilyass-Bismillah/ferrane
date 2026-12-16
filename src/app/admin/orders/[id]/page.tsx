import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderEditor } from "@/components/admin/order-editor";
import { WhenReady } from "@/components/admin/when-ready";
import { Skeleton } from "@/components/ui/skeleton";

type Props = PageProps<"/admin/orders/[id]">;

export const metadata: Metadata = { title: "Order, admin" };

export default function AdminOrderPage({ params }: Props) {
  return <Suspense fallback={<Skeleton className="h-96" />}><Order params={params} /></Suspense>;
}

const Order = async ({ params }: Pick<Props, "params">) => <WhenReady><OrderEditor id={(await params).id} /></WhenReady>;
