import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { ProductConfigurator, ProductConfiguratorFallback } from "@/components/product/product-configurator";
import { Skeleton } from "@/components/ui/skeleton";
import { getCatalog, getProduct } from "@/data/catalog";

type Props = PageProps<"/shop/[slug]">;

export async function generateStaticParams() {
  const products = await getCatalog();
  // Cache Components needs at least one entry, even when the shop is empty.
  return products.length > 0 ? products.map(({ slug }) => ({ slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.name,
    description: `${product.summary}. ${product.description}`,
    openGraph: { images: product.variants[0].photos.slice(0, 1) },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="shell py-6 sm:py-10">
      <Suspense fallback={<ProductSkeleton />}>
        <Product params={params} />
      </Suspense>
    </div>
  );
}

async function Product({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const catalog = await getCatalog();
  const product = catalog.find((candidate) => candidate.slug === slug);
  if (!product) notFound();

  // Same collection first, then the rest of the shop.
  const related = (candidate: typeof product) => Number(candidate.collection.slug === product.collection.slug);
  const others = catalog
    .filter((candidate) => candidate.id !== product.id)
    .toSorted((a, b) => related(b) - related(a))
    .slice(0, 3);

  return (
    <>
      <Suspense fallback={<ProductConfiguratorFallback product={product} />}>
        <ProductConfigurator product={product} />
      </Suspense>
      {others.length > 0 && (
        <section className="mt-24 border-t pt-12 pb-16">
          <h2 className="display mb-8 text-2xl">Goes well with</h2>
          <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-3">
            {others.map((other, index) => (
              <div key={other.id} className={index === 2 ? "max-lg:hidden" : undefined}>
                <ProductCard product={other} />
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function ProductSkeleton() {
  return (
    <div aria-hidden className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
      <Skeleton className="aspect-4/3 rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-24" />
        <Skeleton className="h-14 w-1/2" />
        <Skeleton className="h-52" />
      </div>
    </div>
  );
}
