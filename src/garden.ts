import { Quaternion, Vector3 } from "three";
import { type Bricks, WAVE } from "./build.ts";
import type { Color } from "./colors.ts";

const TAU = Math.PI * 2;

/**
 * Things that grow, all from ordinary bricks: corals, anemones, kelp, grass, sea stars and rocks.
 * Heights are in plates, places in studs.
 *
 * @param b - The set to build in.
 * @param h - The height of the ground at a place, in plates; level ground if left out.
 * @example
 * ```ts
 * import { Bricks, Garden } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const set = new Bricks({ seed: 5 });
 * const garden = new Garden(set);
 * garden.stag(0, 0, "coral", "white");
 * garden.kelp(6, 0, 20);
 * garden.rock(-7, 0, 3, 9, 2);
 * set.done();
 * console.log(set.root.children.length);
 * ```
 */
export class Garden {
  /** The set that it builds in. */
  readonly b: Bricks;
  /** The height of the ground at a place, in plates. */
  readonly h: (x: number, z: number) => number;
  constructor(b: Bricks, h: (x: number, z: number) => number = () => 0) {
    this.b = b;
    this.h = h;
  }
  private top(x: number, z: number) {
    let y = Math.round(this.h(x, z));
    while (this.b.taken(x, y, z) && y < 200) y++;
    return y;
  }
  /** Branches that fork as they rise. */
  stag(x: number, z: number, c: Color, tip: Color, size = 5) {
    const r = () => this.b.random();
    const up = new Vector3(0, 1, 0);
    const y0 = this.top(x, z) / 3;
    this.b.free(x + 0.5, y0 + 0.2, z + 0.5, 2, 0.5, 2, c, { form: "round" });
    const grow = (p: Vector3, n: number, a: number, lean: number) => {
      const l = 0.95 + r() * 0.35;
      const d = new Vector3(Math.cos(a) * lean, 1, Math.sin(a) * lean).normalize();
      const q = new Quaternion().setFromUnitVectors(up, d);
      const w = 0.5 + n * 0.07;
      const e = p.clone().addScaledVector(d, l);
      const m = p.clone().lerp(e, 0.5);
      this.b.free(m.x, m.y, m.z, w, l + 0.16, w, c, { form: "round", q });
      if (n <= 1) {
        this.b.free(e.x + d.x * 0.3, e.y + d.y * 0.3, e.z + d.z * 0.3, w, 0.7, w, tip, { form: "cone", q });
        return;
      }
      if (r() < 0.55) {
        const s = 1.2 + r() * 0.8;
        grow(e, n - 1, a - s, 0.55 + r() * 0.3);
        grow(e, n - 1, a + s, 0.55 + r() * 0.3);
      } else grow(e, n - 1, a + (r() - 0.5) * 1.4, lean * 0.7 + r() * 0.3);
    };
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + r();
      grow(new Vector3(x + 0.5 + Math.cos(a) * 0.4, y0 + 0.3, z + 0.5 + Math.sin(a) * 0.4), size - (i & 1), a, 0.6);
    }
  }
  /** A round table on a foot, knobs all over it. */
  table(x: number, z: number, c: Color, r = 3, high = 5, rim: Color = c) {
    const y = this.top(x, z);
    for (let j = 0; j < high; j += 3) this.b.put(x, y + j, z, 1, 3, 1, "bone", { form: "round" });
    for (const [q, up] of [
      [r, 0],
      [r * 0.62, 1],
    ] as const)
      for (let k = -Math.ceil(q); k < q; k++) {
        const w = Math.floor(Math.sqrt(Math.max(0, q * q - (k + 0.5) ** 2)) + 0.35);
        for (let i = -w; i < w; ) {
          const n = Math.min(4, w - i);
          this.b.put(
            x + i,
            y + high + up,
            z + k,
            n,
            1,
            1,
            Math.abs(k + 0.5) > q - 1 || i === -w || i + n === w ? rim : c,
          );
          i += n;
        }
      }
  }
  /** A dome with folds in a second colour. */
  brain(x: number, z: number, c: Color, d: Color, r = 3) {
    const y = Math.round(this.h(x, z));
    this.b.solid(
      { x: [x - r, x + r], y: [y, y + r * 3], z: [z - r, z + r] },
      (i, j, k) => {
        const a = (i + 0.5 - x) / r;
        const b = (j + 0.5 - y) / (r * 2.6);
        const e = (k + 0.5 - z) / r;
        return a * a + b * b + e * e < 1 && ((i * 2 + (j >> 1) + ((k + 40) >> 1) * 3) % 5 < 2 ? d : c);
      },
      { high: 1 },
    );
  }
  /** Pipes of different heights, open at the top. */
  tubes(x: number, z: number, c: Color, n = 5, high = 8) {
    const y = this.top(x, z) / 3;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4;
      const r = i ? 0.8 + i * 0.16 : 0;
      const h = ((high * (0.5 + this.b.random() * 0.5)) / 3) * 1.4;
      const X = x + 0.5 + Math.cos(a) * r;
      const Z = z + 0.5 + Math.sin(a) * r;
      for (let j = 0; j < h; j++) this.b.free(X, y + j + 0.5, Z, 1.15, 1, 1.15, c, { form: "round" });
      this.b.free(X, y + Math.ceil(h) + 0.12, Z, 1.4, 0.3, 1.4, c, { form: "round" });
      this.b.free(X, y + Math.ceil(h) + 0.28, Z, 0.85, 0.06, 0.85, "black", { form: "round" });
    }
  }
  /** A flat lattice across the current. */
  fan(x: number, z: number, c: Color, r = 5) {
    const y = this.top(x, z) / 3;
    this.b.free(x, y + 0.7, z, 0.7, 1.4, 0.5, c);
    for (let i = -r; i <= r; i++)
      for (let j = 0; j < r * 1.7; j++) {
        const d = Math.hypot(i, j - r * 0.8) / r;
        if (d > 1 || (i & 1 && j & 1) || (d < 0.8 && (i * 7 + j * 5) % 9 === 0)) continue;
        this.b.free(x + i * 0.62, y + 1.4 + j * 0.62, z, i & 1 ? 0.84 : 0.46, i & 1 ? 0.34 : 0.66, 0.34, c, {
          sway: 0.02 * j,
        });
      }
  }
  /** Soft arms of clear rounds that sway. */
  anemone(x: number, z: number, c: Color, tip: Color, r = 2) {
    const y = this.top(x, z) / 3;
    this.b.free(x + 0.5, y + 0.5, z + 0.5, r * 1.7, 1, r * 1.7, "brown", { form: "round" });
    const n = Math.round(r * r * 6);
    for (let i = 0; i < n; i++) {
      const q = Math.sqrt((i + 0.5) / n) * r;
      const a = i * 2.4;
      const h = 2 + (i % 3 === 0 ? 1 : 0);
      for (let j = 0; j <= h; j++)
        this.b.free(
          x + 0.5 + Math.cos(a) * q * (1 + j * 0.1),
          y + 1.3 + j * 0.66,
          z + 0.5 + Math.sin(a) * q * (1 + j * 0.1),
          j === h ? 0.5 : 0.38,
          0.68,
          j === h ? 0.5 : 0.38,
          j === h ? tip : c,
          { form: "round", sway: 0.06 * (j + 1), glow: j === h ? 0.22 : 0.06 },
        );
    }
  }
  /** Tall stalks with leaves, pulled to and fro by the swell. */
  kelp(x: number, z: number, high: number, c: Color = "green", leaf: Color = "lime") {
    const y = this.top(x, z) / 3;
    const n = Math.round(high);
    for (let j = 0; j < n; j++) {
      const s = (j / 26) ** 1.4 * 1.5;
      this.b.free(x + 0.5, y + j + 0.5, z + 0.5, 0.5, 1.0, 0.5, c, { form: "round", sway: s, faint: j % 2 === 0 });
      if (j > 1 && j % 2 === 0) {
        const a = j * 2.2 + x;
        const t = Math.round(a / (Math.PI / 2));
        const dx = [1, 0, -1, 0][((t % 4) + 4) % 4];
        const dz = [0, 1, 0, -1][((t % 4) + 4) % 4];
        this.b.free(
          x + 0.5 + dx * 1.35,
          y + j + 0.7,
          z + 0.5 + dz * 1.35,
          dx ? 2.4 : 1,
          0.3,
          dx ? 1 : 2.4,
          j % 4 ? leaf : c,
          { sway: s, flat: false },
        );
        if (j % 6 === 2)
          this.b.free(x + 0.5 + dx * 0.5, y + j + 1.1, z + 0.5 + dz * 0.5, 0.6, 0.6, 0.6, "gold", {
            form: "round",
            sway: s,
          });
      }
    }
  }
  /** Short grass. */
  grass(x: number, z: number, c: Color = "green", high = 4) {
    const y = this.top(x, z) / 3;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < high - i; j++)
        this.b.free(
          x + 0.3 + i * 0.33,
          y + j * 0.66 + 0.33,
          z + 0.3 + ((i * 37) % 3) * 0.25,
          0.34,
          0.68,
          0.2,
          j === high - i - 1 ? "lime" : c,
          { sway: 0.05 * j },
        );
  }
  star(x: number, z: number, c: Color, d: Color = "gold") {
    const y = this.top(x, z) / 3 + 0.17;
    const a0 = this.b.random() * 3;
    this.b.free(x, y, z, 1, 0.34, 1, c, { form: "round", flat: false });
    for (let i = 0; i < 5; i++) {
      const a = a0 + (i / 5) * TAU;
      const q = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -a);
      for (const [r, w] of [
        [0.85, 0.75],
        [1.55, 0.5],
      ])
        this.b.free(x + Math.cos(a) * r, y - 0.02, z + Math.sin(a) * r, 0.85, 0.28, w, r > 1 ? d : c, { q });
    }
  }
  /** A heap of rock, with a hollow through it if asked. */
  rock(x: number, z: number, rx: number, high: number, rz: number, o: { hole?: number; colors?: Color[] } = {}) {
    const c = o.colors ?? ["stone", "grey", "slate"];
    const y = Math.round(this.h(x, z)) - 3;
    const s = this.b.random() * 9;
    this.b.solid({ x: [x - rx, x + rx], y: [y, y + high], z: [z - rz, z + rz] }, (i, j, k) => {
      const t = (j - y) / high;
      const w = 1 - 0.55 * t * t;
      const n = Math.sin(i * 0.9 + s + j * 0.13) * 0.16 + Math.sin(k * 1.1 + s * 2 + j * 0.2) * 0.16;
      const a = (i + 0.5 - x) / rx / w;
      const e = (k + 0.5 - z) / rz / w;
      if (a * a + e * e + t ** 4 * 0.8 + n > 0.92) return null;
      if (o.hole && Math.hypot(i + 0.5 - x, (j - y - high * 0.3) / 3) < o.hole) return null;
      return c[
        Math.floor((Math.sin(i * 12.9 + j * 4.1 + k * 7.7) * 0.5 + 0.5) * 2.99 * (t > 0.8 ? 0.5 : 1)) % c.length
      ];
    });
  }
}

/**
 * Columns of clear balls that rise to the surface.
 *
 * @param b - The set to build in.
 * @param at - Where the columns stand, as pairs of x and z.
 * @param per - Bubbles in a column.
 * @param high - How far they rise, in studs. Give `done` the matching `rise`.
 * @example
 * ```ts
 * import { Bricks, bubbles } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const set = new Bricks();
 * bubbles(set, [[0, 0]], 12, 30);
 * set.done({ rise: [0, 30] });
 * console.log(set.root.children.length);
 * ```
 */
export function bubbles(b: Bricks, at: [number, number][], per: number, high: number) {
  for (const [x, z] of at)
    for (let i = 0; i < per; i++) {
      const s = [0.3, 0.42, 0.55, 0.8][Math.floor(b.random() ** 2 * 4)];
      b.free(x + (b.random() - 0.5) * 1.6, (i / per) * high, z + (b.random() - 0.5) * 1.6, s, s, s, "white", {
        form: "ball",
        clear: true,
        sway: -(1.6 + s * 1.6),
      });
    }
}

/**
 * Water made of clear plates. They rise and fall by whole steps of a plate, so waves look built.
 *
 * @param b - The set to build in.
 * @param x0 - The left edge, in studs.
 * @param x1 - The right edge.
 * @param z0 - The back edge.
 * @param z1 - The front edge.
 * @param y - The height of the surface, in studs.
 * @param c - The colour at each place.
 * @param size - Studs along the side of a plate.
 * @param glow - How much light the plates give; see `Part`.
 * @example
 * ```ts
 * import { Bricks, sea } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const set = new Bricks();
 * sea(set, -16, 16, -8, 8, 0, () => "aqua");
 * set.done();
 * console.log(set.root.children.length);
 * ```
 */
export function sea(
  b: Bricks,
  x0: number,
  x1: number,
  z0: number,
  z1: number,
  y: number,
  c: (x: number, z: number) => Color,
  size = 4,
  glow = 0,
) {
  for (let z = z0; z < z1; z += size)
    for (let x = x0 - (((z / size) & 1) * size) / 2; x < x1; x += size)
      b.free(x + size / 2, y, z + size / 2, size, 1 / 3, size, c(x, z), {
        clear: true,
        sway: WAVE,
        flat: false,
        born: 0.9,
        glow,
      });
}
