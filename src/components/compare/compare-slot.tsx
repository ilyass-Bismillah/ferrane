"use client";

import { ChevronDownIcon, XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { compareHref } from "@/lib/compare";

type Props = {
  index: number;
  /** Products being compared, in column order. The URL holds the same list. */
  slugs: string[];
  options: { slug: string; name: string; collection: string }[];
};

export function CompareSlot({ index, slugs, options }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const current = slugs[index] ?? "";
  const collections = [...new Set(options.map((option) => option.collection))];

  const go = (next: string[]) =>
    startTransition(() => router.replace(compareHref(next), { scroll: false }));

  return (
    <div className="flex gap-1 max-sm:flex-col">
      <div className="relative min-w-0 sm:flex-1">
        <select
          aria-label={current ? `Product ${index + 1}` : "Add a product"}
          value={current}
          disabled={isPending}
          onChange={(event) => go(Object.assign([...slugs], { [index]: event.target.value }))}
          className="h-11 w-full appearance-none truncate rounded-lg border border-input bg-card pr-8 pl-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60 md:text-sm"
        >
          {!current && <option value="" disabled>Choose</option>}
          {collections.map((collection) => (
            <optgroup key={collection} label={collection}>
              {options
                .filter((option) => option.collection === collection)
                .map((option) => (
                  <option key={option.slug} value={option.slug} disabled={option.slug !== current && slugs.includes(option.slug)}>
                    {option.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
      {current && (
        <Button
          variant="ghost"
          size="icon-lg"
          className="max-sm:w-full"
          disabled={isPending}
          aria-label={`Remove ${options.find((option) => option.slug === current)?.name}`}
          onClick={() => go(slugs.filter((slug) => slug !== current))}
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}
