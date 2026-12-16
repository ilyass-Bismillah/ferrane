-- Demo catalogue. Every product image is drawn from `pattern` + `palette`.
-- Safe to run twice.

insert into public.collections (slug, name, description, position) values
  ('field', 'Field tiles', 'One shape, one glaze. The variation comes from the kiln.', 1),
  ('bejmat', 'Bejmat', 'Long bricks for floors, walls and fireplaces.', 2),
  ('geometric', 'Geometric', 'Cut shapes that lock together into a repeat.', 3)
on conflict (slug) do nothing;

insert into public.shipping_zones (name, cities, fee_cents, free_over_cents, eta_days, position) values
  ('Fès – Meknès', 'Fès, Meknès, Ifrane, Sefrou', 15000, 500000, '1–2 days', 1),
  ('Atlantic coast', 'Casablanca, Rabat, Salé, Kénitra, El Jadida', 35000, 1000000, '2–4 days', 2),
  ('North and East', 'Tanger, Tétouan, Oujda, Nador, Al Hoceïma', 42000, 1200000, '3–5 days', 3),
  ('South', 'Marrakech, Agadir, Essaouira, Ouarzazate', 48000, 1200000, '3–6 days', 4)
on conflict (name) do nothing;

insert into public.products (
  collection_id, slug, name, description, pattern, tile_size, thickness_mm,
  pieces_per_box, box_m2, is_featured
)
select c.id, s.slug, s.name, s.description, s.pattern::public.tile_pattern, s.tile_size,
       s.thickness, s.pieces, s.box_m2, s.featured
from (values
  ('field', 'field-square', 'Field Square', 'The plain 10 cm square. Each piece is chiselled by hand, so edges wander by a millimetre or two and no two sit exactly alike. Lay it with tight joints and let the glaze do the work.', 'square', '10 × 10 cm', 12, 50, 0.50, true),
  ('field', 'checker', 'Checker', 'Two glazes packed half and half in the same box. Straight-laid it reads as a floor; turned 45° it reads as a pattern.', 'checker', '10 × 10 cm', 12, 50, 0.50, false),
  ('field', 'scale', 'Scale', 'A fish-scale cut with a full half-round. Start from the bottom row and work up, keeping the points in line.', 'scale', '7 cm wide', 11, 204, 0.50, true),
  ('field', 'hexagon', 'Hexagon', 'A 9 cm hexagon for bathroom floors and splashbacks. Mixed glazes arrive sorted, so you decide how strict the repeat is.', 'hexagon', '9 cm across', 12, 72, 0.50, false),
  ('bejmat', 'bejmat-stretcher', 'Bejmat Stretcher', 'The long brick, laid in half bond. Thick enough for floors and hearths; the surface is left slightly uneven, which is what catches the light.', 'bejmat', '5 × 15 cm', 20, 66, 0.50, true),
  ('bejmat', 'bejmat-herringbone', 'Bejmat Herringbone', 'The same brick, calibrated a little tighter so the corners of a herringbone meet. Allow 15% extra: the perimeter is all cuts.', 'herringbone', '5 × 15 cm', 20, 66, 0.50, true),
  ('geometric', 'star-and-cross', 'Star and Cross', 'An eight-point star and the cross that fills the space around it. Packed as matched pairs, so the repeat closes.', 'star-cross', '14 cm star', 13, 52, 0.50, true),
  ('geometric', 'khatem', 'Khatem', 'A star inlaid with a star, mounted on mesh at the workshop. It sets like a 20 cm tile and needs no pattern drawing on site.', 'khatem', '20 × 20 cm sheet', 13, 12, 0.48, true),
  ('geometric', 'half-square', 'Half Square', 'A square split on the diagonal. Four rotations give pinwheels, zigzags or sawtooth borders from one box.', 'triangles', '10 cm, cut on the diagonal', 12, 100, 0.50, false)
) as s (collection, slug, name, description, pattern, tile_size, thickness, pieces, box_m2, featured)
join public.collections c on c.slug = s.collection
on conflict (slug) do nothing;

insert into public.product_variants (
  product_id, sku, name, color_family, palette, price_cents, stock, position
)
select p.id, s.sku, s.name, s.family::public.color_family, s.palette, s.price, s.stock, s.position
from (values
  ('field-square', 'SQ-CBT', 'Cobalt', 'blue', array['#1f4aa0'], 36000, 64, 1),
  ('field-square', 'SQ-MLK', 'Milk', 'white', array['#e9e6dc'], 29000, 140, 2),
  ('field-square', 'SQ-BTL', 'Bottle', 'green', array['#1d5a44'], 34000, 88, 3),
  ('field-square', 'SQ-SFR', 'Saffron', 'yellow', array['#d79a1e'], 36000, 22, 4),
  ('field-square', 'SQ-SOT', 'Soot', 'black', array['#23272b'], 31000, 70, 5),
  ('checker', 'CK-SOT', 'Soot and Milk', 'black', array['#262a2e', '#e9e6dc'], 33000, 58, 1),
  ('checker', 'CK-BTL', 'Bottle and Milk', 'green', array['#1d5a44', '#e9e6dc'], 34500, 40, 2),
  ('checker', 'CK-OXB', 'Oxblood and Rose', 'red', array['#7c2a26', '#d8a79a'], 35500, 6, 3),
  ('scale', 'SC-SEA', 'Sea Glass', 'green', array['#7fb5a3'], 42000, 36, 1),
  ('scale', 'SC-CBT', 'Cobalt', 'blue', array['#234fa8'], 45000, 28, 2),
  ('scale', 'SC-MLK', 'Milk', 'white', array['#ebe8de'], 39000, 44, 3),
  ('hexagon', 'HX-SKY', 'Sky and Milk', 'blue', array['#7aa6c9', '#e8e6de'], 41000, 33, 1),
  ('hexagon', 'HX-KLN', 'Three Glaze', 'green', array['#1d5a44', '#e8e6de', '#d79a1e'], 43000, 25, 2),
  ('hexagon', 'HX-SOT', 'Soot', 'black', array['#282c30'], 38000, 0, 3),
  ('bejmat-stretcher', 'BJ-CLY', 'Bare Clay', 'red', array['#b8674a'], 24000, 160, 1),
  ('bejmat-stretcher', 'BJ-MLK', 'Milk', 'white', array['#e9e6dc'], 30000, 95, 2),
  ('bejmat-stretcher', 'BJ-BTL', 'Bottle', 'green', array['#22614a'], 35000, 47, 3),
  ('bejmat-herringbone', 'BH-BTL', 'Bottle', 'green', array['#22614a'], 37000, 52, 1),
  ('bejmat-herringbone', 'BH-CLY', 'Bare Clay', 'red', array['#b8674a'], 26500, 80, 2),
  ('bejmat-herringbone', 'BH-CBT', 'Cobalt', 'blue', array['#1f4aa0'], 39000, 18, 3),
  ('star-and-cross', 'ST-FES', 'Fès Blue', 'blue', array['#1f4aa0', '#e9e6dc'], 58000, 30, 1),
  ('star-and-cross', 'ST-BTL', 'Bottle and Saffron', 'green', array['#1d5a44', '#d79a1e'], 60000, 16, 2),
  ('star-and-cross', 'ST-OXB', 'Oxblood and Milk', 'red', array['#7c2a26', '#e9e6dc'], 58000, 21, 3),
  ('khatem', 'KH-GRN', 'Garden', 'green', array['#1d5a44', '#e9e6dc', '#7c2a26', '#7fb5a3'], 96000, 11, 1),
  ('khatem', 'KH-FES', 'Fès Blue', 'blue', array['#1f4aa0', '#e9e6dc', '#d79a1e', '#1d5a44'], 96000, 14, 2),
  ('khatem', 'KH-NGT', 'Night', 'black', array['#23272b', '#e9e6dc', '#234fa8', '#8a8f94'], 92000, 4, 3),
  ('half-square', 'HS-SFR', 'Saffron and Milk', 'yellow', array['#d79a1e', '#e9e6dc'], 38000, 34, 1),
  ('half-square', 'HS-CBT', 'Cobalt and Sky', 'blue', array['#1f4aa0', '#9fbfd8'], 39500, 27, 2),
  ('half-square', 'HS-OXB', 'Oxblood and Clay', 'red', array['#7c2a26', '#c98468'], 38000, 19, 3)
) as s (product, sku, name, family, palette, price, stock, position)
join public.products p on p.slug = s.product
on conflict (sku) do nothing;
