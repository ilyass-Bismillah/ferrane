import Link from "next/link";
import { TileImage } from "@/components/tile-image";
import type { CatalogProduct } from "@/data/catalog";
import { formatMoney } from "@/lib/format";

export function ProductCard({ product, eager = false }: { product: CatalogProduct; eager?: boolean }) {
  const [lead] = product.variants;
  const prices = product.variants.map((variant) => variant.price_cents);
  const from = Math.min(...prices);
  const soldOut = product.variants.every((variant) => variant.stock === 0);

  return (
    <article className="group relative">
      <div className="relative aspect-4/5 overflow-hidden">
        <TileImage
          pattern={product.pattern}
          palette={lead.palette}
          alt=""
          loading={eager ? "eager" : "lazy"}
          className="transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
        />
        {soldOut && <span className="absolute top-0 left-0 bg-background px-3 py-1.5 text-sm font-medium">Sold out</span>}
      </div>
      <div className="flex items-start justify-between gap-3 pt-3">
        <div>
          <h3 className="font-semibold">
            <Link href={`/shop/${product.slug}?glaze=${lead.sku}`} className="after:absolute after:inset-0">
              {product.name}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">{product.tile_size}</p>
        </div>
        <p className="shrink-0 text-right tabular-nums">
          {Math.max(...prices) > from && <span className="text-sm text-muted-foreground">from </span>}
          {formatMoney(from)}
        </p>
      </div>
      <ul className="mt-2.5 flex gap-1" aria-label="Glazes">
        {product.variants.map((variant) => (
          <li key={variant.id} title={variant.name} className="flex h-3.5 w-7 overflow-hidden">
            <span className="sr-only">{variant.name}</span>
            {variant.palette.map((colour, index) => (
              <span key={index} className="flex-1" style={{ backgroundColor: colour }} />
            ))}
          </li>
        ))}
      </ul>
    </article>
  );
}
