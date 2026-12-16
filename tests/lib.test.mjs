import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { filterCatalog, filterHref, parseFilters } from "../src/lib/catalog-filter.ts";
import { parseCompared, specRows } from "../src/lib/compare.ts";
import { COUNTRY_KEY, marketScript } from "../src/lib/market.ts";
import { formatMoney, lowestPrices } from "../src/lib/money.ts";
import { isPhotoUrl } from "../src/lib/photos.ts";
import { addWorkingDays, formatWindow } from "../src/lib/dates.ts";
import { findPromo, shippingFor, totalsFor } from "../src/lib/pricing.ts";
import { checkAddress } from "../src/lib/validation.ts";

const prices = (amount) => ({ USD: amount, EUR: amount, GBP: amount });

test("money is grouped and drops empty cents", () => {
  assert.equal(formatMoney(129900, "USD"), "$1,299");
  assert.equal(formatMoney(1234550, "EUR"), "€12,345.50");
  assert.equal(formatMoney(5, "GBP"), "£0.05");
  assert.deepEqual(lowestPrices([{ USD: 3, EUR: 1, GBP: 2 }, { USD: 2, EUR: 5, GBP: 9 }]), { USD: 2, EUR: 1, GBP: 2 });
});

const zone = {
  fees: { USD: 900, EUR: 800, GBP: 700 }, free_over: { USD: 11000, EUR: 10000, GBP: 8500 }, days: [2, 4],
  express: { extra: { USD: 900, EUR: 800, GBP: 700 }, days: [1, 2] },
};

test("delivery becomes free at the threshold of the currency", () => {
  assert.equal(shippingFor(zone, 9999, "EUR"), 800);
  assert.equal(shippingFor(zone, 10000, "EUR"), 0);
  assert.equal(shippingFor(zone, 10000, "USD"), 900);
  assert.equal(shippingFor(zone, 10000, "EUR", "express"), 800);
  assert.equal(shippingFor(zone, 5000, "EUR", "express"), 1600);
});

test("the first visit picks a country from the browser, later ones from storage", () => {
  const script = marketScript(
    [{ code: "US", currency: "USD" }, { code: "GB", currency: "GBP" }, { code: "DE", currency: "EUR" }], "US",
  );
  const visit = (languages, saved) => {
    const dataset = {};
    runInNewContext(script, {
      navigator: { languages },
      localStorage: { getItem: (key) => (key === COUNTRY_KEY ? saved : null) },
      document: { documentElement: { dataset } },
    });
    return `${dataset.country} ${dataset.currency}`;
  };
  assert.equal(visit(["en-GB", "en"], null), "GB GBP");
  assert.equal(visit(["de"], null), "US USD"); // a language alone is not a country
  assert.equal(visit(["pt-BR", "de-DE"], null), "DE EUR"); // Brazil is not on the list
  assert.equal(visit(["en-GB"], "DE"), "DE EUR");
  assert.equal(visit(["en-GB"], "nonsense"), "GB GBP");
});

test("a code takes its share off the products and never costs free delivery", () => {
  assert.equal(findPromo(" welcome10 "), "WELCOME10");
  assert.equal(findPromo("constructor"), null);
  const totals = totalsFor({ zone, currency: "EUR" }, 10000, { promo: "WELCOME10" });
  assert.deepEqual(totals, { subtotal: 10000, discount: 1000, shipping: 0, total: 9000 });
});

test("delivery dates skip weekends", () => {
  assert.equal(addWorkingDays("2026-12-18", 1), "2026-12-21"); // Friday to Monday
  assert.equal(addWorkingDays("2026-12-19", 1), "2026-12-21"); // Saturday to Monday
  assert.equal(addWorkingDays("2026-12-30", 3), "2027-01-04");
  assert.equal(formatWindow(["2026-12-21", "2026-12-23"]), "Mon 21 Dec – Wed 23 Dec");
});

test("an address asks for what its country needs", () => {
  const address = { full_name: "Ada Martin", phone: "+33 1 23 45 67 89", address: "1 rue de Test", address_extra: "", city: "Paris", region: "", postal_code: "", country: "FR" };
  assert.equal(checkAddress(address, { needs_region: false, needs_postal_code: false }).errors, null);
  // Missing country fields are reported together with the other mistakes.
  assert.deepEqual(
    Object.keys(checkAddress({ ...address, phone: "12" }, { needs_region: true, needs_postal_code: true }).errors).sort(),
    ["phone", "postal_code", "region"],
  );
});

const variant = (name, color_family, amount, stock = 5) => ({ sku: name, name, color_family, prices: prices(amount), stock });
const products = [
  { slug: "drum", name: "Drum", summary: "Room speaker", is_featured: false, specs: [{ label: "Output", value: "40 W" }, { label: "Weight", value: "2.1 kg" }], category: "speakers", variants: [variant("Café", "red", 500), variant("Moss", "green", 6000, 0)] },
  { slug: "brick", name: "Brick", summary: "Charger", is_featured: true, specs: [{ label: "Ports", value: "2 × USB-C" }, { label: "Output", value: "65 W" }], category: "chargers", variants: [variant("Brick Red", "red", 300)] },
];
const run = (params) => filterCatalog(products, parseFilters(new URLSearchParams(params)), "EUR").map((product) => product.name);

test("catalogue filters, searches and sorts", () => {
  assert.deepEqual(run({}), ["Brick", "Drum"]);
  assert.deepEqual(run({ q: "cafe" }), ["Drum"]);
  assert.deepEqual(run({ q: "usb-c 65" }), ["Brick"]);
  assert.deepEqual(run({ collection: "power" }), ["Brick"]);
  assert.deepEqual(run({ category: "speakers" }), ["Drum"]);
  assert.deepEqual(run({ category: "nonsense" }), []);
  assert.deepEqual(run({ color: "nonsense", sort: "nonsense" }), ["Brick", "Drum"]);
  assert.deepEqual(run({ sort: "price-asc" }), ["Brick", "Drum"]);
  // Only the green finish is in this band, and it has sold out.
  assert.deepEqual(run({ price: "50-150" }), ["Drum"]);
  assert.deepEqual(run({ price: "50-150", stock: "1" }), []);
  const url = "/shop?q=usb&collection=power&color=red&price=0-50&stock=1&sort=name";
  assert.equal(filterHref(parseFilters(new URL(url, "http://x").searchParams)), url);
  // A category wins over a collection that contradicts it.
  assert.equal(filterHref(parseFilters(new URLSearchParams("collection=audio&category=mice"))), "/shop?category=mice");
});

test("comparison ignores bad input and lines up shared specs first", () => {
  const slugs = (param) => parseCompared(param, products).map((product) => product.slug);
  assert.deepEqual(slugs("brick,drum,brick,nope"), ["brick", "drum"]);
  assert.deepEqual(slugs(null), []);
  assert.deepEqual(specRows(products), [
    { label: "Output", values: ["40 W", "65 W"] },
    { label: "Weight", values: ["2.1 kg", null] },
    { label: "Ports", values: [null, "2 × USB-C"] },
  ]);
});

test("photos only come from the allowed host", () => {
  assert.ok(isPhotoUrl("https://images.unsplash.com/photo-1?w=1600"));
  for (const value of [
    "http://images.unsplash.com/photo-1", "https://images.unsplash.com.evil.com/a", "https://images.unsplash.com:8080/a",
    "https://user@images.unsplash.com/a",
    "//images.unsplash.com/a", "javascript:alert(1)", "photo.jpg", "",
  ]) {
    assert.equal(isPhotoUrl(value), false, value);
  }
});
