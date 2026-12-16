"use server";

import { updateTag } from "next/cache";
import { CATALOG_TAG } from "@/data/catalog";
import { createSessionClient } from "@/lib/supabase/server";
import { fieldErrors, placeOrderSchema } from "@/lib/validation";

/** `reason` is set when the cart on screen is out of date and should reload. */
export type PlaceOrderResult =
  | { ok: true; token: string }
  | { ok: false; message: string; errors?: Record<string, string>; reason?: "stock" | "total" };

function stockMessage(details: string | null): string {
  try {
    const { product, variant, available } = JSON.parse(details ?? "");
    return available > 0
      ? `Only ${available} of ${product}, ${variant} left. Lower the quantity and try again.`
      : `${product}, ${variant} has just sold out. Remove it to continue.`;
  } catch {
    return "A product in your cart no longer has enough stock.";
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
    p_country: order.country,
    p_full_name: order.fullName,
    p_email: order.email,
    p_phone: order.phone,
    p_address: order.address,
    p_city: order.city,
    p_region: order.region,
    p_postal_code: order.postalCode,
    p_note: order.note,
    p_expected_total: order.expectedTotal,
  });

  // Also after a stock error: it means the cached catalogue is behind.
  updateTag(CATALOG_TAG);

  if (error) {
    switch (error.message) {
      case "INSUFFICIENT_STOCK":
        return { ok: false, message: stockMessage(error.details), reason: "stock" };
      case "ITEM_UNAVAILABLE":
        return { ok: false, message: "A product in your cart is no longer sold. Remove it to continue.", reason: "stock" };
      case "TOTAL_CHANGED":
        return { ok: false, message: "A price changed while you were here. Check the new total and place the order again.", reason: "total" };
      case "INVALID_COUNTRY":
        return { ok: false, message: "We do not deliver to that country.", errors: { country: "Choose another country" } };
      case "REGION_REQUIRED":
        return { ok: false, message: "Check the highlighted fields.", errors: { region: "State, province or region is required" } };
      case "POSTAL_CODE_REQUIRED":
        return { ok: false, message: "Check the highlighted fields.", errors: { postalCode: "Postal code is required" } };
      default:
        console.error("place_order failed", error.code, error.message);
        return { ok: false, message: "The order did not go through and nothing was reserved. Try again." };
    }
  }

  return { ok: true, token };
}
