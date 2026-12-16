/**
 * Draws a wall of zellige as an SVG string.
 *
 * A product stores a pattern name and one to four glaze colours, nothing else.
 * Each pattern below describes one repeat unit; every piece in it gets a slightly
 * different tone, a wandering edge and a soft highlight, the way hand-cut tile
 * looks on a wall. The unit is then repeated to fill the requested view.
 *
 * Pure and dependency-free, so the server route and the admin preview share it.
 */

export const TILE_PATTERNS = [
  "square",
  "checker",
  "bejmat",
  "herringbone",
  "triangles",
  "hexagon",
  "scale",
  "star-cross",
  "khatem",
] as const;

export type TilePattern = (typeof TILE_PATTERNS)[number];

export const TILE_VIEWS = {
  thumb: { width: 168, height: 168 },
  card: { width: 360, height: 450 },
  wall: { width: 1440, height: 810 },
} as const;

export type TileView = keyof typeof TILE_VIEWS;

export const GROUTS = { light: "#d5d2c8", dark: "#34383a" } as const;

export type Grout = keyof typeof GROUTS;

type Point = readonly [x: number, y: number];
type Bounds = readonly [left: number, top: number, right: number, bottom: number];
type Piece = { path: string; bounds: Bounds; glaze: number };
type Unit = { width: number; height: number; pieces: Piece[]; rotate?: number };
type Random = () => number;

/** Small seeded generator: the same product must always draw the same wall. */
function seededRandom(seed: string): Random {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (value: number) => Math.round(value * 10) / 10;

function polygon(points: readonly Point[], glaze: number, random: Random, wobble = 0.9): Piece {
  const moved = points.map(([x, y]): Point => [
    round(x + (random() - 0.5) * 2 * wobble),
    round(y + (random() - 0.5) * 2 * wobble),
  ]);
  const xs = moved.map(([x]) => x);
  const ys = moved.map(([, y]) => y);
  return {
    path: `M${moved.map(([x, y]) => `${x} ${y}`).join("L")}Z`,
    bounds: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    glaze,
  };
}

const rect = (x: number, y: number, w: number, h: number): Point[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

/** Eight-point star: two overlapping squares with corners at `radius`. */
function star(cx: number, cy: number, radius: number): Point[] {
  const inner = (radius * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  return Array.from({ length: 16 }, (_, i): Point => {
    const r = i % 2 === 0 ? radius : inner;
    const angle = (i * Math.PI) / 8;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  });
}

/** The shape left between four touching stars, centred on (cx, cy). */
function cross(cx: number, cy: number, radius: number): Point[] {
  const points: Point[] = [];
  const corners: Point[] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  corners.forEach(([sx, sy], quadrant) => {
    const outline = star(cx + sx * radius, cy + sy * radius, radius);
    // Four outline points of that star face this cross.
    const start = (12 + quadrant * 4) % 16;
    for (let step = 0; step < 4; step++) points.push(outline[(start - step + 16) % 16]);
  });
  return points;
}

const units: Record<TilePattern, (random: Random, glazes: number) => Unit> = {
  square(random, glazes) {
    const size = 40, count = 8;
    const pieces: Piece[] = [];
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        // Extra glazes are scattered through the field, about one tile in eight.
        const glaze = glazes > 1 && random() < 0.13 ? 1 + Math.floor(random() * (glazes - 1)) : 0;
        pieces.push(polygon(rect(x * size, y * size, size, size), glaze, random));
      }
    }
    return { width: size * count, height: size * count, pieces };
  },

  checker(random) {
    const size = 40, count = 8;
    const pieces: Piece[] = [];
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        pieces.push(polygon(rect(x * size, y * size, size, size), (x + y) % 2, random));
      }
    }
    return { width: size * count, height: size * count, pieces };
  },

  bejmat(random) {
    const w = 90, h = 30, columns = 4, rows = 12;
    const pieces: Piece[] = [];
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < columns; x++) {
        const offset = y % 2 === 0 ? 0 : w / 2;
        pieces.push(polygon(rect(x * w + offset, y * h, w, h), (x + y) % 2, random));
      }
    }
    return { width: w * columns, height: h * rows, pieces };
  },

  herringbone(random) {
    const cell = 25, count = 12;
    const pieces: Piece[] = [];
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        const diagonal = (((x - y) % 6) + 6) % 6;
        if (diagonal === 0) {
          pieces.push(polygon(rect(x * cell, y * cell, cell * 3, cell), 0, random));
        } else if (diagonal === 5) {
          pieces.push(polygon(rect(x * cell, y * cell, cell, cell * 3), 1, random));
        }
      }
    }
    return { width: cell * count, height: cell * count, pieces, rotate: 45 };
  },

  triangles(random) {
    const size = 60, count = 4;
    const pieces: Piece[] = [];
    for (let row = 0; row < count; row++) {
      for (let column = 0; column < count; column++) {
        const x = column * size, y = row * size;
        const a: Point = [x, y], b: Point = [x + size, y];
        const c: Point = [x + size, y + size], d: Point = [x, y + size];
        // Alternating the diagonal turns four squares into a pinwheel.
        const turned = (row + column) % 2 === 0;
        const flip = row % 2 === 0 ? 0 : 1;
        pieces.push(polygon(turned ? [a, b, c] : [a, b, d], flip, random));
        pieces.push(polygon(turned ? [a, c, d] : [b, c, d], 1 - flip, random));
      }
    }
    return { width: size * count, height: size * count, pieces };
  },

  hexagon(random, glazes) {
    const radius = 27, width = Math.sqrt(3) * radius, step = radius * 1.5, count = 6;
    const pieces: Piece[] = [];
    for (let row = 0; row < count; row++) {
      for (let column = 0; column < count; column++) {
        const cx = (column + 0.5 + (row % 2) / 2) * width;
        const cy = row * step + radius;
        // Axial coordinates give a clean three-colouring of the grid.
        const q = column - (row - (row % 2)) / 2;
        const third = (((q - row) % 3) + 3) % 3;
        const glaze = glazes === 2 ? (third === 0 ? 0 : 1) : third;
        const points = Array.from({ length: 6 }, (_, i): Point => {
          const angle = (Math.PI / 3) * i - Math.PI / 2;
          return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
        });
        pieces.push(polygon(points, glaze, random));
      }
    }
    return { width: width * count, height: step * count, pieces };
  },

  scale(random) {
    const r = 30, columns = 6, rows = 12;
    const pieces: Piece[] = [];
    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        const cx = column * 2 * r + (row % 2) * r;
        const cy = row * r;
        pieces.push({
          path:
            `M${cx - r} ${cy}A${r} ${r} 0 0 0 ${cx + r} ${cy}` +
            `A${r} ${r} 0 0 1 ${cx} ${cy - r}A${r} ${r} 0 0 1 ${cx - r} ${cy}Z`,
          bounds: [cx - r, cy - r, cx + r, cy + r],
          glaze: random() < 0.5 ? 0 : 1,
        });
      }
    }
    return { width: columns * 2 * r, height: rows * r, pieces };
  },

  "star-cross"(random) {
    const size = 90, count = 4, radius = size / 2;
    const pieces: Piece[] = [];
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        pieces.push(polygon(star((x + 0.5) * size, (y + 0.5) * size, radius), 0, random, 0.6));
        pieces.push(polygon(cross(x * size, y * size, radius), 1, random, 0.6));
      }
    }
    return { width: size * count, height: size * count, pieces };
  },

  khatem(random) {
    const size = 120, count = 3, radius = size / 2;
    const pieces: Piece[] = [];
    for (let y = 0; y < count; y++) {
      for (let x = 0; x < count; x++) {
        const cx = (x + 0.5) * size, cy = (y + 0.5) * size;
        pieces.push(polygon(cross(x * size, y * size, radius), 1, random, 0.5));
        pieces.push(polygon(star(x * size, y * size, radius * 0.3), 2, random, 0.4));
        pieces.push(polygon(star(cx, cy, radius), 0, random, 0.5));
        pieces.push(polygon(star(cx, cy, radius * 0.7), 1, random, 0.5));
        pieces.push(polygon(star(cx, cy, radius * 0.5), 3, random, 0.4));
        pieces.push(polygon(star(cx, cy, radius * 0.24), 2, random, 0.3));
      }
    }
    return { width: size * count, height: size * count, pieces };
  },
};

/** Moves a colour towards white (positive) or black (negative). */
function shade(hex: string, amount: number): string {
  const target = amount > 0 ? 255 : 0;
  const weight = Math.abs(amount);
  return `#${[1, 3, 5]
    .map((i) => {
      const channel = parseInt(hex.slice(i, i + 2), 16);
      return Math.round(channel + (target - channel) * weight).toString(16).padStart(2, "0");
    })
    .join("")}`;
}

/** Copies of a piece that spill over the unit's edge and must reappear opposite. */
function wrapOffsets([left, top, right, bottom]: Bounds, width: number, height: number): Point[] {
  const offsets: Point[] = [];
  for (const dx of [-width, 0, width]) {
    for (const dy of [-height, 0, height]) {
      const visible = right + dx > -1 && left + dx < width + 1 && bottom + dy > -1 && top + dy < height + 1;
      if (visible) offsets.push([dx, dy]);
    }
  }
  return offsets;
}

const HIGHLIGHTS = [
  'x1="0" y1="0" x2="1" y2="1"',
  'x1="1" y1="0" x2="0.2" y2="1"',
  'x1="0.3" y1="1" x2="0.6" y2="0"',
];

export function isTilePattern(value: string): value is TilePattern {
  return (TILE_PATTERNS as readonly string[]).includes(value);
}

export function renderTiles(
  pattern: TilePattern,
  palette: readonly string[],
  { view = "card", grout = "light" }: { view?: TileView; grout?: Grout } = {},
): string {
  const random = seededRandom(pattern);
  const unit = units[pattern](random, palette.length);
  const { width, height } = TILE_VIEWS[view];
  const unitWidth = round(unit.width), unitHeight = round(unit.height);

  const shapes = unit.pieces
    .map(({ path, bounds, glaze }) => {
      const base = palette[glaze % palette.length];
      const fill = shade(base, (random() - 0.55) * 0.26);
      const highlight = Math.floor(random() * HIGHLIGHTS.length);
      const gloss = round(0.35 + random() * 0.65);
      return wrapOffsets(bounds, unitWidth, unitHeight)
        .map(([dx, dy]) => {
          const move = dx || dy ? ` transform="translate(${dx} ${dy})"` : "";
          return (
            `<g${move}><path d="${path}" fill="${fill}"/>` +
            `<path d="${path}" fill="url(#g${highlight})" fill-opacity="${gloss}" stroke="${GROUTS[grout]}"/></g>`
          );
        })
        .join("");
    })
    .join("");

  const gradients = HIGHLIGHTS.map(
    (direction, i) =>
      `<linearGradient id="g${i}" ${direction}><stop stop-color="#fff" stop-opacity=".26"/>` +
      `<stop offset=".45" stop-color="#fff" stop-opacity="0"/>` +
      `<stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>`,
  ).join("");

  const rotate = unit.rotate ? ` patternTransform="rotate(${unit.rotate})"` : "";

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice">` +
    `<defs>${gradients}<pattern id="p" width="${unitWidth}" height="${unitHeight}" patternUnits="userSpaceOnUse"${rotate}>` +
    `<rect width="100%" height="100%" fill="${GROUTS[grout]}"/>` +
    `<g stroke-width="1.8" stroke-linejoin="round">${shapes}</g></pattern></defs>` +
    `<rect width="${width}" height="${height}" fill="url(#p)"/></svg>`
  );
}

/** Bump when the drawing changes: image responses are cached as immutable. */
const RENDER_VERSION = 1;

export function tileUrl(
  pattern: TilePattern,
  palette: readonly string[],
  { view = "card", grout = "light" }: { view?: TileView; grout?: Grout } = {},
): string {
  const colours = palette.map((hex) => hex.slice(1)).join("-");
  return `/tiles/${pattern}/${colours}?view=${view}&grout=${grout}&v=${RENDER_VERSION}`;
}
