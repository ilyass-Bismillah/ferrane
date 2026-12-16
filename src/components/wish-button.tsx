"use client";

import { HeartIcon } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { toggleWish, useWishlist } from "@/stores/lists";

type Props = { slug: string; name: string; className?: string };

export function WishButton({ slug, name, className }: Props) {
  const isSaved = useWishlist().includes(slug);
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={`${name} in wishlist`}
      onClick={() => toast(toggleWish(slug) ? `${name} is on your wishlist` : `${name} is off your wishlist`)}
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full bg-background transition-transform outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-90 motion-reduce:transition-none",
        className,
      )}
    >
      <HeartIcon className={cn("size-5", isSaved && "fill-signal text-signal")} />
    </button>
  );
}
