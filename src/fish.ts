import { Beast, type Shape } from "./animal.ts";
import { PLATE } from "./build.ts";
import type { Color } from "./colors.ts";
import type { Joints } from "./plastic.ts";

type Pattern = (u: number, v: number, x: number, y: number) => Color;

/**
 * A fish by its measures, in studs.
 * In every pattern, `u` runs from the root of the tail (0) to the nose (1), and `v` from the belly (-1) to the back (1).
 *
 * @example
 * ```ts
 * import { type FishPlan, fishShape } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const plan: FishPlan = {
 *   long: 10,
 *   high: 5,
 *   wide: 2,
 *   paint: (u) => (u > 0.4 && u < 0.6 ? "white" : "coral"),
 *   tail: { kind: "fan", long: 3, high: 4, color: "coral" },
 *   eye: { at: [0.85, 0.2], r: 0.4 },
 * };
 * console.log(fishShape(plan).long);
 * ```
 */
export interface FishPlan {
  /** Length of the body without the tail. */
  long: number;
  /** Height at the highest place. */
  high: number;
  /** Width at the widest place. */
  wide: number;
  /** How blunt the head is, 0.4 to 1.4. */
  nose?: number;
  /** Thickness at the root of the tail, as a part of the height. */
  stalk?: number;
  /** Where the fish is highest, 0 to 1. */
  hump?: number;
  /** The colour of the body at each place. */
  paint: Pattern;
  /** The tail fin. */
  tail: { kind: "fork" | "fan" | "shark" | "long"; long: number; high: number; color: Color | Pattern };
  /** Fins on the back (`top`) and below, from and to (`at`, as `u`), with their height and lean. */
  fins?: {
    top?: boolean;
    at: [number, number];
    high: number;
    lean?: number;
    color: Color | Pattern;
    spiky?: boolean;
  }[];
  /** The pair of fins behind the head. */
  pec?: { at: number; low?: number; long: number; wide: number; color: Color; angle?: number };
  /** The eyes: their place as `u` and `v`, their radius and the colour of the iris. */
  eye?: { at: [number, number]; r: number; iris?: Color };
  /** The colour of the mouth; left out, there is none. */
  mouth?: Color;
  /** Where it bends, as `u`, from the head to the tail. */
  joints?: number[];
  /** How far the joints turn. */
  amp?: number;
  /** How the fins beat; see `Joints`. */
  flap?: Joints["flap"];
  /** Beats up and down instead of from side to side. */
  up?: boolean;
  /** Adds bricks of your own. `x` and `half` give the place along the fish and half its height at a `u`. */
  more?(b: Beast, p: { x(u: number): number; half(u: number): number }): void;
}
const tint = (c: Color | Pattern, u: number, v: number, x: number, y: number) =>
  typeof c === "function" ? c(u, v, x, y) : c;

/**
 * A fish from its measures, as one shape with joints.
 *
 * @param f - The measures, patterns and fins.
 * @returns A new shape. Its geometry is yours to dispose of.
 * @example
 * ```ts
 * import { fishShape } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const { geometry } = fishShape({
 *   long: 8,
 *   high: 4,
 *   wide: 2,
 *   paint: () => "sky",
 *   tail: { kind: "fork", long: 3, high: 4, color: "navy" },
 * });
 * console.log(geometry.getAttribute("position").count);
 * ```
 */
export function fishShape(f: FishPlan): Shape {
  const b = new Beast();
  const T = f.tail;
  const L = f.long;
  const hump = f.hump ?? 0.58;
  const stalk = f.stalk ?? 0.22;
  const nose = f.nose ?? 0.8;
  const half = (u: number) => {
    const a =
      u < hump
        ? stalk + (1 - stalk) * Math.sin(((u / hump) * Math.PI) / 2) ** 1.25
        : Math.max(0, 1 - ((u - hump) / (1 - hump)) ** 2.2) ** (nose * 0.62);
    return (a * f.high) / 2;
  };
  const u = (x: number) => (x + 0.5 - T.long) / L;
  const X = (q: number) => T.long + q * L;
  const cuts = (f.joints ?? [0.36, 0.1]).map((q) => Math.round(X(q)));
  const J = cuts.map((q) => q);
  const seg = (x: number) => J.filter((j) => x < j).length;
  const R = Math.ceil((f.high / 2 + 6) * 3);
  b.body(
    Math.round(T.long + L),
    [-R, R],
    (x, r) => {
      const y = (r + 0.5) * PLATE;
      const q = u(x);
      if (x < T.long) {
        const t = (T.long - x) / T.long;
        const v = y / (T.high / 2);
        const a = Math.abs(v);
        let on = false;
        if (T.kind === "fork")
          on =
            a <= Math.max((stalk * f.high) / T.high, t * 1.02) &&
            a >= Math.max(0, (t - 0.45) * (T.long < 3 ? 0.8 : 1.35));
        else if (T.kind === "fan")
          on = a <= Math.max((stalk * f.high) / T.high, Math.min(1, 0.35 + t * 0.85)) && !(t > 0.9 && a > 0.8);
        else if (T.kind === "shark")
          on =
            v > 0
              ? a <= t * 1.1 + stalk * 0.3 && a >= (t - 0.38) * 1.5
              : a <= t * 0.62 + stalk * 0.3 && a >= (t - 0.5) * 1.4 && a < 0.62;
        else on = a <= 0.25 + 0.75 * t && a >= (t - 0.3) * 0.7;
        return on ? [tint(T.color, -t, v, x, r), 0.5] : null;
      }
      const h = half(q);
      if (Math.abs(y) <= h) {
        const e = Math.sqrt(Math.max(0, 1 - (y / (h + 0.12)) ** 2));
        const w = Math.max(1, Math.min(f.wide, Math.round(f.wide * e * (h / (f.high / 2)) ** 0.72)));
        return [f.paint(q, y / Math.max(0.3, h), x, r), w];
      }
      for (const n of f.fins ?? []) {
        const top = n.top !== false;
        const d = Math.abs(y) - h;
        if (y > 0 !== top || d > n.high) continue;
        const k = d / n.high;
        const lean = (n.lean ?? 0) * k;
        const a = n.at[0] - lean * 0.9;
        const c = n.at[1] - lean - k * k * (n.at[1] - n.at[0]) * 0.35;
        if (q >= a && q <= c && (!n.spiky || (x + r) % 2 === 0 || k < 0.5))
          return [tint(n.color, q, y > 0 ? 1 : -1, x, r), 0.5];
      }
      return null;
    },
    seg,
    L > 22 ? 9 : 6,
  );
  for (const j of J) {
    const h = Math.max(1, half(u(j)) * 1.1);
    const s = seg(j);
    b.add(j, 0, 0, 0.74, h, 0.74, "stone", { form: "round", seg: s });
  } // the pin of the hinge
  if (f.eye) {
    const [eu, ev] = f.eye.at;
    const x = X(eu);
    const h = half(eu);
    const y = ev * h;
    const e = Math.sqrt(1 - ev * ev);
    const w = Math.max(1, Math.min(f.wide, Math.round(f.wide * e * (h / (f.high / 2)) ** 0.72)));
    b.eyes(x, y, w / 2, f.eye.r, { iris: f.eye.iris });
  }
  if (f.pec) {
    const p = f.pec;
    const x = X(p.at);
    const h = half(p.at);
    const y = (p.low ?? -0.3) * h;
    const z = Math.max(1, Math.round(f.wide * 0.9 * (h / (f.high / 2)) ** 0.72)) / 2;
    for (let i = 0; i < Math.ceil(p.wide); i++)
      b.both(
        x - p.long * 0.3 - i * 0.7,
        y,
        z + (p.wide - i * 0.5) / 2,
        p.long * (1 - i * 0.12),
        PLATE * 0.9,
        p.wide - i * 0.5,
        p.color,
        { flap: 1, hy: y, hz: z },
      );
  }
  f.more?.(b, { x: X, half });
  return b.model(T.long + L, [(T.long + L) / 2, 0], {
    at: J,
    amp: f.amp ?? 0.34,
    up: f.up,
    flap: f.flap ?? [-0.45, 0.32, 1.4, 0],
  });
}
