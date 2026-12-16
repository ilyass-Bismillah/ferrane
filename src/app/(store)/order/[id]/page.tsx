import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderPage } from "@/components/order/order-page";
import { Skeleton } from "@/components/ui/skeleton";

type Props = PageProps<"/order/[id]">;

export const metadata: Metadata = { title: "Your order", robots: { index: false } };

export default function Page({ params }: Props) {
  return (
    <div className="shell pt-10 pb-24 lg:pt-14">
      <Suspense fallback={<Skeleton className="h-112" />}><Order params={params} /></Suspense>
    </div>
  );
}

const Order = async ({ params }: Pick<Props, "params">) => <OrderPage id={(await params).id} />;
