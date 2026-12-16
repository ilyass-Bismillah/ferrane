import type { MetadataRoute } from "next";
import { getCatalog } from "@/data/catalog";
import { siteUrl } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getCatalog();
  const base = siteUrl();
  return [
    { url: base },
    { url: `${base}/shop` },
    { url: `${base}/compare` },
    ...products.map((product) => ({ url: `${base}/shop/${product.slug}` })),
  ];
}
