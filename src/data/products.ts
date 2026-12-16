import type { Product } from "@/lib/types";

/**
 * What the shop sells. Prices are in cents and set per currency, never converted.
 * Edits made in /admin are kept in the browser, on top of this list.
 */
export const PRODUCTS: Product[] = [
  {
    id: "arc",
    slug: "arc",
    name: "Arc",
    category: "headphones",
    summary: "Wireless noise-cancelling headphones",
    description: "Over-ear headphones for long flights and loud offices. They fold flat into a hard case, and the ear pads come off and cost less to replace than the headphones.",
    highlights: [
      "Noise cancelling with three levels",
      "38 hours on one charge",
      "Connects to two devices at once"
    ],
    in_box: [
      "Arc headphones",
      "Hard case",
      "USB-C cable, 1 m",
      "3.5 mm cable, 1.2 m"
    ],
    specs: [
      { label: "Type", value: "Over-ear, closed back" },
      { label: "Noise cancelling", value: "Yes" },
      { label: "Battery", value: "38 hours" },
      { label: "Connection", value: "Bluetooth 5.4, 3.5 mm" },
      { label: "Charging", value: "USB-C" },
      { label: "Weight", value: "248 g" },
      { label: "Warranty", value: "3 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: true,
    variants: [
      {
        id: "ARC-INK",
        sku: "ARC-INK",
        name: "Ink",
        color_family: "black",
        swatch: "#25282d",
        photos: [
          "https://images.unsplash.com/photo-1505740106531-4243f3831c78?w=1600&h=1200&fit=crop&q=80",
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-x=.65"
        ],
        prices: { USD: 29900, EUR: 28900, GBP: 24900 },
        stock: 88,
        is_active: true
      }
    ]
  },
  {
    id: "arc-studio",
    slug: "arc-studio",
    name: "Arc Studio",
    category: "headphones",
    summary: "Studio headphones for mixing",
    description: "Flat tuning and deep, soft pads for a full day in the chair. The cups turn outwards so you can listen with one ear. The 3 m cable detaches.",
    highlights: [
      "Flat tuning for mixing",
      "Cups turn outwards for one-ear listening",
      "Every part can be replaced"
    ],
    in_box: [
      "Arc Studio headphones",
      "Detachable cable, 3 m",
      "6.3 mm adapter"
    ],
    specs: [
      { label: "Type", value: "Over-ear, closed back" },
      { label: "Noise cancelling", value: "No" },
      { label: "Battery", value: "None needed" },
      { label: "Connection", value: "3.5 mm, 6.3 mm adapter" },
      { label: "Weight", value: "265 g" },
      { label: "Warranty", value: "5 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "ARS-SGE",
        sku: "ARS-SGE",
        name: "Sage",
        color_family: "green",
        swatch: "#b9c3a4",
        photos: [
          "https://images.unsplash.com/photo-1693621947585-7b7d94149af4?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-x=.45"
        ],
        prices: { USD: 17900, EUR: 16900, GBP: 14900 },
        stock: 41,
        is_active: true
      }
    ]
  },
  {
    id: "drum",
    slug: "drum",
    name: "Drum",
    category: "speakers",
    summary: "Room speaker for shelf or counter",
    description: "Sound in every direction, so it does not matter where in the room you stand. Pair two for stereo.",
    highlights: [
      "Sound in every direction",
      "Pairs with a second one for stereo",
      "Wi-Fi, Bluetooth or cable"
    ],
    in_box: [
      "Drum speaker",
      "Power cable for your country",
      "3.5 mm cable, 1.5 m"
    ],
    specs: [
      { label: "Type", value: "Room speaker" },
      { label: "Output", value: "40 W" },
      { label: "Connection", value: "Bluetooth 5.4, Wi-Fi, 3.5 mm" },
      { label: "Weight", value: "2.1 kg" },
      { label: "Warranty", value: "3 years" }
    ],
    has_plug: true,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "DRM-INK",
        sku: "DRM-INK",
        name: "Ink",
        color_family: "black",
        swatch: "#2a2d31",
        photos: [
          "https://images.unsplash.com/photo-1507878566509-a0dbe19677a5?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-y=.62"
        ],
        prices: { USD: 21900, EUR: 20900, GBP: 17900 },
        stock: 47,
        is_active: true
      }
    ]
  },
  {
    id: "pebble",
    slug: "pebble",
    name: "Pebble",
    category: "speakers",
    summary: "Pocket speaker on a strap",
    description: "Hang it from a tent, a tap or a bag. It survives rain and fits in a coat pocket.",
    highlights: [
      "Survives rain",
      "10 hours of music",
      "Fits in a coat pocket"
    ],
    in_box: [
      "Pebble speaker",
      "Leather strap",
      "USB-C cable, 0.5 m"
    ],
    specs: [
      { label: "Type", value: "Portable speaker" },
      { label: "Output", value: "5 W" },
      { label: "Battery", value: "10 hours" },
      { label: "Connection", value: "Bluetooth 5.3" },
      { label: "Charging", value: "USB-C" },
      { label: "Weight", value: "185 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "PBL-CHK",
        sku: "PBL-CHK",
        name: "Chalk",
        color_family: "white",
        swatch: "#e9ebea",
        photos: [
          "https://images.unsplash.com/photo-1582978571763-2d039e56f0c3?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 4900, EUR: 4500, GBP: 3900 },
        stock: 120,
        is_active: true
      }
    ]
  },
  {
    id: "pip",
    slug: "pip",
    name: "Pip",
    category: "earbuds",
    summary: "Earbuds with a pocket-size case",
    description: "Small earbuds that stay put on a run and leave nothing hanging below the ear. Four sizes of tips are in the box.",
    highlights: [
      "Nothing hangs below the ear",
      "28 hours with the case",
      "Sweat and rain resistant"
    ],
    in_box: [
      "Pip earbuds",
      "Charging case",
      "Ear tips in four sizes",
      "USB-C cable, 0.5 m"
    ],
    specs: [
      { label: "Type", value: "In-ear" },
      { label: "Noise cancelling", value: "Yes" },
      { label: "Battery", value: "7 hours, 28 with case" },
      { label: "Connection", value: "Bluetooth 5.4" },
      { label: "Charging", value: "USB-C, Qi" },
      { label: "Weight", value: "4.8 g each" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: true,
    variants: [
      {
        id: "PIP-INK",
        sku: "PIP-INK",
        name: "Ink",
        color_family: "black",
        swatch: "#2b2a2c",
        photos: [
          "https://images.unsplash.com/photo-1655560378428-7605bda51749?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 14900, EUR: 13900, GBP: 11900 },
        stock: 96,
        is_active: true
      }
    ]
  },
  {
    id: "pip-stem",
    slug: "pip-stem",
    name: "Pip Stem",
    category: "earbuds",
    summary: "Everyday earbuds with a stem",
    description: "The microphone sits closer to your mouth, so calls come through clearly on a windy street. Press the stem to pause.",
    highlights: [
      "Clear calls in wind",
      "Press the stem to pause",
      "Light at 4.1 g each"
    ],
    in_box: [
      "Pip Stem earbuds",
      "Charging case",
      "Ear tips in three sizes",
      "USB-C cable, 0.5 m"
    ],
    specs: [
      { label: "Type", value: "In-ear, with stem" },
      { label: "Noise cancelling", value: "No" },
      { label: "Battery", value: "6 hours, 24 with case" },
      { label: "Connection", value: "Bluetooth 5.3" },
      { label: "Charging", value: "USB-C" },
      { label: "Weight", value: "4.1 g each" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "PST-LLC",
        sku: "PST-LLC",
        name: "Lilac",
        color_family: "white",
        swatch: "#cdb4cf",
        photos: [
          "https://images.unsplash.com/photo-1627989580309-bfaf3e58af6f?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 7900, EUR: 7500, GBP: 6500 },
        stock: 46,
        is_active: true
      }
    ]
  },
  {
    id: "field-27",
    slug: "field-27",
    name: "Field 27",
    category: "monitors",
    summary: "27-inch 4K monitor, one cable",
    description: "Plug in one USB-C cable and the laptop charges while the picture appears. The stand lifts and tilts.",
    highlights: [
      "One cable for picture and power",
      "Sharp 4K at 27 inches",
      "Stand lifts and tilts"
    ],
    in_box: [
      "Field 27 monitor",
      "Stand",
      "USB-C cable, 2 m",
      "Power cable for your country"
    ],
    specs: [
      { label: "Screen", value: "27 inches, flat" },
      { label: "Resolution", value: "3840 × 2160, 60 Hz" },
      { label: "Connection", value: "USB-C 90 W, HDMI 2.1" },
      { label: "Weight", value: "6.4 kg with stand" },
      { label: "Warranty", value: "3 years" }
    ],
    has_plug: true,
    is_active: true,
    is_featured: true,
    variants: [
      {
        id: "F27-INK",
        sku: "F27-INK",
        name: "Ink",
        color_family: "black",
        swatch: "#26282b",
        photos: [
          "https://images.unsplash.com/photo-1570485071395-29b575ea3b4e?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-y=.5"
        ],
        prices: { USD: 64900, EUR: 62900, GBP: 54900 },
        stock: 26,
        is_active: true
      }
    ]
  },
  {
    id: "field-34",
    slug: "field-34",
    name: "Field 34",
    category: "monitors",
    summary: "34-inch curved ultrawide monitor",
    description: "Room for three windows side by side without a seam in the middle. The curve keeps the edges at the same distance as the centre.",
    highlights: [
      "Three windows side by side",
      "144 Hz for games",
      "A curve that keeps edges readable"
    ],
    in_box: [
      "Field 34 monitor",
      "Stand",
      "DisplayPort cable, 2 m",
      "Power cable for your country"
    ],
    specs: [
      { label: "Screen", value: "34 inches, curved" },
      { label: "Resolution", value: "3440 × 1440, 144 Hz" },
      { label: "Connection", value: "DisplayPort 1.4, 2 × HDMI 2.1" },
      { label: "Weight", value: "7.9 kg with stand" },
      { label: "Warranty", value: "3 years" }
    ],
    has_plug: true,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "F34-INK",
        sku: "F34-INK",
        name: "Ink",
        color_family: "black",
        swatch: "#1f2022",
        photos: [
          "https://images.unsplash.com/photo-1666771410140-0573b232426e?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 79900, EUR: 76900, GBP: 67900 },
        stock: 14,
        is_active: true
      }
    ]
  },
  {
    id: "glide",
    slug: "glide",
    name: "Glide",
    category: "mice",
    summary: "Quiet wireless mouse",
    description: "Rubber sides for a steady grip, and two buttons under the thumb. The click is one you feel but your neighbour does not hear.",
    highlights: [
      "A click your neighbour will not hear",
      "12 months on one battery",
      "Two thumb buttons"
    ],
    in_box: [
      "Glide mouse",
      "USB receiver",
      "AA battery"
    ],
    specs: [
      { label: "Type", value: "Wireless" },
      { label: "Sensor", value: "200–4,000 dpi" },
      { label: "Connection", value: "Bluetooth, USB receiver" },
      { label: "Battery", value: "12 months" },
      { label: "Weight", value: "88 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "GLD-RED",
        sku: "GLD-RED",
        name: "Red",
        color_family: "red",
        swatch: "#cf1f35",
        photos: [
          "https://images.unsplash.com/photo-1551515300-2d3b7bb80920?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-x=.55"
        ],
        prices: { USD: 6900, EUR: 6500, GBP: 5500 },
        stock: 112,
        is_active: true
      }
    ]
  },
  {
    id: "glide-mesh",
    slug: "glide-mesh",
    name: "Glide Mesh",
    category: "mice",
    summary: "Light wired mouse for games",
    description: "A shell full of holes takes the weight down to 67 g. The cable is soft enough that you stop noticing it.",
    highlights: [
      "Only 67 g",
      "Soft cable that does not drag",
      "Sensor up to 12,000 dpi"
    ],
    in_box: [
      "Glide Mesh mouse",
      "Spare feet"
    ],
    specs: [
      { label: "Type", value: "Wired" },
      { label: "Sensor", value: "400–12,000 dpi" },
      { label: "Connection", value: "USB-A, 2 m cable" },
      { label: "Battery", value: "None needed" },
      { label: "Weight", value: "67 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "GLM-INK",
        sku: "GLM-INK",
        name: "Ink",
        color_family: "black",
        swatch: "#2c2a2a",
        photos: [
          "https://images.unsplash.com/photo-1613141411244-0e4ac259d217?w=1600&h=1200&fit=crop&q=80",
          "https://images.unsplash.com/photo-1613141412501-9012977f1969?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 5900, EUR: 5500, GBP: 4900 },
        stock: 0,
        is_active: true
      }
    ]
  },
  {
    id: "peer",
    slug: "peer",
    name: "Peer",
    category: "webcams",
    summary: "4K webcam for the top of your screen",
    description: "It handles a window behind you and keeps you in focus when you lean in. The clamp fits screens up to 35 mm thick.",
    highlights: [
      "Handles a bright window behind you",
      "Keeps you in focus",
      "Clamps to screens up to 35 mm"
    ],
    in_box: [
      "Peer webcam",
      "Screen clamp",
      "USB-C cable, 1.5 m"
    ],
    specs: [
      { label: "Resolution", value: "4K 30, 1080p 60" },
      { label: "Connection", value: "USB-C" },
      { label: "Weight", value: "140 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "PER-SLV",
        sku: "PER-SLV",
        name: "Silver",
        color_family: "grey",
        swatch: "#b9b2ae",
        photos: [
          "https://images.unsplash.com/photo-1762681290673-ba1ad4ea0875?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-y=.42"
        ],
        prices: { USD: 12900, EUR: 11900, GBP: 10500 },
        stock: 61,
        is_active: true
      }
    ]
  },
  {
    id: "row-75",
    slug: "row-75",
    name: "Row 75",
    category: "keyboards",
    summary: "Compact mechanical keyboard",
    description: "A 75% layout with arrows and a function row, on switches you can pull and replace. Escape and the light key are orange, so you find them without looking.",
    highlights: [
      "Swap switches without soldering",
      "Works with three devices",
      "Four months on a charge"
    ],
    in_box: [
      "Row 75 keyboard",
      "USB-C cable, 1.8 m",
      "Keycap and switch puller",
      "Keycaps for Mac and Windows"
    ],
    specs: [
      { label: "Layout", value: "75%, 84 keys" },
      { label: "Switches", value: "Hot-swap, 45 g tactile" },
      { label: "Connection", value: "Bluetooth, USB-C" },
      { label: "Battery", value: "4 months" },
      { label: "Weight", value: "790 g" },
      { label: "Warranty", value: "3 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "ROW-INK",
        sku: "ROW-INK",
        name: "Ink",
        color_family: "black",
        swatch: "#3a3d42",
        photos: [
          "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 13900, EUR: 12900, GBP: 11500 },
        stock: 58,
        is_active: true
      }
    ]
  },
  {
    id: "row-retro",
    slug: "row-retro",
    name: "Row Retro",
    category: "keyboards",
    summary: "Mechanical keyboard in three colours",
    description: "The Row with taller, sculpted keys in cream, teal and coral. The lettering is moulded through the cap, so it does not wear off.",
    highlights: [
      "Lettering that does not wear off",
      "Smooth linear switches",
      "Solid 980 g body"
    ],
    in_box: [
      "Row Retro keyboard",
      "USB-C cable, 1.8 m",
      "Keycap and switch puller"
    ],
    specs: [
      { label: "Layout", value: "75%, 81 keys" },
      { label: "Switches", value: "Hot-swap, 50 g linear" },
      { label: "Connection", value: "Bluetooth, USB-C" },
      { label: "Battery", value: "4 months" },
      { label: "Weight", value: "980 g" },
      { label: "Warranty", value: "3 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: true,
    variants: [
      {
        id: "RTR-CRM",
        sku: "RTR-CRM",
        name: "Cream",
        color_family: "white",
        swatch: "#d9bfa0",
        photos: [
          "https://images.unsplash.com/photo-1760708551859-6559dc9640b8?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 16900, EUR: 15900, GBP: 13900 },
        stock: 9,
        is_active: true
      }
    ]
  },
  {
    id: "brick-20",
    slug: "brick-20",
    name: "Brick 20",
    category: "chargers",
    summary: "Small charger for a phone",
    description: "The one to leave in a travel bag. It charges a phone, earbuds or a watch.",
    highlights: [
      "Weighs 42 g",
      "Charges a phone, earbuds or a watch",
      "Works from 100 to 240 V"
    ],
    in_box: [
      "Brick 20 charger",
      "Plug for your country"
    ],
    specs: [
      { label: "Output", value: "20 W" },
      { label: "Ports", value: "1 × USB-C" },
      { label: "Input", value: "100–240 V" },
      { label: "Weight", value: "42 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: true,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "B20-WHT",
        sku: "B20-WHT",
        name: "White",
        color_family: "white",
        swatch: "#f4f3ef",
        photos: [
          "https://images.unsplash.com/photo-1586254116951-5263e2cdb44c?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-x=.75",
          "https://images.unsplash.com/photo-1586254116648-d33e0fada133?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-x=.75"
        ],
        prices: { USD: 1900, EUR: 1800, GBP: 1500 },
        stock: 180,
        is_active: true
      }
    ]
  },
  {
    id: "brick-67",
    slug: "brick-67",
    name: "Brick 67",
    category: "chargers",
    summary: "67 W charger with cable",
    description: "Charges a 13-inch laptop or brings a phone to half in about twenty minutes. The cable is in the box.",
    highlights: [
      "Charges a 13-inch laptop",
      "Phone to half in about 20 minutes",
      "Cable included"
    ],
    in_box: [
      "Brick 67 charger",
      "USB-A to USB-C cable, 1 m",
      "Plug for your country"
    ],
    specs: [
      { label: "Output", value: "67 W" },
      { label: "Ports", value: "1 × USB-A" },
      { label: "Input", value: "100–240 V" },
      { label: "Weight", value: "118 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: true,
    is_active: true,
    is_featured: true,
    variants: [
      {
        id: "B67-WHT",
        sku: "B67-WHT",
        name: "White",
        color_family: "white",
        swatch: "#f1f1ee",
        photos: [
          "https://images.unsplash.com/photo-1731616103600-3fe7ccdc5a59?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 4500, EUR: 4200, GBP: 3700 },
        stock: 210,
        is_active: true
      }
    ]
  },
  {
    id: "cord",
    slug: "cord",
    name: "Cord",
    category: "cables",
    summary: "One cable, three plugs",
    description: "USB-C, Lightning and micro-USB on one braided lead, so the whole family charges from one socket.",
    highlights: [
      "USB-C, Lightning and micro-USB",
      "Braided lead",
      "1.2 m long"
    ],
    in_box: [
      "Cord cable",
      "Cable tie"
    ],
    specs: [
      { label: "Output", value: "15 W" },
      { label: "Ports", value: "USB-A to USB-C, Lightning, micro-USB" },
      { label: "Weight", value: "46 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: true,
    variants: [
      {
        id: "CRD-ORG",
        sku: "CRD-ORG",
        name: "Orange",
        color_family: "red",
        swatch: "#ee5a2a",
        photos: [
          "https://images.unsplash.com/photo-1572721546624-05bf65ad7679?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 1900, EUR: 1800, GBP: 1500 },
        stock: 140,
        is_active: true
      }
    ]
  },
  {
    id: "junction",
    slug: "junction",
    name: "Junction",
    category: "cables",
    summary: "USB-C hub with card readers",
    description: "Plugs into a laptop or tablet and gives you back the ports it lost. The aluminium case doubles as the heat sink.",
    highlights: [
      "Reads SD and microSD cards",
      "Monitor over HDMI",
      "Case doubles as a heat sink"
    ],
    in_box: [
      "Junction hub",
      "Pouch"
    ],
    specs: [
      { label: "Ports", value: "2 × USB-A, HDMI, SD, microSD" },
      { label: "Connection", value: "USB-C, fixed cable" },
      { label: "Weight", value: "74 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "JCT-GRY",
        sku: "JCT-GRY",
        name: "Graphite",
        color_family: "grey",
        swatch: "#55585d",
        photos: [
          "https://images.unsplash.com/photo-1616578273461-3a99ce422de6?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-y=.65",
          "https://images.unsplash.com/photo-1616578781650-cd818fa41e57?w=1600&h=1200&fit=crop&q=80&crop=focalpoint&fp-y=.5"
        ],
        prices: { USD: 5900, EUR: 5500, GBP: 4900 },
        stock: 72,
        is_active: true
      }
    ]
  },
  {
    id: "slab",
    slug: "slab",
    name: "Slab",
    category: "power-banks",
    summary: "10,000 mAh power bank",
    description: "Two phone charges in an aluminium case. At 37 Wh it is well under the 100 Wh limit most airlines set for hand luggage.",
    highlights: [
      "Two full phone charges",
      "Allowed in hand luggage",
      "Charges two devices at once"
    ],
    in_box: [
      "Slab power bank",
      "USB-C cable, 0.3 m"
    ],
    specs: [
      { label: "Output", value: "20 W" },
      { label: "Capacity", value: "10,000 mAh, 37 Wh" },
      { label: "Ports", value: "1 × USB-C, 1 × USB-A" },
      { label: "Weight", value: "215 g" },
      { label: "Warranty", value: "2 years" }
    ],
    has_plug: false,
    is_active: true,
    is_featured: false,
    variants: [
      {
        id: "SLB-SLV",
        sku: "SLB-SLV",
        name: "Silver",
        color_family: "grey",
        swatch: "#b4b8b5",
        photos: [
          "https://images.unsplash.com/photo-1706275399494-fb26bbc5da63?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 5900, EUR: 5500, GBP: 4900 },
        stock: 84,
        is_active: true
      },
      {
        id: "SLB-MRB",
        sku: "SLB-MRB",
        name: "Marble",
        color_family: "blue",
        swatch: "#b9c3e0",
        photos: [
          "https://images.unsplash.com/photo-1706275400998-7fc21c8cd8ed?w=1600&h=1200&fit=crop&q=80"
        ],
        prices: { USD: 6900, EUR: 6500, GBP: 5500 },
        stock: 5,
        is_active: true
      }
    ]
  }
];
