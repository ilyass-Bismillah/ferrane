import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { CATEGORIES, COLLECTIONS } from "../src/data/collections.ts";
import { COUNTRIES } from "../src/data/countries.ts";
import { PRODUCTS } from "../src/data/products.ts";
import { SAMPLE_REVIEWS } from "../src/data/reviews.ts";
import { productSchema } from "../src/lib/validation.ts";
import { cart } from "../src/stores/cart.ts";
import { catalog, findVariant } from "../src/stores/catalog.ts";
import { createStore } from "../src/stores/local-store.ts";
import { orders, ordersOf } from "../src/stores/orders.ts";
import { profiles } from "../src/stores/profile.ts";

const read = (key) => JSON.parse(localStorage.getItem(key));
const france = COUNTRIES.find(({ code }) => code === "FR");
const address = {
  full_name: "Ada Martin", phone: "+33 1 23 45 67 89", address: "1 rue de Test", address_extra: "",
  city: "Paris", region: "", postal_code: "75001", country: "FR",
};
const checkout = {
  country: france, email: "ada@example.com", address, billing: null,
  method: "standard", payment: "card", note: "", profileId: null,
};
const stockOf = (id) => findVariant(catalog.visible(), id).variant.stock;

test("the shipped catalogue is valid and every sample review has its product", () => {
  for (const product of PRODUCTS) {
    const parsed = productSchema.safeParse({
      ...product,
      variants: product.variants.map((variant) => ({ ...variant, prices: { USD: variant.prices.USD / 100, EUR: variant.prices.EUR / 100, GBP: variant.prices.GBP / 100 } })),
    });
    assert.ok(parsed.success, `${product.slug}: ${parsed.error?.message}`);
  }
  for (const { slug, collection } of CATEGORIES) {
    assert.ok(COLLECTIONS.some((candidate) => candidate.slug === collection), slug);
    assert.ok(PRODUCTS.some(({ category }) => category === slug), `${slug} is empty`);
  }
  for (const product of PRODUCTS) assert.ok(CATEGORIES.some(({ slug }) => slug === product.category), product.slug);
  for (const { product } of SAMPLE_REVIEWS) assert.ok(PRODUCTS.some(({ slug }) => slug === product), product);
});

test("a saved value survives a refresh, a broken one is ignored", () => {
  const schema = z.object({ count: z.number() });
  const open = () => createStore("test.refresh", schema, { count: 0 });
  open().set(({ count }) => ({ count: count + 1 }));
  assert.deepEqual(open().get(), { count: 1 });
  for (const broken of ["{", "null", '{"count":"1"}']) {
    localStorage.setItem("test.refresh", broken);
    assert.deepEqual(open().get(), { count: 0 }, broken);
  }
});

test("the store keeps working when storage is full", () => {
  const { setItem } = localStorage;
  const store = createStore("test.full", z.number(), 0);
  localStorage.setItem = () => { throw new Error("QuotaExceededError"); };
  try {
    store.set((value) => value + 1);
    store.set((value) => value + 1);
    assert.equal(store.get(), 2);
  } finally {
    localStorage.setItem = setItem;
  }
});

test("an order takes stock, empties the cart, and gives stock back when cancelled", () => {
  const before = stockOf("ARC-INK");
  assert.deepEqual(orders.place(checkout), { ok: false, message: "Your cart is empty." });
  cart.add("ARC-INK", 2);
  cart.setPromo("WELCOME10");
  const { ok, order } = orders.place(checkout);
  assert.ok(ok);
  assert.deepEqual([order.number, order.subtotal, order.discount, order.shipping, order.total], [1001, 57800, 5780, 0, 52020]);
  assert.equal(order.currency, "EUR");
  assert.equal(stockOf("ARC-INK"), before - 2);
  assert.deepEqual(cart.get(), { items: [], promo: null });
  assert.equal(read("halfwave.orders.v1")[0].id, order.id);

  assert.equal(orders.setStatus(order.id, "delivered"), false); // not packed or shipped yet
  assert.ok(orders.setStatus(order.id, "cancelled"));
  assert.equal(stockOf("ARC-INK"), before);
  assert.equal(orders.setStatus(order.id, "cancelled"), false); // would return the stock twice
  assert.equal(stockOf("ARC-INK"), before);
});

test("an order cannot take more than there is", () => {
  cart.add("SLB-MRB", 20);
  const stock = stockOf("SLB-MRB");
  const result = orders.place(checkout);
  if (stock >= 20) assert.ok(result.ok);
  else assert.match(result.message, /Only \d+ left|sold out/);
  cart.clear();
  cart.add("GONE", 1);
  assert.match(orders.place(checkout).message, /no longer sold/);
  cart.clear();
});

test("products edited in the admin keep the stock that was typed", () => {
  const found = catalog.all().find(({ slug }) => slug === "cord");
  const [variant] = found.variants;
  cart.add(variant.id, 1);
  assert.ok(orders.place(checkout).ok);
  assert.equal(catalog.save({ ...found, name: "Cord 2", variants: [{ ...variant, stock: 7 }] }), null);
  assert.equal(stockOf(variant.id), 7);
  assert.deepEqual(catalog.save({ ...found, id: "new" }), { slug: "Another product has this address", "variants.0.sku": "Another finish has this SKU" });
});

test("profiles are found by email and own their guest orders", () => {
  assert.ok(profiles.create({ full_name: "Ada Martin", email: "ada@example.com" }));
  assert.equal(profiles.create({ full_name: "Someone", email: "ada@example.com" }), false);
  profiles.saveAddress({ ...address, label: "Home" });
  const { profiles: [ada] } = read("halfwave.profiles.v1");
  assert.equal(ada.default_address, ada.addresses[0].id);
  assert.ok(ordersOf(read("halfwave.orders.v1"), ada).length > 0);
  assert.equal(ordersOf(read("halfwave.orders.v1"), { id: "x", email: "other@example.com" }).length, 0);

  profiles.removeAddress(ada.default_address);
  assert.equal(read("halfwave.profiles.v1").profiles[0].default_address, null);
  profiles.signOut();
  assert.equal(profiles.signIn("nobody@example.com"), false);
  assert.ok(profiles.signIn("ada@example.com"));
});
