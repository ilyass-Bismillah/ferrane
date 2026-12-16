import type { DeliveryMethod, OrderStatus, PaymentMethod } from "@/lib/types";

export type { OrderStatus };

/** The path of an order that goes well. */
export const ORDER_STEPS = ["pending", "confirmed", "shipped", "delivered"] as const satisfies OrderStatus[];
export const ORDER_STATUSES: OrderStatus[] = [...ORDER_STEPS, "cancelled"];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: "Received",
  confirmed: "Packed",
  shipped: "On its way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export const METHOD_LABEL: Record<DeliveryMethod, string> = { standard: "Standard", express: "Express" };

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  card: "Test card ending 4242",
  paypal: "PayPal",
  on_delivery: "Pay on delivery",
};
