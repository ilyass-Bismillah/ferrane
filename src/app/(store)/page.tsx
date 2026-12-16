import Link from "next/link";
import { HeroWall } from "@/components/home/hero-wall";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import { store } from "@/config/store";
import { getCatalog, getCollections, getShippingZones } from "@/data/catalog";
import { formatMoney } from "@/lib/format";

export default async function HomePage() {
  const [products, collections, zones] = await Promise.all([getCatalog(), getCollections(), getShippingZones()]);

  if (products.length === 0) {
    return (
      <div className="shell py-16">
        <EmptyState title="The shelves are empty">
          No products are published yet. Run the seed file or add one from the admin area.
        </EmptyState>
      </div>
    );
  }

  const featured = products.filter((product) => product.is_featured);
  // Opens on the richest pattern rather than the alphabetically first one.
  const hero = (featured.length > 0 ? featured : products)
    .toSorted((a, b) => b.variants[0].palette.length - a.variants[0].palette.length)
    .slice(0, 6);

  return (
    <>
      <HeroWall products={hero} title={`${store.tagline}.`} />

      <div className="shell divide-y">
        {collections.map((collection) => {
          const items = products.filter((product) => product.collection.slug === collection.slug).slice(0, 3);
          if (items.length === 0) return null;
          return (
            <section key={collection.id} className="grid gap-8 py-16 lg:grid-cols-4 lg:gap-6 lg:py-24">
              <div className="space-y-3 lg:pr-8">
                <h2 className="display text-3xl">{collection.name}</h2>
                <p className="max-w-sm text-muted-foreground">{collection.description}</p>
                <Link
                  href={`/shop?collection=${collection.slug}`}
                  className="inline-block py-2 font-medium text-primary underline underline-offset-4 hover:decoration-2"
                >
                  All {collection.name.toLowerCase()}
                </Link>
              </div>
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-3 lg:col-span-3">
                {items.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            </section>
          );
        })}

        <section id="delivery" className="grid gap-8 py-16 lg:grid-cols-4 lg:gap-6 lg:py-24">
          <div className="space-y-3 lg:pr-8">
            <h2 className="display text-3xl">Delivery</h2>
            <p className="max-w-sm text-muted-foreground">
              Tiles travel by van on a pallet. We call to confirm, then you pay the driver in cash.
            </p>
          </div>
          <dl className="border-t lg:col-span-3">
            {zones.map((zone) => (
              <div key={zone.id} className="grid gap-1 border-b py-5 sm:grid-cols-[1.4fr_1fr_1.2fr] sm:gap-6">
                <dt>
                  <span className="font-semibold">{zone.name}</span>
                  <span className="block text-sm text-muted-foreground">{zone.cities}</span>
                </dt>
                <dd>{zone.eta_days}</dd>
                <dd className="tabular-nums sm:text-right">
                  {formatMoney(zone.fee_cents)}
                  {zone.free_over_cents !== null && (
                    <span className="block text-sm text-muted-foreground">Free over {formatMoney(zone.free_over_cents)}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
