// Runs the real migration and seed in an in-process Postgres (PGlite) and checks
// the rules that matter: who can see what, and what an order does to stock.
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { after, afterEach, before, beforeEach, test } from "node:test";
import { PGlite } from "@electric-sql/pglite";

const root = new URL("../supabase/", import.meta.url);
const ADMIN = "00000000-0000-4000-8000-00000000000a";
const ALICE = "00000000-0000-4000-8000-000000000001";
const BOB = "00000000-0000-4000-8000-000000000002";

/** @type {PGlite} */
let db;

// The parts of a Supabase project the migration relies on.
const platform = `
  create role anon nologin;
  create role authenticated nologin;
  create schema auth;
  create table auth.users (
    id uuid primary key, email text, raw_user_meta_data jsonb default '{}'
  );
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
`;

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
const zone = (name) => one("select * from shipping_zones where name = $1", [name]);

async function placeOrder({ key = crypto.randomUUID(), items, zoneName = "Fès – Meknès" }) {
  const { token } = await one(
    "select place_order($1, $2, $3, $4, $5, $6, $7, $8, $9) as token",
    [
      key, JSON.stringify(items), zoneIds[zoneName], "Test Buyer", "Buyer@Example.com",
      "0600000000", "12 Derb Sidi Ahmed", "Fès", "",
    ],
  );
  return token;
}

let zoneIds = {};

before(async () => {
  db = await PGlite.create();
  await db.exec(platform);
  const dir = new URL("migrations/", root);
  for (const file of (await readdir(dir)).sort()) {
    await db.exec(await readFile(new URL(file, dir), "utf8"));
  }
  const seed = await readFile(new URL("seed.sql", root), "utf8");
  await db.exec(seed);
  await db.exec(seed); // must be repeatable
  await db.query("insert into auth.users (id, email, raw_user_meta_data) values ($1, 'a@x.ma', $2), ($3, 'b@x.ma', '{}'), ($4, 'admin@x.ma', '{}')", [
    ALICE, { full_name: "Alice" }, BOB, ADMIN,
  ]);
  await db.query("update profiles set role = 'admin' where id = $1", [ADMIN]);
  zoneIds = Object.fromEntries((await rows("select id, name from shipping_zones")).map((z) => [z.name, z.id]));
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
  assert.equal((await one("select count(*)::int as n from products")).n, 9);
  assert.equal((await one("select count(*)::int as n from product_variants")).n, 29);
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
  await as(ALICE, () => db.exec("update product_variants set price_cents = 1"));
  assert.equal((await one("select min(price_cents) as p from product_variants")).p, 24000);
  await rejects(() => as(ALICE, () => db.query("select save_product('{}', '[]')")), /FORBIDDEN/);
  await rejects(() => as(null, () => db.exec("delete from products")), /permission denied/);
});

test("hidden products are invisible to shoppers but not to admins", async () => {
  await db.exec("update products set is_active = false where slug = 'khatem'");
  const sql = "select count(*)::int as n from product_variants where sku like 'KH-%'";
  assert.equal((await as(null, () => one(sql))).n, 0);
  assert.equal((await as(ADMIN, () => one(sql))).n, 3);
});

test("a guest order is priced by the database and takes stock", async () => {
  const before = await variant("SQ-CBT");
  const token = await as(null, () =>
    placeOrder({ items: [{ variant_id: before.id, quantity: 4, price_cents: 1 }] }),
  );
  const order = (await as(null, () => one("select get_order_by_token($1) as o", [token]))).o;
  assert.equal(order.subtotal_cents, 4 * before.price_cents);
  assert.equal(order.shipping_cents, (await zone("Fès – Meknès")).fee_cents);
  assert.equal(order.total_cents, order.subtotal_cents + order.shipping_cents);
  assert.equal(order.email, "buyer@example.com");
  assert.equal(order.order_items.length, 1);
  assert.equal(order.order_events[0].status, "pending");
  assert.ok(!("id" in order) && !("user_id" in order) && !("idempotency_key" in order));
  assert.equal((await variant("SQ-CBT")).stock, before.stock - 4);
});

test("delivery is free above the zone threshold", async () => {
  const v = await variant("SQ-CBT");
  const token = await placeOrder({ items: [{ variant_id: v.id, quantity: 14 }] });
  const order = (await one("select get_order_by_token($1) as o", [token])).o;
  assert.equal(order.shipping_cents, 0);
});

test("retrying with the same key returns the same order", async () => {
  const v = await variant("SQ-CBT");
  const key = crypto.randomUUID();
  const items = [{ variant_id: v.id, quantity: 2 }];
  const first = await placeOrder({ key, items });
  assert.equal(await placeOrder({ key, items }), first);
  assert.equal((await variant("SQ-CBT")).stock, v.stock - 2);
});

test("overselling fails and leaves nothing behind", async () => {
  const plenty = await variant("SQ-CBT");
  const scarce = await variant("KH-NGT");
  await rejects(
    () => placeOrder({ items: [
      { variant_id: plenty.id, quantity: 1 },
      { variant_id: scarce.id, quantity: scarce.stock + 1 },
    ] }),
    /INSUFFICIENT_STOCK/,
  );
  assert.equal((await variant("SQ-CBT")).stock, plenty.stock);
  assert.equal((await one("select count(*)::int as n from orders")).n, 0);
});

test("malformed carts are refused", async () => {
  const v = await variant("SQ-CBT");
  const bad = [
    [],
    [{ variant_id: v.id, quantity: 0 }],
    [{ variant_id: v.id, quantity: -3 }],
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
  const v = await variant("SQ-CBT");
  await as(ALICE, () => placeOrder({ items: [{ variant_id: v.id, quantity: 1 }] }));
  const counts = "select (select count(*)::int from orders) as o, (select count(*)::int from order_items) as i, (select count(*)::int from order_events) as e";
  assert.deepEqual(await as(ALICE, () => one(counts)), { o: 1, i: 1, e: 1 });
  assert.deepEqual(await as(BOB, () => one(counts)), { o: 0, i: 0, e: 0 });
  assert.deepEqual(await as(ADMIN, () => one(counts)), { o: 1, i: 1, e: 1 });
  await rejects(() => as(null, () => one(counts)), /permission denied/);
  await rejects(() => as(ALICE, () => db.exec("update orders set status = 'delivered'")), /permission denied/);
});

test("order status follows the allowed path and cancelling restocks", async () => {
  const v = await variant("SQ-CBT");
  await placeOrder({ items: [{ variant_id: v.id, quantity: 5 }] });
  const { id } = await one("select id from orders");
  const move = (user, status) => as(user, () => db.query("select set_order_status($1, $2)", [id, status]));

  await rejects(() => move(ALICE, "confirmed"), /FORBIDDEN/);
  await rejects(() => move(ADMIN, "delivered"), /INVALID_TRANSITION/);
  await move(ADMIN, "confirmed");
  assert.equal((await variant("SQ-CBT")).stock, v.stock - 5);
  await move(ADMIN, "cancelled");
  assert.equal((await variant("SQ-CBT")).stock, v.stock);
  await rejects(() => move(ADMIN, "cancelled"), /INVALID_TRANSITION/);
});

test("saving a product keeps sales made while the form was open", async () => {
  const product = await one("select * from products where slug = 'khatem'");
  const variants = (await rows("select * from product_variants where product_id = $1 order by position", [product.id]))
    .map((v) => ({ ...v, stock_seen: v.stock }));
  await placeOrder({ items: [{ variant_id: variants[0].id, quantity: 3 }] });

  // Admin adds 10 boxes to the first variant, drops the last one, adds a new one.
  const edited = [
    { ...variants[0], stock: variants[0].stock + 10 },
    variants[1],
    { id: null, sku: "KH-NEW", name: "Clay", color_family: "red", palette: ["#b8674a"], price_cents: 90000, stock: 5, stock_seen: 0, is_active: true, position: 3 },
  ];
  await as(ADMIN, () =>
    db.query("select save_product($1, $2)", [
      JSON.stringify({ ...product, name: "Khatem XL" }), JSON.stringify(edited),
    ]),
  );

  assert.equal((await variant(variants[0].sku)).stock, variants[0].stock + 10 - 3);
  assert.equal(await variant(variants[2].sku), undefined);
  assert.equal((await variant("KH-NEW")).stock, 5);
  assert.equal((await one("select name from products where id = $1", [product.id])).name, "Khatem XL");
});

test("admins can create a product", async () => {
  const collection = await one("select id from collections limit 1");
  const { id } = await as(ADMIN, () => one("select save_product($1, $2) as id", [
    JSON.stringify({
      id: null, collection_id: collection.id, slug: "new-tile", name: "New tile", description: "",
      pattern: "square", tile_size: "5 × 5 cm", thickness_mm: 10, pieces_per_box: 200, box_m2: 0.5,
      is_active: false, is_featured: false,
    }),
    JSON.stringify([{ id: null, sku: "NEW-1", name: "Milk", color_family: "white", palette: ["#ffffff"], price_cents: 100, stock: 1, stock_seen: 0, is_active: true, position: 1 }]),
  ]));
  assert.ok(id);
});
