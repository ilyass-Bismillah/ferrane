import assert from "node:assert/strict";
import { test } from "node:test";
import { filterCatalog, parseFilters } from "../src/lib/catalog-filter.ts";
import { boxesForArea } from "../src/lib/coverage.ts";
import { safePath } from "../src/lib/safe-path.ts";
import { shippingFor } from "../src/lib/shipping.ts";
import { TILE_PATTERNS, renderTiles } from "../src/lib/tiles/render.ts";

test("boxes are rounded up, cuts included", () => {
  assert.equal(boxesForArea(4.8, 15, 0.5), 12); // 11.04
  assert.equal(boxesForArea(5, 10, 0.5), 11); // exactly 11, not 12 from float noise
  assert.equal(boxesForArea(0.1, 0, 0.5), 1);
  for (const area of [0, -1, Number.NaN]) assert.equal(boxesForArea(area, 10, 0.5), 0);
});

test("delivery becomes free at the threshold", () => {
  const zone = { fee_cents: 15000, free_over_cents: 500000 };
  assert.equal(shippingFor(zone, 499999), 15000);
  assert.equal(shippingFor(zone, 500000), 0);
  assert.equal(shippingFor({ ...zone, free_over_cents: null }, 9e9), 15000);
});

test("login redirects stay on this site", () => {
  assert.equal(safePath("/shop?color=blue"), "/shop?color=blue");
  for (const value of ["//evil.com", "/\\evil.com", "https://evil.com", "javascript:alert(1)", "/\t/evil.com", "", undefined, ["/a"]]) {
    assert.equal(safePath(value), "/account", String(value));
  }
});

const variant = (name, color_family, price_cents) => ({ sku: name, name, color_family, price_cents });
const products = [
  { name: "Star", tile_size: "14 cm", is_featured: false, collection: { slug: "geometric", name: "Geometric" }, variants: [variant("Fès Blue", "blue", 500), variant("Garden", "green", 100)] },
  { name: "Square", tile_size: "10 cm", is_featured: true, collection: { slug: "field", name: "Field tiles" }, variants: [variant("Cobalt", "blue", 300)] },
];
const run = (params) => filterCatalog(products, parseFilters(params)).map((product) => product.name);

test("catalogue filters, searches and sorts", () => {
  assert.deepEqual(run({}), ["Square", "Star"]);
  assert.deepEqual(run({ q: "fes" }), ["Star"]);
  assert.deepEqual(run({ collection: "field" }), ["Square"]);
  assert.deepEqual(run({ color: "nonsense", sort: "nonsense" }), ["Square", "Star"]);
  // Star is cheapest overall, but not once only its blue glaze counts.
  assert.deepEqual(run({ sort: "price-asc" }), ["Star", "Square"]);
  assert.deepEqual(run({ sort: "price-asc", color: "blue" }), ["Square", "Star"]);
});

test("every pattern draws, and always the same way", () => {
  for (const pattern of TILE_PATTERNS) {
    for (const palette of [["#1f4aa0"], ["#1f4aa0", "#e9e6dc", "#d79a1e", "#1d5a44"]]) {
      const svg = renderTiles(pattern, palette);
      assert.doesNotMatch(svg, /NaN|undefined/);
      assert.equal(svg, renderTiles(pattern, palette));
    }
  }
});
