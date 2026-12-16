import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { siteUrl } from "@/lib/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages = ["", "/shop", "/compare", "/shipping", "/returns", "/faq", "/about"];
  return [...pages, ...PRODUCTS.map(({ slug }) => `/shop/${slug}`)].map((path) => ({ url: base + path }));
}
