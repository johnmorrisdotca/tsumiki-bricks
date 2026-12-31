import { Euler, Quaternion } from "three";
import type { Bricks } from "./build.ts";
import type { Color } from "./colors.ts";

// Things for the land: houses, trees, lamps, boats and people. Places in studs, heights `y` in plates. Fronts look towards +z.
const TAU = Math.PI * 2;

/**
 * One of several colours for a place, scattered without a pattern.
 *
 * @param x - The place, to the right.
 * @param z - The place, towards the viewer.
 * @param l - The colours to choose from.
 * @returns One of them, and always the same one for the same place.
 * @example
 * ```ts
 * import { mix } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * console.log(mix(3, 4, ["green", "lime", "forest"]));
 * ```
 */
export const mix = (x: number, z: number, l: Color[]) => {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5;
  return l[Math.floor((n - Math.floor(n)) * l.length)];
};

/**
 * The colour of a window pane, dark by day. Give the part a `glow` below 0 to light it at night.
 *
 * @example
 * ```ts
 * import { Bricks, PANE } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * console.log(new Bricks().free(0, 1, 0, 1, 1, 0.2, PANE, { glow: -14 }).recs[0].c);
 * ```
 */
export const PANE = "#4a3a24";

/**
 * A house by its measures. Only the first four are needed.
 *
 * @example
 * ```ts
 * import { Bricks, type House, house } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const plan: House = { w: 8, d: 7, floors: 2, wall: "sky", top: "steps" };
 * const set = new Bricks();
 * house(set, 0, 0, 0, plan);
 * console.log(set.recs.length);
 * ```
 */
export interface House {
  /** Width of the front, in studs. */
  w: number;
  /** Depth, in studs. */
  d: number;
  /** Number of floors. */
  floors: number;
  /** The colour of the walls. */
  wall: Color;
  /** The colour of the roof; red if left out. */
  roof?: Color;
  /** The roof: a gable to the front, eaves to the front, a stepped gable, or flat. */
  top?: "gable" | "eaves" | "steps" | "flat";
  /** The colour of the door. */
  door?: Color;
  /** The colour of the window frames. */
  frame?: Color;
  /** The colour of beams on the walls; left out, there are none. */
  beams?: Color;
  /** Rows of bricks in a floor; 4 if left out. */
  high?: number;
  /** Width of a window, in studs. */
  window?: number;
}

/**
 * A house with walls in bond, a door, windows that are lit at night, and a roof. The front looks towards +z.
 *
 * @param b - The set to build in.
 * @param x - Its left side, in studs.
 * @param y - The ground, in plates.
 * @param z - Its back, in studs.
 * @param h - Its measures and colours.
 * @returns The height of the roof's top, in plates.
 * @example
 * ```ts
 * import { Bricks, house } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const street = new Bricks();
 * house(street, 0, 0, 0, { w: 8, d: 7, floors: 2, wall: "sky" });
 * house(street, 9, 0, 0, { w: 7, d: 7, floors: 3, wall: "coral", top: "steps" });
 * street.done();
 * console.log(street.root.children.length);
 * ```
 */
export function house(b: Bricks, x: number, y: number, z: number, h: House) {
  const {
    w,
    d,
    floors,
    wall,
    roof = "red",
    top = "gable",
    door = "brown",
    frame = "white",
    beams,
    high = 4,
    window = 2,
  } = h;
  const rows = floors * high;
  const holes = (i: number, r: number) => {
    const f = r % high;
    const n = Math.max(1, Math.floor((w - 1) / (window + 1)));
    const pad = Math.floor((w - n * (window + 1) + 1) / 2);
    const q = i - pad;
    return f >= 1 && f <= 2 && q >= 0 && q < n * (window + 1) - 1 && q % (window + 1) < window;
  };
  const dx = Math.floor(w / 2) - (w % 2 ? 0 : 1);
  const isDoor = (i: number, r: number) => r < 3 && (i === dx || i === dx + 1);
  const beam = (i: number, r: number) =>
    !!beams && (r % high === high - 1 || i === 0 || i === w - 1 || (i % 4 === 0 && !holes(i, r)));
  b.wall(x, y, z + d - 1, w, rows, (i, r) =>
    isDoor(i, r) || holes(i, r) ? null : beam(i, r) ? (beams ?? wall) : wall,
  );
  b.wall(x, y, z, w, rows, () => wall);
  for (const s of [0, w - 1])
    b.wall(
      x + s,
      y,
      z + 1,
      d - 2,
      rows,
      (i, r) =>
        (s ? 1 : 0) + (r % high) > 0 && r % high < 3 && i % 4 === 2
          ? PANE
          : beams && r % high === high - 1
            ? beams
            : wall,
      {
        along: "z",
      },
    );
  for (let r = 0; r < rows; r += high)
    for (let i = 0; i < w; i++)
      if (holes(i, r + 1) && !holes(i - 1, r + 1)) {
        if (r === 0 && (isDoor(i, 1) || isDoor(i + window - 1, 1))) {
          for (let q = 0; q < window; q++) if (!isDoor(i + q, 1)) b.put(x + i + q, y + 3, z + d - 1, 1, 6, 1, wall);
          continue;
        }
        const X = x + i + window / 2;
        const Y = y / 3 + r + 2;
        const lit = (i * 7 + r * 5 + x * 3 + 200) % 4 ? -14 : 0;
        b.free(X, Y, z + d - 0.6, window, 2, 0.3, PANE, { glow: lit });
        b.free(X, Y, z + d - 0.4, 0.16, 2, 0.3, frame);
        b.free(X, Y, z + d - 0.4, window, 0.16, 0.3, frame);
        b.free(X, Y - 1, z + d + 0.1, window + 0.5, 0.3, 0.5, frame);
      }
  b.put(x + dx, y, z + d - 1, 2, 8, 1, door, { flat: true });
  b.put(x + dx, y + 8, z + d - 1, 2, 1, 1, frame);
  b.free(x + dx + 1.6, y / 3 + 1.3, z + d + 0.08, 0.3, 0.3, 0.2, "gold", { form: "ball" });
  const Y = y + rows * 3;
  if (top === "flat") {
    b.put(x, Y, z, w, 1, d, roof);
    for (let i = 0; i < w; i += 2) b.put(x + i, Y + 1, z + d - 1, 1, 2, 1, roof);
    return Y + 3;
  }
  if (top === "eaves") {
    const n = Math.ceil(d / 2);
    for (let i = 0; i < n; i++) {
      for (let q = 0; q < w + 2; ) {
        const l = Math.min(4, w + 2 - q);
        if (d - 2 * i > 1) {
          b.put(x - 1 + q, Y + i * 3, z + d - 1 - i, l, 3, 1, roof, { form: "slope" });
          b.put(x - 1 + q, Y + i * 3, z + i, l, 3, 1, roof, { form: "slope", turn: 2 });
        } else b.put(x - 1 + q, Y + i * 3, z + i, l, 1, 1, roof, { flat: true });
        q += l;
      }
      for (const s of [0, w - 1]) if (d - 2 * i > 2) b.put(x + s, Y + i * 3, z + i + 1, 1, 3, d - 2 * i - 2, wall);
    }
    return Y + n * 3;
  }
  const n = Math.ceil(w / 2);
  if (top === "steps") {
    for (let i = 0; i < n; i += 1) {
      const l = w - 2 * i;
      if (l > 0) {
        b.put(x + i, Y + i * 4, z + d - 1, l, 4, 1, wall);
        for (const s of l > 1 ? [i, w - 1 - i] : [i])
          b.put(x + s, Y + i * 4 + 4, z + d - 1, 1, 1, 1, frame, { flat: true });
      }
    }
    if (w > 5) b.free(x + w / 2, Y / 3 + 1.4, z + d + 0.06, 1.4, 1.4, 0.3, PANE, { glow: -14 });
  }
  for (let i = 0; i < n; i++) {
    const D = top === "steps" ? d - 1 : d + 1;
    for (let q = 0; q < D; ) {
      const l = Math.min(4, D - q);
      if (w - 2 * i > 1) {
        b.put(x + i, Y + i * 3, z + q, 1, 3, l, roof, { form: "slope", turn: 3 });
        b.put(x + w - 1 - i, Y + i * 3, z + q, 1, 3, l, roof, { form: "slope", turn: 1 });
      } else b.put(x + i, Y + i * 3, z + q, 1, 1, l, roof, { flat: true });
      q += l;
    }
    if (top !== "steps" && w - 2 * i > 2) {
      b.put(x + i + 1, Y + i * 3, z + d - 1, w - 2 * i - 2, 3, 1, wall);
      if (i === 1 && w > 5) b.free(x + w / 2, Y / 3 + 1.5, z + d + 0.06, 1.2, 1.2, 0.3, PANE, { glow: -14 });
    }
  }
  if ((x & 1) === 0) {
    b.put(x + 1, Y + 3, z + 2, 1, 7, 1, "dark");
    b.put(x + 1, Y + 10, z + 2, 1, 1, 1, "black");
  }
  return Y + n * 3;
}

/**
 * A tree: a round crown on a trunk, a fir in rings, or a palm.
 *
 * @param b - The set to build in.
 * @param x - The middle of the trunk, in studs.
 * @param y - The ground, in plates.
 * @param z - The middle of the trunk, in studs.
 * @param o - `kind`, height of the trunk (`high`), radius of the crown (`r`), the two colours of the leaves (`c`, `d`) and `snow` on a fir.
 * @example
 * ```ts
 * import { Bricks, tree } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const wood = new Bricks({ seed: 4 });
 * tree(wood, 0, 0, 0);
 * tree(wood, 9, 0, 0, { kind: "fir", high: 6, snow: true });
 * wood.done();
 * console.log(wood.root.children.length);
 * ```
 */
export function tree(
  b: Bricks,
  x: number,
  y: number,
  z: number,
  o: { kind?: "round" | "fir" | "palm"; high?: number; r?: number; c?: Color; d?: Color; snow?: boolean } = {},
) {
  const { kind = "round", high = 5, r = 3, c = "green", d = "forest" } = o;
  const Y = y / 3;
  if (kind === "palm") {
    const lean = (b.random() - 0.5) * 0.12;
    for (let j = 0; j < high; j++)
      b.free(x + lean * j * j * 0.3, Y + j + 0.5, z, 0.8 - j * 0.02, 1, 0.8 - j * 0.02, j % 2 ? "tan" : "brown", {
        form: "round",
      });
    const X = x + lean * high * high * 0.3;
    const T = Y + high;
    b.free(X, T, z, 1.3, 0.6, 1.3, "bark", { form: "round" });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + b.random() * 0.4;
      for (let j = 0; j < 5; j++) {
        const q = new Quaternion().setFromEuler(new Euler(0, -a, 0.45 - j * 0.42, "YXZ"));
        const R = 0.5 + j * 0.92;
        b.free(
          X + Math.cos(a) * R,
          T + 0.35 + Math.sin(j * 0.75) * 0.75 - j * j * 0.11,
          z + Math.sin(a) * R,
          1.2,
          0.24,
          j === 4 ? 0.5 : 1.1,
          j % 2 ? "lime" : c,
          {
            q,
            sway: 0.03 * j,
            faint: true,
          },
        );
      }
    }
    return;
  }
  const X = Math.round(x);
  const Z = Math.round(z);
  b.put(X, y, Z, 1, high * 3, 1, "bark", { form: "round" });
  if (kind === "fir") {
    for (let j = 0; j < r * 2 + 1; j++) {
      const w = Math.max(1, r - j * 0.5) * 2 + 1;
      b.free(
        X + 0.5,
        Y + high * 0.35 + j * 1.05 + 0.5,
        Z + 0.5,
        w * 1.05,
        1.1,
        w * 1.05,
        j % 2 ? (o.snow ? "white" : c) : d,
        { form: "cone", turn: j * 0.4 },
      );
    }
    return;
  }
  b.solid(
    { x: [X - r, X + r + 1], y: [y + high * 2, y + high * 2 + r * 6], z: [Z - r, Z + r + 1] },
    (i, j, q) => {
      const e =
        Math.hypot(i - X, (j - y - high * 2 - r * 2.6) / 2.7, q - Z) / (r + 0.3) +
        Math.sin(i * 2.1 + j * 0.9 + q * 1.7) * 0.13;
      return e < 1 ? (Math.sin(i * 5.3 + j * 3.1 + q * 9.7) > 0.1 ? c : d) : null;
    },
    { most: 2 },
  );
}

/**
 * A street lamp that is lit at night.
 *
 * @param b - The set to build in.
 * @param x - Its middle, in studs.
 * @param y - The ground, in plates.
 * @param z - Its middle, in studs.
 * @param high - The height of the post, in studs.
 * @example
 * ```ts
 * import { Bricks, lamp } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const street = new Bricks();
 * lamp(street, 0, 0, 0);
 * street.done();
 * street.night(1);
 * console.log(street.shared.uNight.value);
 * ```
 */
export function lamp(b: Bricks, x: number, y: number, z: number, high = 5) {
  const Y = y / 3;
  b.free(x, Y + 0.3, z, 0.9, 0.6, 0.9, "black", { form: "round" });
  b.free(x, Y + high / 2, z, 0.36, high, 0.36, "black", { form: "round" });
  b.free(x, Y + high + 0.5, z, 0.95, 1, 0.95, "lemon", { form: "round", glow: -4, clear: false });
  b.free(x, Y + high + 1.2, z, 1.2, 0.5, 1.2, "black", { form: "cone" });
}

/**
 * A person turned from wood, as on an old shelf: a round coat that widens downwards, a ball for a head, and a hat.
 *
 * @param b - The set to build in.
 * @param x - The middle, in studs.
 * @param y - What the person stands on, in plates.
 * @param z - The middle, in studs.
 * @param coat - The colour of the coat.
 * @param hat - The colour of the hat, or null for none.
 * @param o - `skin` colour, `size` (1 is about three studs) and the way the person looks (`face`), in radians from +z.
 * @example
 * ```ts
 * import { Bricks, peg } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const set = new Bricks();
 * peg(set, 0, 0, 0, "navy", "white", { face: Math.PI / 4 });
 * console.log(set.recs.length);
 * ```
 */
export function peg(
  b: Bricks,
  x: number,
  y: number,
  z: number,
  coat: Color,
  hat: Color | null = null,
  o: { skin?: Color; size?: number; face?: number } = {},
) {
  const s = o.size ?? 1;
  const Y = y / 3;
  const a = o.face ?? 0;
  b.free(x, Y + 1 * s, z, 1.25 * s, 2 * s, 1.25 * s, coat, { form: "cone" });
  b.free(x, Y + 0.5 * s, z, 1.3 * s, 0.22 * s, 1.3 * s, "white", { form: "round" });
  b.free(x, Y + 2.4 * s, z, 1.05 * s, 1.05 * s, 1.05 * s, o.skin ?? "tan", { form: "ball" });
  for (const e of [-0.4, 0.4])
    b.free(
      x + Math.sin(a + e) * 0.47 * s,
      Y + 2.45 * s,
      z + Math.cos(a + e) * 0.47 * s,
      0.15 * s,
      0.2 * s,
      0.15 * s,
      "black",
      { form: "ball" },
    );
  if (hat) {
    b.free(x, Y + 2.78 * s, z, 1.25 * s, 0.16 * s, 1.25 * s, hat, { form: "round" });
    b.free(x, Y + 3.05 * s, z, 0.8 * s, 0.5 * s, 0.8 * s, hat, { form: "round" });
  }
}

/**
 * A hull around the set's own origin, which lies at the waterline. The bow points to +x.
 *
 * @param b - The set to build in.
 * @param long - Its length, in studs.
 * @param wide - Its width, in studs.
 * @param c - Its colour.
 * @param o - Colours of the `rim`, the `deck` and the `stripe`, plates below (`deep`) and above (`high`) the water, and how long the bow is (`sharp`, 0 to 1).
 * @example
 * ```ts
 * import { Bricks, hull } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const sea = new Bricks();
 * const boat = sea.part(0, 0, 0);
 * hull(boat, 14, 6, "red", { stripe: "white" });
 * sea.done();
 * console.log(boat.root.children.length);
 * ```
 */
export function hull(
  b: Bricks,
  long: number,
  wide: number,
  c: Color,
  o: { rim?: Color; deck?: Color; stripe?: Color; deep?: number; high?: number; sharp?: number } = {},
) {
  const { rim = "white", deck = "tan", stripe = c, deep = 6, high = 5, sharp = 0.5 } = o;
  const L = Math.round(long / 2);
  const W = Math.ceil(wide / 2);
  const half = (i: number, j: number) => {
    const u = (i + 0.5) / L;
    const t = Math.max(0, u - (1 - sharp)) / sharp;
    const s = Math.max(0, -u - 0.8) / 0.2;
    return (wide / 2) * Math.sqrt(Math.max(0, 1 - t * t)) * (1 - s * 0.25) * (j < 0 ? 1 - (j / deep) ** 2 * 0.55 : 1);
  };
  b.solid(
    { x: [-L, L], y: [-deep, high], z: [-W, W] },
    (i, j, k) => {
      const h = half(i, j);
      if (Math.abs(k + 0.5) > h) return null;
      return j + 1 >= high
        ? Math.abs(k + 0.5) > h - 1.2 || i > L - 3
          ? rim
          : null
        : j + 2 >= high && Math.abs(k + 0.5) <= h - 1.2
          ? deck
          : j === 1
            ? stripe
            : c;
    },
    { high: 1 },
  );
}

/**
 * A roof that runs round a tower or a storey, falling outwards on all four sides.
 *
 * @param b - The set to build in.
 * @param x - The left side of the storey, in studs.
 * @param y - The lower edge of the roof, in plates.
 * @param z - The back of the storey, in studs.
 * @param w - Width of the storey, in studs.
 * @param d - Depth of the storey, in studs.
 * @param c - The colour of the roof.
 * @param steps - How many rows it has, and so how far it reaches out.
 * @param tip - The colour of the four corners; left out, that of the roof.
 * @example
 * ```ts
 * import { Bricks, skirt } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const tower = new Bricks().put(0, 0, 0, 6, 12, 6, "white");
 * skirt(tower, 0, 9, 0, 6, 6, "slate", 2, "gold");
 * tower.done();
 * console.log(tower.root.children.length);
 * ```
 */
export function skirt(
  b: Bricks,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  c: Color,
  steps = 2,
  tip?: Color,
) {
  for (let i = 0; i < steps; i++) {
    const o = steps - i;
    const Y = y + i * 3;
    const run = (len: number, f: (q: number, l: number) => void) => {
      for (let q = 0; q < len; ) {
        const l = Math.min(4, len - q);
        f(q, l);
        q += l;
      }
    };
    run(w + 2 * o - 2, (q, l) => {
      b.put(x - o + 1 + q, Y, z + d - 1 + o, l, 3, 1, c, { form: "slope" });
      b.put(x - o + 1 + q, Y, z - o, l, 3, 1, c, { form: "slope", turn: 2 });
    });
    run(d + 2 * o - 2, (q, l) => {
      b.put(x + w - 1 + o, Y, z - o + 1 + q, 1, 3, l, c, { form: "slope", turn: 1 });
      b.put(x - o, Y, z - o + 1 + q, 1, 3, l, c, { form: "slope", turn: 3 });
    });
    for (const [X, Z] of [
      [x - o, z - o],
      [x + w - 1 + o, z - o],
      [x - o, z + d - 1 + o],
      [x + w - 1 + o, z + d - 1 + o],
    ])
      b.put(X, Y, Z, 1, i === 0 ? 2 : 1, 1, i === 0 && tip ? tip : c, { flat: true });
  }
}
