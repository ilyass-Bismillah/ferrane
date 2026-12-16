import { GROUTS, TILE_VIEWS, isTilePattern, renderTiles, type Grout, type TileView } from "@/lib/tiles/render";

const PALETTE = /^[0-9a-f]{6}(-[0-9a-f]{6}){0,3}$/;

/** Product images. The URL fully describes the picture, so it never goes stale. */
export async function GET(request: Request, { params }: RouteContext<"/tiles/[pattern]/[palette]">) {
  const { pattern, palette } = await params;
  const query = new URL(request.url).searchParams;
  const view = query.get("view") ?? "card";
  const grout = query.get("grout") ?? "light";

  if (
    !isTilePattern(pattern) || !PALETTE.test(palette) ||
    !Object.hasOwn(TILE_VIEWS, view) || !Object.hasOwn(GROUTS, grout)
  ) {
    return new Response("Not found", { status: 404 });
  }

  const svg = renderTiles(pattern, palette.split("-").map((hex) => `#${hex}`), {
    view: view as TileView,
    grout: grout as Grout,
  });
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
