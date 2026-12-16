import type { ComponentProps } from "react";
import { tileUrl, type Grout, type TilePattern, type TileView } from "@/lib/tiles/render";
import { cn } from "@/lib/utils";

type Props = Omit<ComponentProps<"img">, "src" | "alt"> & {
  pattern: TilePattern;
  palette: readonly string[];
  /** Leave empty when the name is already written next to the picture. */
  alt: string;
  view?: TileView;
  grout?: Grout;
};

export function TileImage({ pattern, palette, alt, view = "card", grout, className, ...props }: Props) {
  return (
    // next/image cannot improve a generated SVG that is already cached for good.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={tileUrl(pattern, palette, { view, grout })}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={cn("size-full bg-muted object-cover", className)}
      {...props}
    />
  );
}
