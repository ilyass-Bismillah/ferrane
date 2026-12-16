import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/utils";

type Props = Omit<ImageProps, "src" | "alt" | "fill" | "width" | "height" | "sizes"> & {
  photo: string;
  /** Leave empty when the name is already written next to the picture. */
  alt: string;
  /** How wide the picture is shown, so phones do not load desktop files. */
  sizes: string;
};

/** Fills its parent, which needs a size and `relative`. */
export function ProductImage({ photo, alt, className, ...props }: Props) {
  return <Image src={photo} alt={alt} fill className={cn("object-cover", className)} {...props} />;
}
