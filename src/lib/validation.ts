import { z } from "zod";
import { isPhotoUrl } from "@/lib/photos";

const uuid = z.guid();
export const isUuid = (value: string) => uuid.safeParse(value).success;

const text = (label: string, min: number, max: number) =>
  z.string().trim()
    .min(min, min === 1 ? `${label} is required` : `${label} needs at least ${min} characters`)
    .max(max, `${label} is limited to ${max} characters`);

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
const phone = z.string().trim()
  .regex(/^\+?[\d\s().-]{8,20}$/, "Enter a phone number, with the country code if you can");

/** Units of one finish in a single order. `place_order` enforces the same limit. */
export const MAX_QUANTITY = 20;

export const checkoutSchema = z.object({
  fullName: text("Name", 2, 120),
  email,
  phone,
  address: text("Address", 5, 300),
  city: text("City", 2, 80),
  country: z.string().regex(/^[A-Z]{2}$/, "Choose a country"),
  region: z.string().trim().max(80, "Region is limited to 80 characters"),
  postalCode: z.string().trim().max(16, "Postal code is limited to 16 characters"),
  note: z.string().trim().max(500, "Keep the note under 500 characters"),
});

/** Not every country has postal codes, and only some addresses need a region. */
export function addressErrors(
  address: { region: string; postalCode: string },
  country: { needs_region: boolean; needs_postal_code: boolean },
): Record<string, string> {
  return {
    ...(country.needs_region && !address.region && { region: "State, province or region is required" }),
    ...(country.needs_postal_code && !address.postalCode && { postalCode: "Postal code is required" }),
  };
}

export const placeOrderSchema = checkoutSchema.extend({
  idempotencyKey: uuid,
  items: z.array(z.object({
    variantId: uuid,
    quantity: z.int().min(1).max(MAX_QUANTITY),
  })).min(1, "Your cart is empty").max(30, "An order is limited to 30 different products"),
  /** The total on screen, so nobody is charged an amount they did not see. */
  expectedTotal: z.int().min(0),
});

const password = z.string().min(8, "Use at least 8 characters").max(72, "Use at most 72 characters");

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});
export const signUpSchema = z.object({ fullName: text("Name", 2, 120), email, password });
export const resetSchema = z.object({ email });
export const newPasswordSchema = z.object({ password });

export const profileSchema = z.object({
  fullName: text("Name", 2, 120),
  phone: z.union([z.literal(""), phone]),
});

const price = z.number("Enter a price").min(0.01, "Enter a price").max(1_000_000, "That is too large");
const hex = z.string().toLowerCase().regex(/^#[0-9a-f]{6}$/, "Use a colour like #2f5fa8");

export const productSchema = z.object({
  id: uuid.nullable(),
  collectionId: z.guid("Choose a collection"),
  name: text("Name", 2, 80),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  description: z.string().trim().max(1000, "Keep it under 1000 characters"),
  summary: text("Summary", 2, 80),
  hasPlug: z.boolean(),
  specs: z.array(z.object({ label: text("Label", 1, 40), value: text("Value", 1, 80) })).max(20, "At most 20 specs"),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  variants: z.array(z.object({
    id: uuid.nullable(),
    sku: z.string().trim().toUpperCase().min(3, "At least 3 characters").max(40, "At most 40 characters"),
    name: text("Name", 2, 60),
    colorFamily: z.enum(["black", "white", "grey", "blue", "green", "red", "yellow"]),
    swatch: hex,
    photos: z.array(z.string().trim().refine(isPhotoUrl, "Use a link from images.unsplash.com or your Supabase Storage"))
      .min(1, "Add at least one photo").max(6, "At most 6 photos"),
    prices: z.object({ USD: price, EUR: price, GBP: price }),
    stock: z.int("Whole units").min(0, "Cannot be negative").max(1_000_000, "That is too large"),
    stockSeen: z.int(),
    isActive: z.boolean(),
  })).min(1, "Add at least one finish").max(20, "At most 20 finishes"),
});
export type ProductInput = z.input<typeof productSchema>;

/** First message per field, keyed by path ("variants.0.sku"). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) result[issue.path.join(".")] ??= issue.message;
  return result;
}
