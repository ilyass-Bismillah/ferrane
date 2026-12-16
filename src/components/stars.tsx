import { StarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Whole and partial stars. The number is read out instead of five icons. */
export function Stars({ rating, className }: { rating: number; className?: string }) {
  const row = (filled: boolean) => (
    <span className="flex w-max">
      {Array.from({ length: 5 }, (_, index) => (
        <StarIcon key={index} className={cn("size-4", filled ? "fill-signal text-signal" : "fill-secondary text-secondary")} />
      ))}
    </span>
  );
  return (
    <span role="img" aria-label={`${rating.toFixed(1)} out of 5 stars`} className={cn("relative inline-block", className)}>
      {row(false)}
      <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(rating / 5) * 100}%` }}>{row(true)}</span>
    </span>
  );
}
