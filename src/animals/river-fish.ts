// Fish by their measures in studs. What each entry means is in ../fish.ts.
import type { Color } from "../colors.ts";
import type { FishPlan } from "../fish.ts";

const near = (a: number, b: number, w: number) => Math.abs(a - b) < w;
/** Patches of colour that look placed by hand, the same on both sides. */
const patch = (u: number, v: number, s: number) => Math.sin(u * 17 + s) * Math.cos(v * 2.1 + u * 5 + s * 2) > 0.05;
const koi = (base: Color, spot: Color, third: Color, seed: number): FishPlan => ({
  long: 15,
  high: 4.6,
  wide: 4,
  nose: 0.8,
  hump: 0.6,
  stalk: 0.26,
  paint: (u, v) =>
    v > -0.25 && patch(u, v, seed) ? spot : v > 0.3 && patch(u + 0.3, v, 7) && patch(u, v, 4) ? third : base,
  tail: { kind: "long", long: 4, high: 5.6, color: base },
  fins: [
    { at: [0.28, 0.66], high: 1.8, lean: 0.1, color: base },
    { top: false, at: [0.16, 0.28], high: 1.2, lean: 0.05, color: base },
  ],
  pec: { at: 0.72, low: -0.4, long: 2.4, wide: 2.8, color: base },
  eye: { at: [0.9, 0.2], r: 0.4 },
  more: (b, p) => b.both(p.x(1), -0.6, 0.7, 0.3, 0.6, 0.25, base),
});
export const RIVER_FISH = {
  pike: {
    long: 21,
    high: 3.6,
    wide: 3,
    nose: 1.25,
    hump: 0.55,
    stalk: 0.34,
    paint: (_u, v, x, y) => (v < -0.45 ? "bone" : (x * 3 + y * 5) % 8 < 2 ? "lime" : "forest"),
    tail: { kind: "fork", long: 4, high: 5, color: "orange" },
    fins: [
      { at: [0.08, 0.24], high: 2.2, lean: 0.05, color: "orange" },
      { top: false, at: [0.08, 0.22], high: 1.8, lean: 0.05, color: "orange" },
    ],
    pec: { at: 0.66, low: -0.6, long: 1.8, wide: 1.6, color: "orange" },
    eye: { at: [0.84, 0.4], r: 0.42, iris: "gold" },
    amp: 0.22,
  },
  trout: {
    long: 15,
    high: 4,
    wide: 3,
    nose: 0.85,
    hump: 0.6,
    stalk: 0.26,
    paint: (u, v, x, y) =>
      near(v, 0.05, 0.2) && u < 0.82 ? "pink" : v < -0.3 ? "white" : (x * 5 + y * 7) % 9 === 0 ? "black" : "teal",
    tail: { kind: "fork", long: 3, high: 4.4, color: "teal" },
    fins: [
      { at: [0.42, 0.6], high: 1.6, lean: 0.06, color: "teal" },
      { at: [0.12, 0.18], high: 0.8, color: "orange" },
      { top: false, at: [0.18, 0.32], high: 1.2, lean: 0.05, color: "orange" },
    ],
    pec: { at: 0.7, low: -0.5, long: 1.8, wide: 1.4, color: "orange" },
    eye: { at: [0.88, 0.25], r: 0.42, iris: "gold" },
  },
  catfish: {
    long: 24,
    high: 5,
    wide: 6,
    nose: 0.7,
    hump: 0.78,
    stalk: 0.22,
    paint: (_u, v, x, y) => (v < -0.3 ? "bone" : (x * 3 + y) % 7 < 2 ? "stone" : "slate"),
    tail: { kind: "fan", long: 3, high: 3.4, color: "slate" },
    fins: [
      { at: [0.62, 0.67], high: 1.4, color: "slate" },
      { top: false, at: [0.04, 0.5], high: 1.5, lean: 0.03, color: "stone" },
    ],
    pec: { at: 0.72, low: -0.4, long: 2.4, wide: 2.4, color: "stone" },
    eye: { at: [0.9, 0.45], r: 0.34, iris: "gold" },
    joints: [0.56, 0.34, 0.12],
    amp: 0.26,
    more: (b, p) => {
      for (let i = 0; i < 5; i++)
        b.both(p.x(0.98) + i * 0.75, 0.2 + Math.sin(i * 0.8) * 0.35, 1.9 + i * 0.5, 0.95, 0.24, 0.24, "stone");
    },
  },
  "castle-fish": {
    long: 17,
    high: 7,
    wide: 5,
    nose: 0.6,
    hump: 0.68,
    stalk: 0.24,
    paint: (u, _v, x, y) => (u > 0.8 ? "gold" : (x + y) % 3 === 0 ? "brass" : "gold"),
    tail: { kind: "long", long: 6, high: 10, color: (_u, _v, x, y) => ((x + y) % 4 === 0 ? "brass" : "gold") },
    fins: [
      { at: [0.2, 0.8], high: 2.4, lean: 0.12, color: "brass", spiky: true },
      { top: false, at: [0.2, 0.5], high: 1.4, lean: 0.08, color: "brass", spiky: true },
    ],
    pec: { at: 0.66, low: -0.2, long: 3, wide: 3.4, color: "yellow" },
    eye: { at: [0.86, 0.35], r: 0.66 },
    more: (b, p) => {
      const x = p.x(1);
      b.add(x - 0.4, -1.2, 0, 1.6, 0.5, 3, "red");
      b.both(x - 0.1, -0.8, 1.1, 0.4, 0.7, 0.4, "white", { form: "cone" });
      b.both(x - 1.4, 2.9, 1.6, 0.5, 1.6, 0.5, "yellow", { form: "cone" });
    },
  },
  archerfish: {
    long: 10,
    high: 4.6,
    wide: 3,
    nose: 0.95,
    hump: 0.46,
    stalk: 0.26,
    paint: (u, v) =>
      v > -0.1 && (near(u, 0.82, 0.05) || near(u, 0.58, 0.06) || near(u, 0.32, 0.06))
        ? "black"
        : v > 0.4
          ? "lemon"
          : "white",
    tail: { kind: "fan", long: 2, high: 3, color: "lemon" },
    fins: [
      { at: [0.14, 0.42], high: 1.6, lean: 0.08, color: "black" },
      { top: false, at: [0.14, 0.4], high: 1.5, lean: 0.08, color: "lemon" },
    ],
    eye: { at: [0.86, 0.2], r: 0.44 },
    joints: [0.28],
  },
  koi: koi("white", "red", "black", 15.5),
  "koi-gold": koi("gold", "yellow", "orange", 27.9),
  "koi-black": koi("black", "orange", "white", 31),
} satisfies Record<string, FishPlan>;
