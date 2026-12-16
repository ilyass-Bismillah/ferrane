export type Currency = "USD" | "EUR" | "GBP";
/** An amount in cents for each currency. Set by the shop, never converted. */
export type Prices = Record<Currency, number>;
export type Plug = "A" | "C" | "G" | "I";
export type ColorFamily = "black" | "white" | "grey" | "blue" | "green" | "red" | "yellow";

export type Zone = {
  id: string;
  name: string;
  fees: Prices;
  /** Subtotal from which standard delivery is free. */
  free_over: Prices;
  /** Earliest and latest arrival, in working days. */
  days: [number, number];
  express: { extra: Prices; days: [number, number] };
};

/** A delivery country together with everything that follows from choosing it. */
export type Country = {
  code: string;
  name: string;
  currency: Currency;
  plug: Plug;
  needs_region: boolean;
  needs_postal_code: boolean;
  zone: Zone;
};

export type Collection = { slug: string; name: string; description: string };
/** Sits inside one collection, given by its slug. */
export type Category = Collection & { collection: string };

export type Variant = {
  id: string;
  sku: string;
  name: string;
  color_family: ColorFamily;
  swatch: string;
  photos: string[];
  prices: Prices;
  stock: number;
  is_active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** Slug of its category, which also decides the collection. */
  category: string;
  summary: string;
  description: string;
  highlights: string[];
  in_box: string[];
  specs: { label: string; value: string }[];
  has_plug: boolean;
  is_active: boolean;
  is_featured: boolean;
  variants: Variant[];
};

export type Review = {
  id: string;
  /** Slug of the product. */
  product: string;
  rating: number;
  author: string;
  title: string;
  body: string;
  created_at: string;
  is_sample: boolean;
};

export type Address = {
  full_name: string;
  phone: string;
  address: string;
  address_extra: string;
  city: string;
  region: string;
  postal_code: string;
  /** Country code. */
  country: string;
};
export type SavedAddress = Address & { id: string; label: string };

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  created_at: string;
  addresses: SavedAddress[];
  default_address: string | null;
};

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
export type DeliveryMethod = "standard" | "express";
export type PaymentMethod = "card" | "paypal" | "on_delivery";

/** Copied from the product when the order is placed, so later edits never change it. */
export type OrderItem = {
  variant_id: string;
  slug: string;
  product_name: string;
  variant_name: string;
  sku: string;
  photo: string;
  plug: Plug | null;
  unit_price: number;
  quantity: number;
};

export type Order = {
  id: string;
  number: number;
  profile_id: string | null;
  status: OrderStatus;
  events: { status: OrderStatus; created_at: string }[];
  created_at: string;
  email: string;
  address: Address;
  /** Null when it is the same as the delivery address. */
  billing: Address | null;
  method: DeliveryMethod;
  /** First and last expected day, as YYYY-MM-DD. */
  arrives: [string, string];
  payment: PaymentMethod;
  tracking: string;
  note: string;
  promo: string | null;
  currency: Currency;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  items: OrderItem[];
};
