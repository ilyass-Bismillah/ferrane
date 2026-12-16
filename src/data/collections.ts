import type { Category, Collection } from "@/lib/types";

export const COLLECTIONS: Collection[] = [
  { slug: "audio", name: "Audio", description: "Headphones, earbuds and speakers." },
  { slug: "desk", name: "Desk", description: "Keyboards, mice, monitors and a webcam." },
  { slug: "power", name: "Power", description: "Chargers, cables and a power bank." },
];

/** In the order of the header menu. Slugs differ from those of the collections. */
export const CATEGORIES: Category[] = [
  { slug: "headphones", name: "Headphones", collection: "audio", description: "Over-ear, wireless or on a cable." },
  { slug: "earbuds", name: "Earbuds", collection: "audio", description: "Small, with a case that charges them." },
  { slug: "speakers", name: "Speakers", collection: "audio", description: "One for the room, one for the bag." },
  { slug: "keyboards", name: "Keyboards", collection: "desk", description: "Mechanical and compact." },
  { slug: "mice", name: "Mice", collection: "desk", description: "Quiet for work, light for games." },
  { slug: "monitors", name: "Monitors", collection: "desk", description: "27-inch 4K or 34-inch ultrawide." },
  { slug: "webcams", name: "Webcams", collection: "desk", description: "For the top of your screen." },
  { slug: "chargers", name: "Chargers", collection: "power", description: "With the plug your country uses." },
  { slug: "cables", name: "Cables and hubs", collection: "power", description: "To charge and connect more at once." },
  { slug: "power-banks", name: "Power banks", collection: "power", description: "For the days without a socket." },
];

export const categoriesIn = (collection: string) => CATEGORIES.filter((category) => category.collection === collection);
export const categoryName = (slug: string) => CATEGORIES.find((category) => category.slug === slug)?.name ?? slug;
/** Slug of the collection a category belongs to. */
export const collectionOf = (category: string) => CATEGORIES.find(({ slug }) => slug === category)?.collection ?? null;
