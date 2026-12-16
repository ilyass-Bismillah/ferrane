import { z } from "zod";
import { NEXT_STATUS } from "@/lib/order-status";
import { arrivalFor, totalsFor } from "@/lib/pricing";
import type {
  Address, Country, DeliveryMethod, Order, OrderItem, OrderStatus, PaymentMethod, Product, Profile,
} from "@/lib/types";
import { cart, type CartItem } from "@/stores/cart";
import { catalog, findVariant } from "@/stores/catalog";
import { createStore } from "@/stores/local-store";

const isOrder = (value: unknown): value is Order => {
  const order = value as Partial<Order> | null;
  return typeof order?.id === "string" && typeof order.number === "number" && Boolean(order.address)
    && Boolean(order.status && order.status in NEXT_STATUS)
    && Array.isArray(order.items) && Array.isArray(order.events) && Array.isArray(order.arrives);
};
const saved = createStore<Order[]>("halfwave.orders.v1", z.array(z.custom<Order>(isOrder)), []);

/** Newest first. */
export const useOrders = saved.useValue;

/** Guest orders with the same email belong to the profile too. */
export const ordersOf = (orders: Order[], profile: Pick<Profile, "id" | "email">) =>
  orders.filter((order) => order.profile_id === profile.id || (!order.profile_id && order.email === profile.email));

export type Checkout = {
  items: CartItem[];
  promo: string | null;
  country: Country;
  email: string;
  address: Address;
  billing: Address | null;
  method: DeliveryMethod;
  payment: PaymentMethod;
  note: string;
  profileId: string | null;
};

type Built = { ok: true; order: Order } | { ok: false; message: string };

/** Prices the cart from the catalogue and turns it into an order. Saves nothing. */
export function buildOrder(
  checkout: Checkout,
  products: Product[],
  { number, now, id }: { number: number; now: string; id: string },
): Built {
  const { country, method, promo } = checkout;
  if (checkout.items.length === 0) return { ok: false, message: "Your cart is empty." };

  const items: OrderItem[] = [];
  for (const { variantId, quantity } of checkout.items) {
    const found = findVariant(products, variantId);
    if (!found) return { ok: false, message: "A product in your cart is no longer sold. Remove it to continue." };
    const { product, variant } = found;
    const name = `${product.name} in ${variant.name}`;
    if (variant.stock < quantity) {
      return { ok: false, message: variant.stock === 0 ? `${name} has sold out.` : `Only ${variant.stock} left of ${name}.` };
    }
    items.push({
      variant_id: variant.id, slug: product.slug, product_name: product.name, variant_name: variant.name,
      sku: variant.sku, photo: variant.photos[0], plug: product.has_plug ? country.plug : null,
      unit_price: variant.prices[country.currency], quantity,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
  return {
    ok: true,
    order: {
      id, number, profile_id: checkout.profileId, status: "pending",
      events: [{ status: "pending", created_at: now }], created_at: now,
      email: checkout.email, address: checkout.address, billing: checkout.billing, method,
      arrives: arrivalFor(country.zone, method, now), payment: checkout.payment,
      tracking: `HW${String(number * 7919 + 100_000_000).slice(-9)}${country.code}`,
      note: checkout.note.trim(), promo, currency: country.currency,
      ...totalsFor(country, subtotal, { method, promo }), items,
    },
  };
}

export const orders = {
  place(checkout: Omit<Checkout, "items" | "promo">): Built {
    const result = buildOrder({ ...checkout, ...cart.get() }, catalog.visible(), {
      id: crypto.randomUUID(),
      number: Math.max(1000, ...saved.get().map((order) => order.number)) + 1,
      now: new Date().toISOString(),
    });
    if (result.ok) {
      saved.set((current) => [result.order, ...current]);
      catalog.move(result.order.items, 1);
      cart.clear();
    }
    return result;
  },
  /** Returns false when the order cannot go to that status from where it is. */
  setStatus(id: string, status: OrderStatus): boolean {
    const order = saved.get().find((candidate) => candidate.id === id);
    if (!order || !NEXT_STATUS[order.status].includes(status)) return false;
    saved.set((current) => current.map((candidate) =>
      candidate.id === id
        ? { ...candidate, status, events: [...candidate.events, { status, created_at: new Date().toISOString() }] }
        : candidate,
    ));
    if (status === "cancelled") catalog.move(order.items, -1);
    return true;
  },
};
