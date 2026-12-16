import { z } from "zod";
import { TILE_PATTERNS } from "@/lib/tiles/render";

const uuid = z.guid();
export const isUuid = (value: string) => uuid.safeParse(value).success;

const text = (label: string, min: number, max: number) =>
  z.string().trim()
    .min(min, min === 1 ? `${label} is required` : `${label} needs at least ${min} characters`)
    .max(max, `${label} is limited to ${max} characters`);

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address"));
const phone = z.string().trim()
  .regex(/^\+?[\d\s().-]{8,20}$/, "Enter a phone number the driver can call");

export const MAX_QUANTITY = 500;

export const checkoutSchema = z.object({
  fullName: text("Name", 2, 120),
  email,
  phone,
  address: text("Address", 5, 300),
  city: text("City", 2, 80),
  zoneId: z.guid("Choose a delivery zone"),
  note: z.string().trim().max(500, "Keep the note under 500 characters"),
});
export type CheckoutFields = z.input<typeof checkoutSchema>;

export const placeOrderSchema = checkoutSchema.extend({
  idempotencyKey: uuid,
  items: z.array(z.object({
    variantId: uuid,
    quantity: z.int().min(1).max(MAX_QUANTITY),
  })).min(1, "Your cart is empty").max(30, "An order is limited to 30 different tiles"),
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

const hex = z.string().toLowerCase().regex(/^#[0-9a-f]{6}$/, "Use a colour like #1f4aa0");

export const productSchema = z.object({
  id: uuid.nullable(),
  collectionId: z.guid("Choose a collection"),
  name: text("Name", 2, 80),
  slug: z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  description: z.string().trim().max(1000, "Keep it under 1000 characters"),
  pattern: z.enum(TILE_PATTERNS),
  tileSize: text("Size", 1, 40),
  thicknessMm: z.int("Whole millimetres").min(3, "At least 3 mm").max(40, "At most 40 mm"),
  piecesPerBox: z.int("Whole pieces").min(1, "At least 1"),
  boxM2: z.number("Enter the area").min(0.01, "Enter the area").max(99, "That is too large"),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
  variants: z.array(z.object({
    id: uuid.nullable(),
    sku: z.string().trim().toUpperCase().min(3, "At least 3 characters").max(40, "At most 40 characters"),
    name: text("Name", 2, 60),
    colorFamily: z.enum(["white", "blue", "green", "yellow", "red", "black"]),
    palette: z.array(hex).min(1).max(4),
    price: z.number("Enter a price").min(0.01, "Enter a price").max(1_000_000, "That is too large"),
    stock: z.int("Whole boxes").min(0, "Cannot be negative").max(1_000_000, "That is too large"),
    stockSeen: z.int(),
    isActive: z.boolean(),
  })).min(1, "Add at least one glaze").max(20, "At most 20 glazes"),
});
export type ProductInput = z.input<typeof productSchema>;

/** First message per field, keyed by path ("variants.0.sku"). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) result[issue.path.join(".")] ??= issue.message;
  return result;
}
