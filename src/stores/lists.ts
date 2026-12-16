import { z } from "zod";
import { SAMPLE_REVIEWS } from "@/data/reviews";
import type { Review } from "@/lib/types";
import { createStore } from "@/stores/local-store";

const slugs = z.array(z.string());

const wished = createStore<string[]>("halfwave.wishlist.v1", slugs, []);
export const useWishlist = wished.useValue;
/** Returns whether the product is on the list afterwards. */
export function toggleWish(slug: string): boolean {
  const add = !wished.get().includes(slug);
  wished.set((current) => (add ? [slug, ...current] : current.filter((other) => other !== slug)));
  return add;
}

const seen = createStore<string[]>("halfwave.recent.v1", slugs, []);
export const useRecentlyViewed = seen.useValue;
export function markViewed(slug: string) {
  if (seen.get()[0] === slug) return;
  seen.set((current) => [slug, ...current.filter((other) => other !== slug)].slice(0, 9));
}

const written = createStore<Review[]>(
  "halfwave.reviews.v1",
  z.array(z.object({
    id: z.string(), product: z.string(), rating: z.int().min(1).max(5), author: z.string(),
    title: z.string(), body: z.string(), created_at: z.string(), is_sample: z.boolean(),
  })),
  [],
);

export function useReviews(slug: string) {
  const own = written.useValue();
  const reviews = [...own, ...SAMPLE_REVIEWS].filter((review) => review.product === slug);
  const average = reviews.reduce((sum, { rating }) => sum + rating, 0) / (reviews.length || 1);
  return { reviews, average };
}
export const addReview = (review: Omit<Review, "id" | "created_at" | "is_sample">) =>
  written.set((current) => [
    { ...review, id: crypto.randomUUID(), created_at: new Date().toISOString(), is_sample: false }, ...current,
  ]);
export const removeReview = (id: string) => written.set((current) => current.filter((review) => review.id !== id));
