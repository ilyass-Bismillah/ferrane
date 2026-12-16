"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ProductImage } from "@/components/product-image";

export function Gallery({ photos, name }: { photos: string[]; name: string }) {
  const [index, setIndex] = useState(0);
  return (
    <div className="space-y-3 lg:sticky lg:top-24 lg:self-start">
      <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-muted">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <ProductImage
              photo={photos[index]}
              alt={photos.length > 1 ? `${name}, photo ${index + 1} of ${photos.length}` : name}
              sizes="(min-width: 1024px) 55vw, 100vw"
              loading="eager"
              fetchPriority="high"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      {photos.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {photos.map((photo, at) => (
            <button
              key={photo}
              type="button"
              aria-label={`Show photo ${at + 1}`}
              aria-pressed={at === index}
              onClick={() => setIndex(at)}
              className="relative aspect-4/3 w-24 cursor-pointer overflow-hidden rounded-lg outline-2 outline-offset-2 outline-transparent transition-[outline-color] hover:outline-foreground/30 focus-visible:ring-3 focus-visible:ring-ring aria-pressed:outline-foreground"
            >
              <ProductImage photo={photo} alt="" sizes="96px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
