import type { Plug } from "@/lib/market";
import { cn } from "@/lib/utils";

export const PLUGS: Plug[] = ["A", "C", "G", "I"];

const holes: Record<Plug, string> = {
  A: "M24 23h4v18h-4z M36 23h4v18h-4z",
  C: "M23 28a4 4 0 1 1 0 8a4 4 0 1 1 0-8z M41 28a4 4 0 1 1 0 8a4 4 0 1 1 0-8z",
  G: "M29.500 17h5v12h-5z M16 38h11v5h-11z M37 38h11v5h-11z",
  I: "M19.500 26.500l3.600-2 7 12.200-3.600 2z M44.500 26.500l-3.600-2-7 12.200 3.600 2z M30 41h4v10h-4z",
};

/** The wall socket a plug type fits. */
export function PlugFace({ type, className }: { type: Plug; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden className={cn("size-16", className)}>
      <rect x="2" y="2" width="60" height="60" rx="13" className="fill-card stroke-current" strokeWidth="2.5" />
      {type === "C" && <circle cx="32" cy="32" r="21" fill="none" className="stroke-current" strokeWidth="2" opacity=".35" />}
      <path d={holes[type]} className="fill-current" />
    </svg>
  );
}
