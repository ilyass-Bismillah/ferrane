import { z } from "zod";
import { isPhotoUrl } from "@/lib/photos";
import type { Address, Country } from "@/lib/types";

const text = (label: string, min: number, max: number) =>
  z.string().trim()
    .min(min, min === 1 ? `${label} is required` : `${label} needs at least ${min} characters`)
    .max(max, `${label} is limited to ${max} characters`);

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
const phone = z.string().trim()
  .regex(/^\+?[\d\s().-]{8,20}$/, "Enter a phone number, with the country code if you can");

/** Units of one finish in a single order. */
export const MAX_QUANTITY = 20;

export const emailSchema = z.object({ email });

export const addressSchema = z.object({
  full_name: text("Name", 2, 120),
  phone,
  address: text("Address", 5, 200),
  address_extra: z.string().trim().max(100, "Keep it under 100 characters"),
  city: text("City", 2, 80),
  region: z.string().trim().max(80, "Region is limited to 80 characters"),
  postal_code: z.string().trim().max(16, "Postal code is limited to 16 characters"),
  country: z.string().regex(/^[A-Z]{2}$/, "Choose a country"),
});

type Checked<T> = { data: T; errors: null } | { data: null; errors: Record<string, string> };

/** Not every country has postal codes, and only some addresses need a region. */
export function checkAddress(
  values: Address,
  country: Pick<Country, "needs_region" | "needs_postal_code">,
): Checked<Address> {
  const parsed = addressSchema.safeParse(values);
  const errors = {
    ...(!parsed.success && fieldErrors(parsed.error)),
    ...(country.needs_region && !values.region.trim() && { region: "State, province or region is required" }),
    ...(country.needs_postal_code && !values.postal_code.trim() && { postal_code: "Postal code is required" }),
  };
  return parsed.success && Object.keys(errors).length === 0
    ? { data: parsed.data, errors: null }
    : { data: null, errors };
}

export const signUpSchema = z.object({ full_name: text("Name", 2, 120), email });
export const profileSchema = signUpSchema.extend({ phone: z.union([z.literal(""), phone]) });

export const reviewSchema = z.object({
  rating: z.int().min(1, "Choose a rating").max(5),
  author: text("Name", 2, 60),
  title: text("Title", 2, 80),
  body: text("Review", 10, 1000),
});

const price = z.number("Enter a price").min(0.01, "Enter a price").max(1_000_000, "That is too large");
const lines = (label: string) => z.array(text(label, 1, 120)).max(10, "At most 10 lines");

export const productSchema = z.object({
  category: z.string().min(1, "Choose a category"),
  name: text("Name", 2, 80),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  description: z.string().trim().max(1000, "Keep it under 1000 characters"),
  summary: text("Summary", 2, 80),
  highlights: lines("Highlight"),
  in_box: lines("Item"),
  has_plug: z.boolean(),
  specs: z.array(z.object({ label: text("Label", 1, 40), value: text("Value", 1, 80) })).max(20, "At most 20 specs"),
  is_active: z.boolean(),
  is_featured: z.boolean(),
  variants: z.array(z.object({
    id: z.string(),
    sku: z.string().trim().toUpperCase().min(3, "At least 3 characters").max(40, "At most 40 characters"),
    name: text("Name", 2, 60),
    color_family: z.enum(["black", "white", "grey", "blue", "green", "red", "yellow"]),
    swatch: z.string().toLowerCase().regex(/^#[0-9a-f]{6}$/, "Use a colour like #2f5fa8"),
    photos: z.array(z.string().trim().refine(isPhotoUrl, "Use a link from images.unsplash.com"))
      .min(1, "Add at least one photo").max(6, "At most 6 photos"),
    prices: z.object({ USD: price, EUR: price, GBP: price }),
    stock: z.int("Whole units").min(0, "Cannot be negative").max(1_000_000, "That is too large"),
    is_active: z.boolean(),
  })).min(1, "Add at least one finish").max(20, "At most 20 finishes"),
});

/** First message per field, keyed by path ("variants.0.sku"). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) result[issue.path.join(".")] ??= issue.message;
  return result;
}
