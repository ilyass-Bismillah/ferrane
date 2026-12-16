import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { filterCatalog, parseFilters } from "../src/lib/catalog-filter.ts";
import { parseCompared, specRows } from "../src/lib/compare.ts";
import { COUNTRY_KEY, marketScript } from "../src/lib/market.ts";
import { formatMoney, lowestPrices } from "../src/lib/money.ts";
import { isPhotoUrl } from "../src/lib/photos.ts";
import { safePath } from "../src/lib/safe-path.ts";
import { shippingFor } from "../src/lib/shipping.ts";

const prices = (amount) => ({ USD: amount, EUR: amount, GBP: amount });

test("money is grouped and drops empty cents", () => {
  assert.equal(formatMoney(129900, "USD"), "$1,299");
  assert.equal(formatMoney(1234550, "EUR"), "€12,345.50");
  assert.equal(formatMoney(5, "GBP"), "£0.05");
  assert.deepEqual(lowestPrices([{ USD: 3, EUR: 1, GBP: 2 }, { USD: 2, EUR: 5, GBP: 9 }]), { USD: 2, EUR: 1, GBP: 2 });
});

test("delivery becomes free at the threshold of the currency", () => {
  const zone = { fees: { USD: 900, EUR: 800, GBP: 700 }, free_over: { USD: 11000, EUR: 10000, GBP: 8500 } };
  assert.equal(shippingFor(zone, 9999, "EUR"), 800);
  assert.equal(shippingFor(zone, 10000, "EUR"), 0);
  assert.equal(shippingFor(zone, 10000, "USD"), 900);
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

test("login redirects stay on this site", () => {
  assert.equal(safePath("/shop?color=blue"), "/shop?color=blue");
  for (const value of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "/\t/evil.com", "", undefined, ["/a"]]) {
    assert.equal(safePath(value), "/account", String(value));
  }
});

const variant = (name, color_family, amount) => ({ sku: name, name, color_family, prices: prices(amount) });
const products = [
  { slug: "drum", name: "Drum", summary: "Room speaker", is_featured: false, specs: [{ label: "Output", value: "40 W" }, { label: "Weight", value: "2.1 kg" }], collection: { slug: "audio", name: "Audio" }, variants: [variant("Café", "red", 500), variant("Moss", "green", 100)] },
  { slug: "brick", name: "Brick", summary: "Charger", is_featured: true, specs: [{ label: "Ports", value: "2 × USB-C" }, { label: "Output", value: "65 W" }], collection: { slug: "power", name: "Power" }, variants: [variant("Brick Red", "red", 300)] },
];
const run = (params) => filterCatalog(products, parseFilters(params)).map((product) => product.name);

test("catalogue filters, searches and sorts", () => {
  assert.deepEqual(run({}), ["Brick", "Drum"]);
  assert.deepEqual(run({ q: "cafe" }), ["Drum"]);
  assert.deepEqual(run({ q: "usb-c 65" }), ["Brick"]);
  assert.deepEqual(run({ collection: "power" }), ["Brick"]);
  assert.deepEqual(run({ color: "nonsense", sort: "nonsense" }), ["Brick", "Drum"]);
  // Drum is cheapest overall, but not once only its red finish counts.
  assert.deepEqual(run({ sort: "price-asc" }), ["Drum", "Brick"]);
  assert.deepEqual(run({ sort: "price-asc", color: "red" }), ["Brick", "Drum"]);
});

test("comparison ignores bad input and lines up shared specs first", () => {
  const slugs = (param) => parseCompared(param, products).map((product) => product.slug);
  assert.deepEqual(slugs("brick,drum,brick,nope"), ["brick", "drum"]);
  assert.deepEqual(slugs(undefined), []);
  assert.deepEqual(specRows(products), [
    { label: "Output", values: ["40 W", "65 W"] },
    { label: "Weight", values: ["2.1 kg", null] },
    { label: "Ports", values: [null, "2 × USB-C"] },
  ]);
});

test("photos only come from the allowed hosts", () => {
  assert.ok(isPhotoUrl("https://images.unsplash.com/photo-1?w=1600"));
  assert.ok(isPhotoUrl("https://abc123.supabase.co/storage/v1/object/public/photos/arc.jpg"));
  for (const value of [
    "http://images.unsplash.com/photo-1", "https://images.unsplash.com.evil.com/a", "https://images.unsplash.com:8080/a",
    "https://abc123.supabase.co/rest/v1/orders", "https://a.b.supabase.co/storage/v1/object/public/a.jpg",
    "//images.unsplash.com/a", "javascript:alert(1)", "photo.jpg", "",
  ]) {
    assert.equal(isPhotoUrl(value), false, value);
  }
});
