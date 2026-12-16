import "server-only";
import { requireAdmin, requireViewer } from "@/data/session";
import type { Tables } from "@/lib/database.types";
import type { OrderStatus } from "@/lib/order-status";
import { createPublicClient } from "@/lib/supabase/public";
import { createSessionClient } from "@/lib/supabase/server";
import { isUuid } from "@/lib/validation";

export type OrderLine = Omit<Tables<"order_items">, "order_id" | "variant_id">;
export type OrderEvent = Pick<Tables<"order_events">, "status" | "created_at">;

/** What anyone holding the order link may see. */
export type PublicOrder = Omit<Tables<"orders">, "id" | "user_id" | "idempotency_key"> & {
  order_items: OrderLine[];
  order_events: OrderEvent[];
};

export async function getOrderByToken(token: string): Promise<PublicOrder | null> {
  if (!isUuid(token)) return null;
  const { data, error } = await createPublicClient().rpc("get_order_by_token", { p_token: token });
  if (error) throw new Error(`Could not load the order: ${error.message}`);
  // The function builds its JSON from the tables this type is derived from.
  return data as unknown as PublicOrder | null;
}

export async function getMyOrders() {
  const viewer = await requireViewer("/account");
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("orders")
    .select("number, access_token, status, currency, total_cents, created_at, order_items(id, product_name, variant_name, photo, quantity)")
    // Admins can read every order, so ownership is spelled out here.
    .eq("user_id", viewer.id)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`Could not load your orders: ${error.message}`);
  return data;
}

export const ORDERS_PER_PAGE = 20;

export async function getOrders({ status, page }: { status: OrderStatus | null; page: number }) {
  await requireAdmin();
  const supabase = await createSessionClient();
  const from = (page - 1) * ORDERS_PER_PAGE;
  let query = supabase
    .from("orders")
    .select("id, number, status, full_name, city, country_name, currency, total_cents, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, from + ORDERS_PER_PAGE - 1);
  if (status) query = query.eq("status", status);

  const { data, error, count } = await query;
  // PGRST103: the page is past the last row, which is an empty page, not a fault.
  if (error && error.code !== "PGRST103") throw new Error(`Could not load orders: ${error.message}`);
  return { orders: data ?? [], total: count ?? 0 };
}

export async function getOrder(id: string) {
  await requireAdmin();
  if (!isUuid(id)) return null;
  const supabase = await createSessionClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), order_events(*)")
    .eq("id", id)
    .order("id", { referencedTable: "order_events" })
    .maybeSingle();
  if (error) throw new Error(`Could not load the order: ${error.message}`);
  return data;
}
