import type { FishPlan } from "../fish.ts";

const near = (a: number, b: number, w: number) => Math.abs(a - b) < w;
export const SEA_FISH = {
  clownfish: {
    long: 11,
    high: 6.4,
    wide: 4,
    nose: 0.75,
    hump: 0.55,
    stalk: 0.34,
    paint: (u) =>
      near(u, 0.73, 0.05) || near(u, 0.42, 0.05) || near(u, 0.1, 0.04)
        ? "white"
        : near(u, 0.73, 0.1) || near(u, 0.42, 0.1)
          ? "black"
          : "orange",
    tail: { kind: "fan", long: 3, high: 4.6, color: (u) => (u < -0.8 ? "black" : "orange") },
    fins: [
      { at: [0.2, 0.75], high: 1.4, lean: 0.1, color: (_u, _v, _x, y) => (y > 11 ? "black" : "orange") },
      { top: false, at: [0.15, 0.42], high: 1.2, lean: 0.1, color: "orange" },
    ],
    pec: { at: 0.62, long: 2, wide: 2, color: "orange" },
    eye: { at: [0.84, 0.22], r: 0.55, iris: "gold" },
  },
  "blue-tang": {
    long: 13,
    high: 8.4,
    wide: 3,
    nose: 0.62,
    hump: 0.5,
    stalk: 0.2,
    paint: (u, v) =>
      v > 0.2 && u > 0.12 && u < 0.8 && !(near(u, 0.42, 0.14) && near(v, 0.4, 0.2))
        ? "navy"
        : u < 0.1
          ? "yellow"
          : "blue",
    tail: { kind: "fork", long: 4, high: 7, color: (_u, v) => (Math.abs(v) > 0.72 ? "navy" : "yellow") },
    fins: [
      { at: [0.12, 0.78], high: 1.4, lean: 0.06, color: "navy" },
      { top: false, at: [0.12, 0.6], high: 1.3, lean: 0.06, color: "navy" },
    ],
    pec: { at: 0.66, long: 2.4, wide: 1.7, color: "yellow" },
    eye: { at: [0.86, 0.3], r: 0.5 },
  },
  angelfish: {
    long: 10,
    high: 10.4,
    wide: 3,
    nose: 0.55,
    hump: 0.48,
    stalk: 0.2,
    paint: (u) => (near(u, 0.84, 0.04) || near(u, 0.56, 0.06) || near(u, 0.2, 0.06) ? "black" : "lemon"),
    tail: { kind: "fan", long: 3, high: 4.4, color: "white" },
    fins: [
      { at: [0.05, 0.55], high: 4.6, lean: 0.42, color: (u) => (near(u, 0.2, 0.1) ? "black" : "lemon") },
      { top: false, at: [0.05, 0.5], high: 4.2, lean: 0.42, color: (u) => (near(u, 0.2, 0.1) ? "black" : "lemon") },
    ],
    pec: { at: 0.62, long: 1.8, wide: 1.4, color: "white" },
    eye: { at: [0.84, 0.2], r: 0.55, iris: "gold" },
  },
  garibaldi: {
    long: 13,
    high: 8,
    wide: 5,
    nose: 0.6,
    hump: 0.55,
    stalk: 0.28,
    paint: (_u, v) => (v < -0.6 ? "gold" : "orange"),
    tail: { kind: "fork", long: 4, high: 6.6, color: "orange" },
    fins: [
      { at: [0.1, 0.72], high: 2, lean: 0.16, color: "orange" },
      { top: false, at: [0.1, 0.44], high: 2, lean: 0.16, color: "orange" },
    ],
    pec: { at: 0.62, long: 2.4, wide: 2, color: "gold" },
    eye: { at: [0.84, 0.25], r: 0.55, iris: "gold" },
  },
  chromis: {
    long: 6,
    high: 3,
    wide: 2,
    nose: 0.8,
    stalk: 0.3,
    paint: (_u, v) => (v > 0.3 ? "teal" : v < -0.4 ? "mint" : "aqua"),
    tail: { kind: "fork", long: 2, high: 3, color: "aqua" },
    fins: [{ at: [0.25, 0.7], high: 0.8, lean: 0.1, color: "teal" }],
    eye: { at: [0.84, 0.15], r: 0.36 },
    joints: [0.25],
  },
  anthias: {
    long: 7,
    high: 3,
    wide: 2,
    nose: 0.8,
    stalk: 0.3,
    paint: (_u, v) => (v < -0.3 ? "gold" : "magenta"),
    tail: { kind: "long", long: 3, high: 3.4, color: "pink" },
    fins: [{ at: [0.25, 0.8], high: 1, lean: 0.1, color: "pink" }],
    eye: { at: [0.84, 0.15], r: 0.36 },
    joints: [0.25],
  },
  "leopard-shark": {
    long: 25,
    high: 5,
    wide: 4,
    nose: 0.9,
    hump: 0.66,
    stalk: 0.2,
    paint: (u, v, x) =>
      v < -0.35 ? "bone" : v > 0.1 && (x + (v > 0.6 ? 0 : 1)) % 5 < 2 && u < 0.95 ? "slate" : "grey",
    tail: { kind: "shark", long: 7, high: 9, color: (u, _v, x) => (x % 4 === 1 && u < -0.2 ? "slate" : "grey") },
    fins: [
      { at: [0.5, 0.66], high: 2.8, lean: 0.1, color: "grey" },
      { at: [0.16, 0.28], high: 2, lean: 0.08, color: "grey" },
      { top: false, at: [0.3, 0.4], high: 1.3, lean: 0.08, color: "grey" },
    ],
    pec: { at: 0.74, low: -0.6, long: 4, wide: 4, color: "grey" },
    eye: { at: [0.92, 0.3], r: 0.42, iris: "lime" },
    joints: [0.5, 0.26, 0.05],
    amp: 0.24,
    flap: [-0.35, 0.06, 0.5, 0],
  },
  herring: {
    long: 8,
    high: 2.7,
    wide: 2,
    nose: 0.9,
    stalk: 0.26,
    paint: (_u, v) => (v > 0.25 ? "teal" : v > -0.5 ? "metal" : "white"),
    tail: { kind: "fork", long: 2, high: 3, color: "metal" },
    fins: [{ at: [0.4, 0.62], high: 0.8, lean: 0.05, color: "grey" }],
    eye: { at: [0.86, 0.2], r: 0.34 },
    joints: [0.3],
  },
  cod: {
    long: 16,
    high: 5,
    wide: 4,
    nose: 0.85,
    hump: 0.68,
    stalk: 0.2,
    paint: (u, v, x, y) => (v < -0.4 ? "bone" : (x * 5 + y * 3) % 7 === 0 && u < 0.9 ? "brown" : "tan"),
    tail: { kind: "fan", long: 3, high: 4, color: "tan" },
    fins: [
      { at: [0.62, 0.8], high: 1.6, lean: 0.06, color: "brown" },
      { at: [0.36, 0.58], high: 1.4, lean: 0.06, color: "brown" },
      { at: [0.12, 0.32], high: 1.2, lean: 0.05, color: "brown" },
      { top: false, at: [0.28, 0.5], high: 1, lean: 0.05, color: "tan" },
    ],
    pec: { at: 0.7, long: 2.2, wide: 2, color: "brown" },
    eye: { at: [0.88, 0.35], r: 0.5, iris: "bone" },
    more: (b, p) => b.add(p.x(0.92), -p.half(0.9) - 0.5, 0, 0.35, 1, 0.3, "bone"),
  },
  "great-white": {
    long: 30,
    high: 8,
    wide: 6,
    nose: 1.0,
    hump: 0.64,
    stalk: 0.16,
    paint: (u, v, x) =>
      u > 0.78 && u < 0.93 && near(v, -0.32, 0.1)
        ? x % 2
          ? "white"
          : "dark"
        : u > 0.6 && u < 0.7 && x % 2 === 0 && near(v, 0.05, 0.35)
          ? "slate"
          : v < -0.12
            ? "white"
            : "stone",
    tail: { kind: "shark", long: 7, high: 13, color: "stone" },
    fins: [
      { at: [0.46, 0.64], high: 4.8, lean: 0.13, color: "stone" },
      { at: [0.1, 0.17], high: 1.2, lean: 0.05, color: "stone" },
      { top: false, at: [0.18, 0.27], high: 1.4, lean: 0.06, color: "white" },
    ],
    pec: { at: 0.62, low: -0.45, long: 5, wide: 6, color: "stone" },
    eye: { at: [0.88, 0.26], r: 0.5, iris: "black" },
    joints: [0.46, 0.24, 0.06],
    amp: 0.2,
    flap: [-0.4, 0.05, 0.5, 0],
  },
  hammerhead: {
    long: 26,
    high: 5.4,
    wide: 4,
    nose: 0.8,
    hump: 0.6,
    stalk: 0.18,
    paint: (_u, v) => (v < -0.2 ? "bone" : "grey"),
    tail: { kind: "shark", long: 7, high: 11, color: "grey" },
    fins: [
      { at: [0.48, 0.64], high: 5, lean: 0.1, color: "grey" },
      { at: [0.12, 0.2], high: 1.2, lean: 0.05, color: "grey" },
      { top: false, at: [0.2, 0.3], high: 1.2, lean: 0.05, color: "bone" },
    ],
    pec: { at: 0.66, low: -0.4, long: 3.6, wide: 4, color: "grey" },
    joints: [0.46, 0.24, 0.06],
    amp: 0.24,
    flap: [-0.3, 0.05, 0.5, 0],
    more: (b, p) => {
      const x = p.x(0.97);
      b.add(x, 0.2, 0, 2.4, 1, 10, "grey", { flat: false });
      b.add(x - 0.2, -0.45, 0, 1.6, 0.34, 9, "bone");
      b.eyes(x + 0.2, 0.2, 4.95, 0.42, { iris: "gold" });
    },
  },
  grouper: {
    long: 14,
    high: 6,
    wide: 5,
    nose: 0.68,
    hump: 0.62,
    stalk: 0.3,
    paint: (_u, v, x, y) => ((x * 4 + y * 3) % 9 < 2 ? "orange" : v < -0.5 ? "bone" : "tan"),
    tail: { kind: "fan", long: 3, high: 4.4, color: "tan" },
    fins: [
      { at: [0.2, 0.76], high: 1.6, lean: 0.06, color: "tan", spiky: true },
      { top: false, at: [0.18, 0.36], high: 1.4, lean: 0.06, color: "tan" },
    ],
    pec: { at: 0.66, long: 2.4, wide: 2.2, color: "tan" },
    eye: { at: [0.86, 0.42], r: 0.5, iris: "gold" },
  },
  anglerfish: {
    long: 11,
    high: 8,
    wide: 6,
    nose: 0.55,
    hump: 0.62,
    stalk: 0.24,
    paint: (u, v, x) => (u > 0.68 && near(v, -0.22, 0.16) ? (x % 2 ? "white" : "black") : v < -0.6 ? "violet" : "navy"),
    tail: { kind: "fan", long: 3, high: 4.4, color: "violet" },
    fins: [
      { at: [0.12, 0.4], high: 1.8, lean: 0.08, color: "violet", spiky: true },
      { top: false, at: [0.12, 0.36], high: 1.4, lean: 0.06, color: "violet", spiky: true },
    ],
    pec: { at: 0.5, long: 2, wide: 2.2, color: "violet" },
    eye: { at: [0.8, 0.42], r: 0.5, iris: "aqua" },
    more: (b, p) => {
      const x = p.x(0.72);
      const y = p.half(0.72);
      for (let i = 0; i < 6; i++) b.add(x + i * 0.75, y + 0.6 + Math.sin(i * 0.55) * 1.7, 0, 0.85, 0.32, 0.32, "navy");
      b.add(x + 4.7, y + 0.75, 0, 1.3, 1.3, 1.3, "lemon", { form: "ball", glow: 3 });
      b.both(p.x(0.4), 0.2, 3.02, 0.5, 0.5, 0.1, "aqua", { glow: 1.6 });
    },
  },
  lanternfish: {
    long: 7,
    high: 2.7,
    wide: 2,
    nose: 0.75,
    stalk: 0.3,
    paint: (_u, v) => (v > 0.1 ? "navy" : "blue"),
    tail: { kind: "fork", long: 2, high: 2.7, color: "navy" },
    eye: { at: [0.84, 0.2], r: 0.42, iris: "aqua" },
    joints: [0.3],
    more: (b, p) => {
      for (const u of [0.25, 0.42, 0.6]) b.both(p.x(u), -0.45, 1.02, 0.4, 0.4, 0.08, "aqua", { glow: 2.4 });
    },
  },
  fusilier: {
    long: 7,
    high: 3,
    wide: 2,
    nose: 0.8,
    stalk: 0.3,
    paint: (_u, v) => (v > 0.3 ? "yellow" : v < -0.4 ? "white" : "sky"),
    tail: { kind: "fork", long: 2, high: 3, color: "yellow" },
    fins: [{ at: [0.3, 0.7], high: 0.7, lean: 0.1, color: "yellow" }],
    eye: { at: [0.84, 0.2], r: 0.5 },
    joints: [0.25],
    amp: 0.5,
  },
  "blue-shark": {
    long: 22,
    high: 7,
    wide: 6,
    nose: 0.8,
    hump: 0.66,
    stalk: 0.18,
    paint: (u, v, x) =>
      u > 0.74 && near(v, -0.3, 0.2)
        ? x % 2
          ? "white"
          : "dark"
        : v < -0.3
          ? "white"
          : u > 0.58 && u < 0.68 && x % 2 === 0
            ? "slate"
            : "blue",
    tail: { kind: "shark", long: 6, high: 10, color: "blue" },
    fins: [
      { at: [0.42, 0.62], high: 4, lean: 0.13, color: "blue" },
      { top: false, at: [0.18, 0.28], high: 1.3, lean: 0.06, color: "white" },
    ],
    pec: { at: 0.6, low: -0.4, long: 4, wide: 5, color: "blue" },
    eye: { at: [0.84, 0.3], r: 0.75 },
    joints: [0.46, 0.24, 0.06],
    amp: 0.34,
    flap: [-0.4, 0.12, 0.5, 0],
  },
} satisfies Record<string, FishPlan>;
