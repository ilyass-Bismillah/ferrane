"use server";

import { refresh, updateTag } from "next/cache";
import { CATALOG_TAG } from "@/data/catalog";
import { requireAdmin } from "@/data/session";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";
import { createSessionClient } from "@/lib/supabase/server";
import { fieldErrors, isUuid, productSchema, type ProductInput } from "@/lib/validation";

export type ActionResult = { ok: true } | { ok: false; message: string; errors?: Record<string, string> };

export async function setOrderStatus(orderId: string, status: OrderStatus): Promise<ActionResult> {
  await requireAdmin();
  if (!isUuid(orderId) || !ORDER_STATUSES.includes(status)) {
    return { ok: false, message: "That change is not valid." };
  }

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("set_order_status", { p_order_id: orderId, p_status: status });
  if (error) {
    refresh();
    return {
      ok: false,
      message:
        error.message === "INVALID_TRANSITION"
          ? "Someone already moved this order on. Showing its current status."
          : "The status was not changed. Try again.",
    };
  }
  // Cancelling returns boxes to stock.
  if (status === "cancelled") updateTag(CATALOG_TAG);
  refresh();
  return { ok: true };
}

export async function saveProduct(input: ProductInput): Promise<ActionResult> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }
  const product = parsed.data;

  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("save_product", {
    p_product: {
      id: product.id,
      collection_id: product.collectionId,
      slug: product.slug,
      name: product.name,
      description: product.description,
      pattern: product.pattern,
      tile_size: product.tileSize,
      thickness_mm: product.thicknessMm,
      pieces_per_box: product.piecesPerBox,
      box_m2: product.boxM2,
      is_active: product.isActive,
      is_featured: product.isFeatured,
    },
    p_variants: product.variants.map((variant, index) => ({
      id: variant.id,
      sku: variant.sku,
      name: variant.name,
      color_family: variant.colorFamily,
      palette: variant.palette,
      price_cents: Math.round(variant.price * 100),
      stock: variant.stock,
      stock_seen: variant.stockSeen,
      is_active: variant.isActive,
      position: index + 1,
    })),
  });

  if (error) {
    if (error.code === "23505") {
      return error.message.includes("slug")
        ? { ok: false, message: "That web address is taken.", errors: { slug: "Already used by another product" } }
        : { ok: false, message: "Two glazes share a SKU. Each needs its own." };
    }
    console.error("save_product failed", error.code, error.message);
    return { ok: false, message: "The product was not saved. Try again." };
  }

  updateTag(CATALOG_TAG);
  return { ok: true };
}
