-- Demo catalogue. The photos are from Unsplash; README.md credits the photographers.
-- Safe to run twice.

insert into public.collections (slug, name, description, position) values
  ('audio', 'Audio', 'Headphones, earbuds and a speaker that fills a kitchen.', 1),
  ('desk', 'Desk', 'What your hands and eyes are on all day.', 2),
  ('power', 'Power', 'Fewer chargers in the bag, enough watts for all of it.', 3)
on conflict (slug) do nothing;

insert into public.shipping_zones (name, fees, free_over, eta_days, position) values
  ('Europe', '{"USD": 900, "EUR": 800, "GBP": 700}', '{"USD": 11000, "EUR": 10000, "GBP": 8500}', '2–4 days', 1),
  ('North America', '{"USD": 1200, "EUR": 1100, "GBP": 1000}', '{"USD": 15000, "EUR": 14000, "GBP": 12000}', '3–5 days', 2),
  ('Asia Pacific', '{"USD": 1700, "EUR": 1600, "GBP": 1400}', '{"USD": 25000, "EUR": 23000, "GBP": 20000}', '4–7 days', 3),
  ('Middle East and Africa', '{"USD": 1900, "EUR": 1800, "GBP": 1600}', '{"USD": 25000, "EUR": 23000, "GBP": 20000}', '4–8 days', 4)
on conflict (name) do nothing;

insert into public.countries (code, name, zone_id, currency, plug, needs_region, needs_postal_code)
select s.code, s.name, z.id, s.currency::public.currency, s.plug::public.plug_type, s.region, s.postal
from (values
  ('AT', 'Austria', 'Europe', 'EUR', 'C', false, true),
  ('BE', 'Belgium', 'Europe', 'EUR', 'C', false, true),
  ('CZ', 'Czechia', 'Europe', 'EUR', 'C', false, true),
  ('DK', 'Denmark', 'Europe', 'EUR', 'C', false, true),
  ('FI', 'Finland', 'Europe', 'EUR', 'C', false, true),
  ('FR', 'France', 'Europe', 'EUR', 'C', false, true),
  ('DE', 'Germany', 'Europe', 'EUR', 'C', false, true),
  ('GR', 'Greece', 'Europe', 'EUR', 'C', false, true),
  ('IE', 'Ireland', 'Europe', 'EUR', 'G', false, true),
  ('IT', 'Italy', 'Europe', 'EUR', 'C', false, true),
  ('NL', 'Netherlands', 'Europe', 'EUR', 'C', false, true),
  ('NO', 'Norway', 'Europe', 'EUR', 'C', false, true),
  ('PL', 'Poland', 'Europe', 'EUR', 'C', false, true),
  ('PT', 'Portugal', 'Europe', 'EUR', 'C', false, true),
  ('ES', 'Spain', 'Europe', 'EUR', 'C', false, true),
  ('SE', 'Sweden', 'Europe', 'EUR', 'C', false, true),
  ('CH', 'Switzerland', 'Europe', 'EUR', 'C', false, true),
  ('GB', 'United Kingdom', 'Europe', 'GBP', 'G', false, true),
  ('CA', 'Canada', 'North America', 'USD', 'A', true, true),
  ('MX', 'Mexico', 'North America', 'USD', 'A', true, true),
  ('US', 'United States', 'North America', 'USD', 'A', true, true),
  ('AU', 'Australia', 'Asia Pacific', 'USD', 'I', true, true),
  ('HK', 'Hong Kong', 'Asia Pacific', 'USD', 'G', false, false),
  ('JP', 'Japan', 'Asia Pacific', 'USD', 'A', true, true),
  ('MY', 'Malaysia', 'Asia Pacific', 'USD', 'G', false, true),
  ('NZ', 'New Zealand', 'Asia Pacific', 'USD', 'I', false, true),
  ('SG', 'Singapore', 'Asia Pacific', 'USD', 'G', false, true),
  ('KR', 'South Korea', 'Asia Pacific', 'USD', 'C', false, true),
  ('TW', 'Taiwan', 'Asia Pacific', 'USD', 'A', false, true),
  ('EG', 'Egypt', 'Middle East and Africa', 'USD', 'C', false, true),
  ('MA', 'Morocco', 'Middle East and Africa', 'EUR', 'C', false, true),
  ('QA', 'Qatar', 'Middle East and Africa', 'USD', 'G', false, false),
  ('SA', 'Saudi Arabia', 'Middle East and Africa', 'USD', 'G', false, true),
  ('TR', 'Türkiye', 'Middle East and Africa', 'EUR', 'C', false, true),
  ('AE', 'United Arab Emirates', 'Middle East and Africa', 'USD', 'G', false, false)
) as s (code, name, zone, currency, plug, region, postal)
join public.shipping_zones z on z.name = s.zone
on conflict (code) do nothing;

insert into public.products (
  collection_id, slug, name, summary, description, has_plug, is_featured, specs
)
select c.id, s.slug, s.name, s.summary, s.description, s.has_plug, s.featured, s.specs::jsonb
from (values
  ('audio', 'arc', 'Arc', 'Wireless noise-cancelling headphones',
   'Over-ear headphones for long flights and loud offices. They fold flat into a hard case, and the ear pads come off and cost less to replace than the headphones.',
   false, true,
   '[{"label":"Type","value":"Over-ear, closed back"},{"label":"Noise cancelling","value":"Yes"},{"label":"Battery","value":"38 hours"},{"label":"Connection","value":"Bluetooth 5.4, 3.5 mm"},{"label":"Charging","value":"USB-C"},{"label":"Weight","value":"248 g"},{"label":"Warranty","value":"3 years"}]'),
  ('audio', 'arc-studio', 'Arc Studio', 'Studio headphones for mixing',
   'Flat tuning and deep, soft pads for a full day in the chair. The cups turn outwards so you can listen with one ear. The 3 m cable detaches.',
   false, false,
   '[{"label":"Type","value":"Over-ear, closed back"},{"label":"Noise cancelling","value":"No"},{"label":"Battery","value":"None needed"},{"label":"Connection","value":"3.5 mm, 6.3 mm adapter"},{"label":"Weight","value":"265 g"},{"label":"Warranty","value":"5 years"}]'),
  ('audio', 'pip', 'Pip', 'Earbuds with a pocket-size case',
   'Small earbuds that stay put on a run and leave nothing hanging below the ear. Four sizes of tips are in the box.',
   false, true,
   '[{"label":"Type","value":"In-ear"},{"label":"Noise cancelling","value":"Yes"},{"label":"Battery","value":"7 hours, 28 with case"},{"label":"Connection","value":"Bluetooth 5.4"},{"label":"Charging","value":"USB-C, Qi"},{"label":"Weight","value":"4.8 g each"},{"label":"Warranty","value":"2 years"}]'),
  ('audio', 'pip-stem', 'Pip Stem', 'Everyday earbuds with a stem',
   'The microphone sits closer to your mouth, so calls come through clearly on a windy street. Press the stem to pause.',
   false, false,
   '[{"label":"Type","value":"In-ear, with stem"},{"label":"Noise cancelling","value":"No"},{"label":"Battery","value":"6 hours, 24 with case"},{"label":"Connection","value":"Bluetooth 5.3"},{"label":"Charging","value":"USB-C"},{"label":"Weight","value":"4.1 g each"},{"label":"Warranty","value":"2 years"}]'),
  ('audio', 'drum', 'Drum', 'Room speaker for shelf or counter',
   'Sound in every direction, so it does not matter where in the room you stand. Pair two for stereo.',
   true, false,
   '[{"label":"Type","value":"Room speaker"},{"label":"Output","value":"40 W"},{"label":"Connection","value":"Bluetooth 5.4, Wi-Fi, 3.5 mm"},{"label":"Weight","value":"2.1 kg"},{"label":"Warranty","value":"3 years"}]'),
  ('audio', 'pebble', 'Pebble', 'Pocket speaker on a strap',
   'Hang it from a tent, a tap or a bag. It survives rain and fits in a coat pocket.',
   false, false,
   '[{"label":"Type","value":"Portable speaker"},{"label":"Output","value":"5 W"},{"label":"Battery","value":"10 hours"},{"label":"Connection","value":"Bluetooth 5.3"},{"label":"Charging","value":"USB-C"},{"label":"Weight","value":"185 g"},{"label":"Warranty","value":"2 years"}]'),
  ('desk', 'row-75', 'Row 75', 'Compact mechanical keyboard',
   'A 75% layout with arrows and a function row, on switches you can pull and replace. Escape and the light key are orange, so you find them without looking.',
   false, false,
   '[{"label":"Layout","value":"75%, 84 keys"},{"label":"Switches","value":"Hot-swap, 45 g tactile"},{"label":"Connection","value":"Bluetooth, USB-C"},{"label":"Battery","value":"4 months"},{"label":"Weight","value":"790 g"},{"label":"Warranty","value":"3 years"}]'),
  ('desk', 'row-retro', 'Row Retro', 'Mechanical keyboard in three colours',
   'The Row with taller, sculpted keys in cream, teal and coral. The lettering is moulded through the cap, so it does not wear off.',
   false, true,
   '[{"label":"Layout","value":"75%, 81 keys"},{"label":"Switches","value":"Hot-swap, 50 g linear"},{"label":"Connection","value":"Bluetooth, USB-C"},{"label":"Battery","value":"4 months"},{"label":"Weight","value":"980 g"},{"label":"Warranty","value":"3 years"}]'),
  ('desk', 'glide', 'Glide', 'Quiet wireless mouse',
   'Rubber sides for a steady grip, and two buttons under the thumb. The click is one you feel but your neighbour does not hear.',
   false, false,
   '[{"label":"Type","value":"Wireless"},{"label":"Sensor","value":"200–4,000 dpi"},{"label":"Connection","value":"Bluetooth, USB receiver"},{"label":"Battery","value":"12 months"},{"label":"Weight","value":"88 g"},{"label":"Warranty","value":"2 years"}]'),
  ('desk', 'glide-mesh', 'Glide Mesh', 'Light wired mouse for games',
   'A shell full of holes takes the weight down to 67 g. The cable is soft enough that you stop noticing it.',
   false, false,
   '[{"label":"Type","value":"Wired"},{"label":"Sensor","value":"400–12,000 dpi"},{"label":"Connection","value":"USB-A, 2 m cable"},{"label":"Battery","value":"None needed"},{"label":"Weight","value":"67 g"},{"label":"Warranty","value":"2 years"}]'),
  ('desk', 'field-27', 'Field 27', '27-inch 4K monitor, one cable',
   'Plug in one USB-C cable and the laptop charges while the picture appears. The stand lifts and tilts.',
   true, true,
   '[{"label":"Screen","value":"27 inches, flat"},{"label":"Resolution","value":"3840 × 2160, 60 Hz"},{"label":"Connection","value":"USB-C 90 W, HDMI 2.1"},{"label":"Weight","value":"6.4 kg with stand"},{"label":"Warranty","value":"3 years"}]'),
  ('desk', 'field-34', 'Field 34', '34-inch curved ultrawide monitor',
   'Room for three windows side by side without a seam in the middle. The curve keeps the edges at the same distance as the centre.',
   true, false,
   '[{"label":"Screen","value":"34 inches, curved"},{"label":"Resolution","value":"3440 × 1440, 144 Hz"},{"label":"Connection","value":"DisplayPort 1.4, 2 × HDMI 2.1"},{"label":"Weight","value":"7.9 kg with stand"},{"label":"Warranty","value":"3 years"}]'),
  ('desk', 'peer', 'Peer', '4K webcam for the top of your screen',
   'It handles a window behind you and keeps you in focus when you lean in. The clamp fits screens up to 35 mm thick.',
   false, false,
   '[{"label":"Resolution","value":"4K 30, 1080p 60"},{"label":"Connection","value":"USB-C"},{"label":"Weight","value":"140 g"},{"label":"Warranty","value":"2 years"}]'),
  ('power', 'brick-67', 'Brick 67', '67 W charger with cable',
   'Charges a 13-inch laptop or brings a phone to half in about twenty minutes. The cable is in the box.',
   true, true,
   '[{"label":"Output","value":"67 W"},{"label":"Ports","value":"1 × USB-A"},{"label":"Input","value":"100–240 V"},{"label":"Weight","value":"118 g"},{"label":"Warranty","value":"2 years"}]'),
  ('power', 'brick-20', 'Brick 20', 'Small charger for a phone',
   'The one to leave in a travel bag. It charges a phone, earbuds or a watch.',
   true, false,
   '[{"label":"Output","value":"20 W"},{"label":"Ports","value":"1 × USB-C"},{"label":"Input","value":"100–240 V"},{"label":"Weight","value":"42 g"},{"label":"Warranty","value":"2 years"}]'),
  ('power', 'slab', 'Slab', '10,000 mAh power bank',
   'Two phone charges in an aluminium case. At 37 Wh it is well under the 100 Wh limit most airlines set for hand luggage.',
   false, false,
   '[{"label":"Output","value":"20 W"},{"label":"Capacity","value":"10,000 mAh, 37 Wh"},{"label":"Ports","value":"1 × USB-C, 1 × USB-A"},{"label":"Weight","value":"215 g"},{"label":"Warranty","value":"2 years"}]'),
  ('power', 'junction', 'Junction', 'USB-C hub with card readers',
   'Plugs into a laptop or tablet and gives you back the ports it lost. The aluminium case doubles as the heat sink.',
   false, false,
   '[{"label":"Ports","value":"2 × USB-A, HDMI, SD, microSD"},{"label":"Connection","value":"USB-C, fixed cable"},{"label":"Weight","value":"74 g"},{"label":"Warranty","value":"2 years"}]'),
  ('power', 'cord', 'Cord', 'One cable, three plugs',
   'USB-C, Lightning and micro-USB on one braided lead, so the whole family charges from one socket.',
   false, true,
   '[{"label":"Output","value":"15 W"},{"label":"Ports","value":"USB-A to USB-C, Lightning, micro-USB"},{"label":"Weight","value":"46 g"},{"label":"Warranty","value":"2 years"}]')
) as s (collection, slug, name, summary, description, has_plug, featured, specs)
join public.collections c on c.slug = s.collection
on conflict (slug) do nothing;

-- Photos are cropped to 4:3 by the image server. fp-x and fp-y say where the
-- product sits when it is not in the middle. Prices are whole units here, cents
-- in the table.
insert into public.product_variants (
  product_id, sku, name, color_family, swatch, photos, prices, stock, position
)
select p.id, s.sku, s.name, s.family::public.color_family, s.swatch,
       array(
         select 'https://images.unsplash.com/' || split_part(photo, '&', 1)
                || '?w=1600&h=1200&fit=crop&q=80' || substr(photo, length(split_part(photo, '&', 1)) + 1)
         from unnest(s.photos) with ordinality as list (photo, n) order by n
       ),
       jsonb_build_object('USD', s.usd * 100, 'EUR', s.eur * 100, 'GBP', s.gbp * 100), s.stock, s.position
from (values
  ('arc', 'ARC-INK', 'Ink', 'black', '#25282d', array['photo-1505740106531-4243f3831c78', 'photo-1505740420928-5e560c06d30e&crop=focalpoint&fp-x=.65'], 299, 289, 249, 88, 1),
  ('arc-studio', 'ARS-SGE', 'Sage', 'green', '#b9c3a4', array['photo-1693621947585-7b7d94149af4&crop=focalpoint&fp-x=.45'], 179, 169, 149, 41, 1),
  ('pip', 'PIP-INK', 'Ink', 'black', '#2b2a2c', array['photo-1655560378428-7605bda51749'], 149, 139, 119, 96, 1),
  ('pip-stem', 'PST-LLC', 'Lilac', 'white', '#cdb4cf', array['photo-1627989580309-bfaf3e58af6f'], 79, 75, 65, 0, 1),
  ('drum', 'DRM-INK', 'Ink', 'black', '#2a2d31', array['photo-1507878566509-a0dbe19677a5&crop=focalpoint&fp-y=.62'], 219, 209, 179, 47, 1),
  ('pebble', 'PBL-CHK', 'Chalk', 'white', '#e9ebea', array['photo-1582978571763-2d039e56f0c3'], 49, 45, 39, 120, 1),
  ('row-75', 'ROW-INK', 'Ink', 'black', '#3a3d42', array['photo-1618384887929-16ec33fab9ef'], 139, 129, 115, 58, 1),
  ('row-retro', 'RTR-CRM', 'Cream', 'white', '#d9bfa0', array['photo-1760708551859-6559dc9640b8'], 169, 159, 139, 9, 1),
  ('glide', 'GLD-RED', 'Red', 'red', '#cf1f35', array['photo-1551515300-2d3b7bb80920&crop=focalpoint&fp-x=.55'], 69, 65, 55, 112, 1),
  ('glide-mesh', 'GLM-INK', 'Ink', 'black', '#2c2a2a', array['photo-1613141411244-0e4ac259d217', 'photo-1613141412501-9012977f1969'], 59, 55, 49, 64, 1),
  ('field-27', 'F27-INK', 'Ink', 'black', '#26282b', array['photo-1570485071395-29b575ea3b4e&crop=focalpoint&fp-y=.5'], 649, 629, 549, 26, 1),
  ('field-34', 'F34-INK', 'Ink', 'black', '#1f2022', array['photo-1666771410140-0573b232426e'], 799, 769, 679, 14, 1),
  ('peer', 'PER-SLV', 'Silver', 'grey', '#b9b2ae', array['photo-1762681290673-ba1ad4ea0875&crop=focalpoint&fp-y=.42'], 129, 119, 105, 61, 1),
  ('brick-67', 'B67-WHT', 'White', 'white', '#f1f1ee', array['photo-1731616103600-3fe7ccdc5a59'], 45, 42, 37, 210, 1),
  ('brick-20', 'B20-WHT', 'White', 'white', '#f4f3ef', array['photo-1586254116951-5263e2cdb44c&crop=focalpoint&fp-x=.75', 'photo-1586254116648-d33e0fada133&crop=focalpoint&fp-x=.75'], 19, 18, 15, 180, 1),
  ('slab', 'SLB-SLV', 'Silver', 'grey', '#b4b8b5', array['photo-1706275399494-fb26bbc5da63'], 59, 55, 49, 84, 1),
  ('slab', 'SLB-MRB', 'Marble', 'blue', '#b9c3e0', array['photo-1706275400998-7fc21c8cd8ed'], 69, 65, 55, 5, 2),
  ('junction', 'JCT-GRY', 'Graphite', 'grey', '#55585d', array['photo-1616578273461-3a99ce422de6&crop=focalpoint&fp-y=.65', 'photo-1616578781650-cd818fa41e57&crop=focalpoint&fp-y=.5'], 59, 55, 49, 72, 1),
  ('cord', 'CRD-ORG', 'Orange', 'red', '#ee5a2a', array['photo-1572721546624-05bf65ad7679'], 19, 18, 15, 140, 1)
) as s (product, sku, name, family, swatch, photos, usd, eur, gbp, stock, position)
join public.products p on p.slug = s.product
on conflict (sku) do nothing;
