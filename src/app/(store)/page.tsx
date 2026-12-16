import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { Hero } from "@/components/home/hero";
import { DeliveryPanel } from "@/components/market/delivery";
import { ProductCard } from "@/components/product-card";
import { store } from "@/config/store";
import { getCatalog, getCollections, getCountries } from "@/data/catalog";

export default async function HomePage() {
  const [products, collections, countries] = await Promise.all([getCatalog(), getCollections(), getCountries()]);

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

  return (
    <>
      <Hero products={(featured.length > 0 ? featured : products).slice(0, 6)} title={store.headline} />

      <div className="shell space-y-24 py-20 lg:space-y-32 lg:py-28">
        {collections.map((collection) => {
          const items = products.filter((product) => product.collection.slug === collection.slug).slice(0, 3);
          if (items.length === 0) return null;
          return (
            <section key={collection.id}>
              <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
                <div className="space-y-2">
                  <h2 className="display text-4xl sm:text-5xl">{collection.name}</h2>
                  <p className="text-lg text-muted-foreground">{collection.description}</p>
                </div>
                <Link href={`/shop?collection=${collection.slug}`} className="py-2 font-medium underline underline-offset-4 hover:decoration-2">
                  Shop {collection.name.toLowerCase()}
                </Link>
              </div>
              <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            </section>
          );
        })}

        <section id="delivery" className="grid gap-10 rounded-2xl bg-muted p-6 sm:p-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:p-16">
          <div className="space-y-4">
            <h2 className="display text-4xl sm:text-5xl">We deliver to {countries.length} countries</h2>
            <p className="max-w-sm text-lg text-muted-foreground">
              Choose yours and the whole shop follows: currency, delivery and the plug in the box.
            </p>
          </div>
          <DeliveryPanel />
        </section>
      </div>
    </>
  );
}
