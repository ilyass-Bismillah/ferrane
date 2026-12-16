import { getCartProducts } from "@/data/cart";
import { isUuid } from "@/lib/validation";

/** Current name, price and stock for the variants held in a visitor's cart. */
export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.get("ids")?.split(",").filter(Boolean) ?? [];
  if (ids.length > 30 || !ids.every(isUuid)) {
    return Response.json({ error: "Invalid ids" }, { status: 400 });
  }
  try {
    return Response.json(await getCartProducts(ids), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Cart unavailable" }, { status: 503 });
  }
}
