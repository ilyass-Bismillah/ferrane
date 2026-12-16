"use client";

import { ArrowRightIcon, PauseIcon, PlayIcon } from "lucide-react";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Price } from "@/components/market/price";
import { ProductImage } from "@/components/product-image";
import { store } from "@/config/store";
import { SLIDES } from "@/data/hero";
import { lowestPrices } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useCatalog } from "@/stores/catalog";

/** The whole width takes the colour of the photo. Moves on by itself until someone picks a slide. */
export function Hero() {
  const catalog = useCatalog();
  // A slide leaves with its product: hidden in /admin, or sold out.
  const slides = SLIDES.flatMap((slide) => {
    const product = catalog.find(({ slug }) => slug === slide.product);
    return product?.variants.some(({ stock }) => stock > 0) ? [{ ...slide, product }] : [];
  });
  const [chosen, setChosen] = useState(0);
  const [isPlaying, setPlaying] = useState(true);
  if (slides.length === 0) return null;

  const index = chosen % slides.length;
  const { color, isDark } = slides[index];

  return (
    <section
      aria-label="Featured products"
      style={{ "--stage": color, "--ink": isDark ? "#ffffff" : "#15171a" } as CSSProperties}
      className="group/stage relative isolate overflow-hidden bg-(--stage) text-(--ink) transition-colors duration-700 motion-reduce:transition-none"
    >
      <h1 className="sr-only">{store.name}: {store.tagline}</h1>
      <div className="absolute -z-10 max-md:inset-x-0 max-md:bottom-16 max-md:aspect-4/3 md:inset-y-0 md:right-[max(0px,(100%-96rem)/2)] md:aspect-4/3">
        {slides.map((slide, position) => (
          <div
            key={slide.product.id}
            aria-hidden={position !== index}
            className={cn(
              "absolute inset-0 transition-[opacity,scale] duration-700 ease-out motion-reduce:transition-none",
              "max-md:mask-[linear-gradient(to_bottom,transparent,black_22%,black_88%,transparent)] md:mask-[linear-gradient(to_right,transparent,black_30%,black_92%,transparent)] 2xl:mask-[linear-gradient(to_right,transparent,black_30%,black_82%,transparent)]",
              position === index ? "opacity-100" : "scale-103 opacity-0",
            )}
          >
            <ProductImage
              photo={slide.product.variants[0].photos[0]}
              alt={`${slide.product.name} in ${slide.product.variants[0].name}`}
              sizes="(min-width: 768px) 60vw, 100vw"
              {...(position === 0 ? { loading: "eager", fetchPriority: "high" } : { loading: "lazy" })}
            />
          </div>
        ))}
      </div>

      <div className="shell flex flex-col md:min-h-[min(78svh,26rem)] lg:min-h-[min(78svh,32rem)] xl:min-h-[min(78svh,40rem)]">
        {/* All texts share one cell, so the page keeps its height when the slide changes. */}
        <div aria-live={isPlaying ? "off" : "polite"} className="grid flex-1 items-center pt-10 max-md:pb-[75vw] md:pb-8">
          {slides.map(({ product, headline }, position) => (
            <div
              key={product.id}
              className={cn(
                "col-start-1 row-start-1 max-w-xl space-y-6 self-start md:w-[46%] md:space-y-8 md:self-center",
                position === index ? "animate-in fade-in slide-in-from-bottom-3 duration-500 motion-reduce:animate-none" : "invisible",
              )}
            >
              <h2 className="display text-5xl md:text-4xl lg:text-6xl xl:text-7xl">{headline}</h2>
              <p className="text-lg">
                <span className="block font-semibold">{product.name}</span>
                {product.summary}
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link
                  href={`/shop/${product.slug}`}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-(--ink) px-7 font-medium text-(--stage) transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--ink)"
                >
                  See {product.name} <ArrowRightIcon aria-hidden className="size-4" />
                </Link>
                <span className="text-xl font-semibold"><Price prices={lowestPrices(product.variants.map(({ prices }) => prices))} /></span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-end gap-3 pb-4 sm:gap-5">
          <div role="group" aria-label="Choose a slide" className="grid flex-1 auto-cols-fr grid-flow-col gap-2 sm:gap-4">
            {slides.map((slide, position) => {
              const isCurrent = position === index;
              return (
                <button
                  key={slide.product.id}
                  type="button"
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => {
                    setChosen(position);
                    setPlaying(false);
                  }}
                  className={cn(
                    "space-y-2 py-2 text-left text-sm font-medium transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-(--ink)",
                    !isCurrent && "opacity-80",
                  )}
                >
                  <span className="block h-0.5 overflow-hidden bg-(--ink)/25">
                    {isCurrent && (
                      <span
                        // Its end is the timer, so pausing the line pauses the slide too.
                        key={String(isPlaying)}
                        onAnimationEnd={() => setChosen((index + 1) % slides.length)}
                        className={cn(
                          "block h-full origin-left bg-(--ink)",
                          isPlaying && "motion-safe:animate-slide group-hover/stage:[animation-play-state:paused] group-has-focus-visible/stage:[animation-play-state:paused]",
                        )}
                      />
                    )}
                  </span>
                  <span className="block truncate">{slide.product.name}</span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-label={isPlaying ? "Pause the slides" : "Play the slides"}
            onClick={() => setPlaying(!isPlaying)}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-(--ink)/40 transition-colors hover:border-(--ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ink) motion-reduce:hidden"
          >
            {isPlaying ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
