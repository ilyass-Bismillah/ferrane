// Runs the real migration and seed in an in-process Postgres (PGlite) and checks
// the rules that matter: who can see what, and what an order does to stock.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, afterEach, before, beforeEach, test } from "node:test";
import { createDatabase } from "../scripts/demo/database.mjs";

const ADMIN = "00000000-0000-4000-8000-00000000000a";
const ALICE = "00000000-0000-4000-8000-000000000001";
const BOB = "00000000-0000-4000-8000-000000000002";

/** @type {import("@electric-sql/pglite").PGlite} */
let db;

const PHOTO = "https://images.unsplash.com/photo-1?w=1600";
const PRICES = { USD: 9900, EUR: 9500, GBP: 8500 };

/** Runs `work` as an API caller: a signed-in user id, or null for a guest. */
async function as(userId, work) {
  await db.exec("savepoint caller");
  await db.query("select set_config('request.jwt.claim.sub', $1, true)", [userId ?? ""]);
  await db.exec(`set local role ${userId ? "authenticated" : "anon"}`);
  try {
    const result = await work();
    await db.exec("reset role; select set_config('request.jwt.claim.sub', '', true)");
    return result;
  } catch (error) {
    await db.exec("rollback to savepoint caller"); // also restores the role
    throw error;
  }
}

const rows = async (sql, params) => (await db.query(sql, params)).rows;
const one = async (sql, params) => (await rows(sql, params))[0];
const variant = (sku) => one("select * from product_variants where sku = $1", [sku]);
const shippingTo = (code) => one(
  "select c.currency, c.plug, z.fees, z.free_over from countries c join shipping_zones z on z.id = c.zone_id where c.code = $1", [code],
);

async function placeOrder({ key = crypto.randomUUID(), items, country = "DE", region = "", postal = "10115", expected = null }) {
  const { token } = await one(
    "select place_order($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) as token",
    [
      key, JSON.stringify(items), country, "Test Buyer", "Buyer@Example.com",
      "+49 30 1234567", "Teststrasse 12", "Berlin", region, postal, "", expected,
    ],
  );
  return token;
}
const readOrder = async (token) => (await one("select get_order_by_token($1) as o", [token])).o;

before(async () => {
  db = await createDatabase();
  // The seed has already run once; it must be repeatable.
  await db.exec(await readFile(new URL("../supabase/seed.sql", import.meta.url), "utf8"));
  await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, 'a@x.ma', $2), ($3, 'b@x.ma', '{}'), ($4, 'admin@x.ma', '{}')", [
    ALICE, { full_name: "Alice" }, BOB, ADMIN,
  ]);
  await db.query("update profiles set role = 'admin' where id = $1", [ADMIN]);
});

beforeEach(() => db.exec("begin"));
// Each test rolls back, so order does not matter.
afterEach(() => db.exec("rollback"));
after(() => db.close());

/** Expects `work` to fail, without poisoning the surrounding transaction. */
async function rejects(work, pattern) {
  await db.exec("savepoint attempt");
  await assert.rejects(work, pattern);
  await db.exec("rollback to savepoint attempt");
}

test("seed loads once even when run twice", async () => {
  assert.equal((await one("select count(*)::int as n from products")).n, 18);
  assert.equal((await one("select count(*)::int as n from product_variants")).n, 19);
});

test("sign-up creates a customer profile", async () => {
  const profile = await one("select * from profiles where id = $1", [ALICE]);
  assert.equal(profile.full_name, "Alice");
  assert.equal(profile.role, "customer");
});

test("a customer cannot promote themselves", async () => {
  await rejects(
    () => as(ALICE, () => db.query("update profiles set role = 'admin' where id = $1", [ALICE])),
    /permission denied/,
  );
});

test("a customer cannot edit the catalogue", async () => {
  await as(ALICE, () => db.exec("update product_variants set stock = 99999"));
  assert.equal((await one("select max(stock) as s from product_variants")).s, 210);
  await rejects(() => as(ALICE, () => db.query("select save_product('{}', '[]')")), /FORBIDDEN/);
  await rejects(() => as(null, () => db.exec("delete from products")), /permission denied/);
});

test("hidden products are invisible to shoppers but not to admins", async () => {
  await db.exec("update products set is_active = false where slug = 'slab'");
  const sql = "select count(*)::int as n from product_variants where sku like 'SLB-%'";
  assert.equal((await as(null, () => one(sql))).n, 0);
  assert.equal((await as(ADMIN, () => one(sql))).n, 2);
});

test("a guest order is priced by the database and takes stock", async () => {
  const before = await variant("ARC-INK");
  const token = await as(null, () =>
    placeOrder({ items: [{ variant_id: before.id, quantity: 4, price_cents: 1 }] }),
  );
  const order = await as(null, () => readOrder(token));
  const { fees } = await shippingTo("DE");
  assert.equal(order.currency, "EUR");
  assert.equal(order.subtotal_cents, 4 * before.prices.EUR);
  assert.ok(order.shipping_cents === 0 || order.shipping_cents === fees.EUR);
  assert.equal(order.total_cents, order.subtotal_cents + order.shipping_cents);
  assert.equal(order.email, "buyer@example.com");
  assert.equal(order.order_items.length, 1);
  assert.equal(order.order_events[0].status, "pending");
  assert.ok(!("id" in order) && !("user_id" in order) && !("idempotency_key" in order));
  assert.equal((await variant("ARC-INK")).stock, before.stock - 4);
});

test("the delivery country sets currency, fee and plug", async () => {
  const charger = await variant("B67-WHT");
  const mouse = await variant("GLD-RED");
  const items = [{ variant_id: charger.id, quantity: 1 }, { variant_id: mouse.id, quantity: 1 }];
  for (const [country, region] of [["GB", ""], ["US", "Oregon"], ["AU", "Victoria"], ["MA", ""]]) {
    const { currency, plug, fees, free_over } = await shippingTo(country);
    const order = await readOrder(await placeOrder({ items, country, region }));
    const subtotal = charger.prices[currency] + mouse.prices[currency];
    assert.equal(order.currency, currency);
    assert.equal(order.subtotal_cents, subtotal);
    assert.equal(order.shipping_cents, subtotal >= free_over[currency] ? 0 : fees[currency]);
    const plugs = Object.fromEntries(order.order_items.map((item) => [item.sku, item.plug]));
    assert.deepEqual(plugs, { "B67-WHT": plug, "GLD-RED": null });
  }
});

test("delivery is free from the zone threshold", async () => {
  const mouse = await variant("GLD-RED");
  const { fees } = await shippingTo("DE");
  const shipping = async (quantity) =>
    (await readOrder(await placeOrder({ items: [{ variant_id: mouse.id, quantity }] }))).shipping_cents;
  assert.equal(await shipping(1), fees.EUR); // 65 of 100 EUR
  assert.equal(await shipping(2), 0);
});

test("addresses must have what their country needs", async () => {
  const items = [{ variant_id: (await variant("GLD-RED")).id, quantity: 1 }];
  await rejects(() => placeOrder({ items, country: "US" }), /REGION_REQUIRED/);
  await rejects(() => placeOrder({ items, postal: " " }), /POSTAL_CODE_REQUIRED/);
  await rejects(() => placeOrder({ items, country: "XX" }), /INVALID_COUNTRY/);
  assert.ok(await placeOrder({ items, country: "AE", postal: "" }));
});

test("an order is refused when its total is not the one the customer saw", async () => {
  const mouse = await variant("GLD-RED");
  const items = [{ variant_id: mouse.id, quantity: 1 }];
  const total = mouse.prices.EUR + (await shippingTo("DE")).fees.EUR;
  await rejects(() => placeOrder({ items, expected: total - 1 }), /TOTAL_CHANGED/);
  assert.equal((await variant("GLD-RED")).stock, mouse.stock);
  assert.ok(await placeOrder({ items, expected: total }));
});

test("retrying with the same key returns the same order", async () => {
  const v = await variant("ARC-INK");
  const key = crypto.randomUUID();
  const items = [{ variant_id: v.id, quantity: 2 }];
  const first = await placeOrder({ key, items });
  assert.equal(await placeOrder({ key, items }), first);
  assert.equal((await variant("ARC-INK")).stock, v.stock - 2);
});

test("overselling fails and leaves nothing behind", async () => {
  const plenty = await variant("ARC-INK");
  const scarce = await variant("SLB-MRB");
  await rejects(
    () => placeOrder({ items: [
      { variant_id: plenty.id, quantity: 1 },
      { variant_id: scarce.id, quantity: scarce.stock + 1 },
    ] }),
    /INSUFFICIENT_STOCK/,
  );
  assert.equal((await variant("ARC-INK")).stock, plenty.stock);
  assert.equal((await one("select count(*)::int as n from orders")).n, 0);
});

test("malformed carts are refused", async () => {
  const v = await variant("ARC-INK");
  const bad = [
    [],
    [{ variant_id: v.id, quantity: 0 }],
    [{ variant_id: v.id, quantity: -3 }],
    [{ variant_id: v.id, quantity: 21 }],
    [{ variant_id: v.id }],
    [{ variant_id: v.id, quantity: 1 }, { variant_id: v.id, quantity: 1 }],
  ];
  for (const items of bad) await rejects(() => placeOrder({ items }), /INVALID_ITEMS/);
  await rejects(
    () => placeOrder({ items: [{ variant_id: crypto.randomUUID(), quantity: 1 }] }),
    /ITEM_UNAVAILABLE/,
  );
});

test("customers see only their own orders", async () => {
  const v = await variant("ARC-INK");
  await as(ALICE, () => placeOrder({ items: [{ variant_id: v.id, quantity: 1 }] }));
  const counts = "select (select count(*)::int from orders) as o, (select count(*)::int from order_items) as i, (select count(*)::int from order_events) as e";
  assert.deepEqual(await as(ALICE, () => one(counts)), { o: 1, i: 1, e: 1 });
  assert.deepEqual(await as(BOB, () => one(counts)), { o: 0, i: 0, e: 0 });
  assert.deepEqual(await as(ADMIN, () => one(counts)), { o: 1, i: 1, e: 1 });
  await rejects(() => as(null, () => one(counts)), /permission denied/);
  await rejects(() => as(ALICE, () => db.exec("update orders set status = 'delivered'")), /permission denied/);
});

test("order status follows the allowed path and cancelling restocks", async () => {
  const v = await variant("ARC-INK");
  await placeOrder({ items: [{ variant_id: v.id, quantity: 5 }] });
  const { id } = await one("select id from orders");
  const move = (user, status) => as(user, () => db.query("select set_order_status($1, $2)", [id, status]));

  await rejects(() => move(ALICE, "confirmed"), /FORBIDDEN/);
  await rejects(() => move(ADMIN, "delivered"), /INVALID_TRANSITION/);
  await move(ADMIN, "confirmed");
  assert.equal((await variant("ARC-INK")).stock, v.stock - 5);
  await move(ADMIN, "cancelled");
  assert.equal((await variant("ARC-INK")).stock, v.stock);
  await rejects(() => move(ADMIN, "cancelled"), /INVALID_TRANSITION/);
});

test("saving a product keeps sales made while the form was open", async () => {
  const product = await one("select * from products where slug = 'slab'");
  const variants = (await rows("select * from product_variants where product_id = $1 order by position", [product.id]))
    .map((v) => ({ ...v, stock_seen: v.stock }));
  await placeOrder({ items: [{ variant_id: variants[0].id, quantity: 3 }] });

  // Admin adds 10 units to the first variant, drops the second, adds a new one.
  const edited = [
    { ...variants[0], stock: variants[0].stock + 10 },
    { id: null, sku: "SLB-NEW", name: "Moss", color_family: "green", swatch: "#4e6b52", photos: [PHOTO], prices: PRICES, stock: 5, stock_seen: 0, is_active: true, position: 2 },
  ];
  await as(ADMIN, () =>
    db.query("select save_product($1, $2)", [
      JSON.stringify({ ...product, name: "Slab XL" }), JSON.stringify(edited),
    ]),
  );

  assert.equal((await variant(variants[0].sku)).stock, variants[0].stock + 10 - 3);
  assert.equal(await variant(variants[1].sku), undefined);
  assert.equal((await variant("SLB-NEW")).stock, 5);
  assert.equal((await one("select name from products where id = $1", [product.id])).name, "Slab XL");
});

test("admins can create a product", async () => {
  const collection = await one("select id from collections limit 1");
  const { id } = await as(ADMIN, () => one("select save_product($1, $2) as id", [
    JSON.stringify({
      id: null, collection_id: collection.id, slug: "new-hub", name: "New hub", summary: "A hub", description: "",
      specs: [{ label: "Ports", value: "4" }], has_plug: false,
      is_active: false, is_featured: false,
    }),
    JSON.stringify([{ id: null, sku: "NEW-1", name: "Chalk", color_family: "white", swatch: "#ffffff", photos: [PHOTO], prices: PRICES, stock: 1, stock_seen: 0, is_active: true, position: 1 }]),
  ]));
  assert.deepEqual((await one("select specs from products where id = $1", [id])).specs, [{ label: "Ports", value: "4" }]);
});

test("a finish needs a photo, and orders keep the one they were sold with", async () => {
  await rejects(() => db.query("update product_variants set photos = '{}' where sku = 'ARC-INK'"), /check constraint/);
  const sold = await variant("ARC-INK");
  const token = await placeOrder({ items: [{ variant_id: sold.id, quantity: 1 }] });
  await db.query("update product_variants set photos = $1 where id = $2", [[PHOTO], sold.id]);
  assert.equal((await readOrder(token)).order_items[0].photo, sold.photos[0]);
});

test("a finish needs a price in every currency", async () => {
  for (const prices of [{ USD: 100, EUR: 100 }, { ...PRICES, GBP: 0 }, {}]) {
    await rejects(
      () => db.query("update product_variants set prices = $1 where sku = 'ARC-INK'", [JSON.stringify(prices)]),
      /check constraint/,
    );
  }
});
