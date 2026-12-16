import type { ReactNode } from "react";
import { AddressText } from "@/components/address-text";
import { PAYMENT_LABEL } from "@/lib/order-status";
import type { Order } from "@/lib/types";

/** Who, where and how it is paid. Shown to the customer and in /admin. */
export function OrderFacts({ order }: { order: Order }) {
  return (
    <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
      <Fact term="Delivery address"><AddressText address={order.address} /></Fact>
      <Fact term="Billing address">{order.billing ? <AddressText address={order.billing} /> : "Same as delivery"}</Fact>
      <Fact term="Email"><span className="break-all">{order.email}</span></Fact>
      <Fact term="Payment">{PAYMENT_LABEL[order.payment]}</Fact>
      {order.note && <Fact term="Note for the courier"><span className="whitespace-pre-line">{order.note}</span></Fact>}
    </dl>
  );
}

const Fact = ({ term, children }: { term: string; children: ReactNode }) => (
  <div>
    <dt className="mb-1 font-semibold">{term}</dt>
    <dd className="text-muted-foreground">{children}</dd>
  </div>
);
