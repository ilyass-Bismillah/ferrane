"use server";

import { updateTag } from "next/cache";
import { CATALOG_TAG } from "@/data/catalog";
import { boxes } from "@/lib/format";
import { createSessionClient } from "@/lib/supabase/server";
import { fieldErrors, placeOrderSchema } from "@/lib/validation";

export type PlaceOrderResult =
  | { ok: true; token: string }
  | { ok: false; message: string; errors?: Record<string, string>; cartChanged?: boolean };

function stockMessage(details: string | null): string {
  try {
    const { product, variant, available } = JSON.parse(details ?? "");
    return available > 0
      ? `Only ${boxes(available)} of ${product}, ${variant} left. Lower the quantity and try again.`
      : `${product}, ${variant} has just sold out. Remove it to continue.`;
  } catch {
    return "One of the tiles in your cart no longer has enough stock.";
  }
}

/** Takes ids and quantities only. The database decides what they cost. */
export async function placeOrder(input: unknown): Promise<PlaceOrderResult> {
  const parsed = placeOrderSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }
  const order = parsed.data;

  // Session client, so a signed-in buyer's order is attached to their account.
  const supabase = await createSessionClient();
  const { data: token, error } = await supabase.rpc("place_order", {
    p_idempotency_key: order.idempotencyKey,
    p_items: order.items.map((item) => ({ variant_id: item.variantId, quantity: item.quantity })),
    p_zone_id: order.zoneId,
    p_full_name: order.fullName,
    p_email: order.email,
    p_phone: order.phone,
    p_address: order.address,
    p_city: order.city,
    p_note: order.note,
  });

  // Also after a stock error: it means the cached catalogue is behind.
  updateTag(CATALOG_TAG);

  if (error) {
    switch (error.message) {
      case "INSUFFICIENT_STOCK":
        return { ok: false, message: stockMessage(error.details), cartChanged: true };
      case "ITEM_UNAVAILABLE":
        return { ok: false, message: "A tile in your cart is no longer sold. Remove it to continue.", cartChanged: true };
      case "INVALID_ZONE":
        return { ok: false, message: "Choose a delivery zone.", errors: { zoneId: "Choose a delivery zone" } };
      default:
        console.error("place_order failed", error.code, error.message);
        return { ok: false, message: "The order did not go through and nothing was reserved. Try again." };
    }
  }

  return { ok: true, token };
}
