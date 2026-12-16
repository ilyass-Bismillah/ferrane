import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductPageFallback, ProductPageView, ProductSkeleton } from "@/components/product/product-view";
import { PRODUCTS } from "@/data/products";

type Props = PageProps<"/shop/[slug]">;

export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = PRODUCTS.find((candidate) => candidate.slug === slug);
  // Products added in /admin live in one browser, so there is nothing to index.
  if (!product) return { title: "Product", robots: { index: false } };
  return {
    title: product.name,
    description: `${product.summary}. ${product.description}`,
    openGraph: { images: product.variants[0].photos.slice(0, 1) },
  };
}

export default function ProductPage({ params }: Props) {
  return (
    <div className="shell pt-6 pb-24">
      <Suspense fallback={<ProductSkeleton />}><Product params={params} /></Suspense>
    </div>
  );
}

async function Product({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  return (
    <Suspense fallback={<ProductPageFallback slug={slug} />}>
      <ProductPageView slug={slug} />
    </Suspense>
  );
}
