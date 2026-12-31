import { BoxGeometry, BufferGeometry, Float32BufferAttribute, SphereGeometry, Vector3 } from "three";

// Our own measure: a brick is as tall as it is wide, a plate is a third of that, and the knob on top is low, broad and dished.
// All parts are one unit in size and are stretched to fit; `aIn` says which way a corner moves inwards for the rounded edge,
// so that edge is equally wide on every part.

/**
 * The parts everything is made of. Those that end in `far` or `tiny` are plainer ones for a distance.
 *
 * @example
 * ```ts
 * import { type Form, form } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const forms: Form[] = ["box", "boxfar"];
 * for (const one of forms) console.log(one, form(one).getAttribute("position").count);
 * ```
 */
export type Form =
  | "box"
  | "round"
  | "cone"
  | "slope"
  | "ball"
  | "knob"
  | "knobfar"
  | "knobtiny"
  | "boxfar"
  | "roundfar"
  | "ballfar";

/**
 * The knob on a brick: its radius and its height, in studs.
 *
 * @example
 * ```ts
 * import { KNOB } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * console.log(KNOB.r, KNOB.h);
 * ```
 */
export const KNOB = { r: 0.31, h: 0.19 };

/**
 * How wide the rounded edge of a part is, in studs.
 *
 * @example
 * ```ts
 * import { EDGE } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * console.log(EDGE);
 * ```
 */
export const EDGE = 0.045;

type V = [number, number, number];
class Maker {
  P: number[] = [];
  N: number[] = [];
  A: number[] = [];
  I: number[] = [];
  v(p: V, n: V, a: V) {
    this.P.push(...p);
    this.N.push(...n);
    this.A.push(...a);
    return this.P.length / 3 - 1;
  }
  /** A face with four corners, turned so that it faces the way its corners do. */
  quad(a: number, b: number, c: number, d: number) {
    this.tri(a, b, c);
    this.tri(a, c, d);
  }
  tri(a: number, b: number, c: number) {
    const p = (i: number) =>
      new Vector3(
        this.P[i * 3] - this.A[i * 3] * 0.05,
        this.P[i * 3 + 1] - this.A[i * 3 + 1] * 0.05,
        this.P[i * 3 + 2] - this.A[i * 3 + 2] * 0.05,
      );
    const n = (i: number) => new Vector3(this.N[i * 3], this.N[i * 3 + 1], this.N[i * 3 + 2]);
    const A = p(a);
    const f = p(b).sub(A).cross(p(c).sub(A));
    if (f.dot(n(a).add(n(b)).add(n(c))) < 0) this.I.push(a, c, b);
    else this.I.push(a, b, c);
  }
  done() {
    const g = new BufferGeometry();
    g.setAttribute("position", new Float32BufferAttribute(this.P, 3));
    g.setAttribute("normal", new Float32BufferAttribute(this.N, 3));
    g.setAttribute("aIn", new Float32BufferAttribute(this.A, 3));
    g.setIndex(this.I);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }
}

/** A block with rounded edges. `front` lowers the front edge (+z) of the top, for a roof brick. */
function block(front = 1) {
  const m = new Maker();
  const at = new Map<string, number>();
  const s = [-1, 1];
  const tilt = 1 - front;
  const y = (sy: number, sz: number) => (sy > 0 && sz > 0 ? front - 0.5 : sy * 0.5);
  const id = (axis: number, x: number, yy: number, z: number) => at.get([axis, x, yy, z].join()) as number;
  for (const x of s)
    for (const yy of s)
      for (const z of s) {
        const p: V = [x * 0.5, y(yy, z), z * 0.5];
        const up: V = yy > 0 && tilt ? [0, 1, tilt] : [0, yy, 0];
        const l = Math.hypot(...up);
        at.set([0, x, yy, z].join(), m.v(p, [x, 0, 0], [0, yy, z]));
        at.set([1, x, yy, z].join(), m.v(p, up.map((q) => q / l) as V, [x, 0, z]));
        at.set([2, x, yy, z].join(), m.v(p, [0, 0, z], [x, yy, 0]));
      }
  for (const a of s) {
    m.quad(id(0, a, -1, -1), id(0, a, 1, -1), id(0, a, 1, 1), id(0, a, -1, 1));
    m.quad(id(1, -1, a, -1), id(1, 1, a, -1), id(1, 1, a, 1), id(1, -1, a, 1));
    m.quad(id(2, -1, -1, a), id(2, 1, -1, a), id(2, 1, 1, a), id(2, -1, 1, a));
    for (const b of s) {
      m.quad(id(0, a, b, -1), id(0, a, b, 1), id(1, a, b, 1), id(1, a, b, -1));
      m.quad(id(1, -1, a, b), id(1, 1, a, b), id(2, 1, a, b), id(2, -1, a, b));
      m.quad(id(0, a, -1, b), id(0, a, 1, b), id(2, a, 1, b), id(2, a, -1, b));
      for (const c of s) m.tri(id(0, a, b, c), id(1, a, b, c), id(2, a, b, c));
    }
  }
  return m.done();
}
/** Turned parts: `rings` from the outside bottom to the middle of the top, each with radius, height, normal and inward direction. */
function turned(
  n: number,
  rings: { r: number; y: number; n: [number, number]; a: [number, number] }[],
  close: boolean,
) {
  const m = new Maker();
  const row = rings.map((q) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      const c = Math.cos(t);
      const s = Math.sin(t);
      return m.v([c * q.r, q.y, s * q.r], [c * q.n[0], q.n[1], s * q.n[0]], [c * q.a[0], q.a[1], s * q.a[0]]);
    }),
  );
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      m.quad(row[k][i], row[k][j], row[k + 1][j], row[k + 1][i]);
    }
  const cap = (q: number[], y: number, up: number) => {
    const o = m.v([0, y, 0], [0, up, 0], [0, 0, 0]);
    for (let i = 0; i < n; i++) m.tri(o, q[i], q[(i + 1) % n]);
  };
  cap(row[row.length - 1], rings[rings.length - 1].y, 1);
  if (close) {
    const r = rings[0];
    const b = Array.from({ length: n }, (_, i) => {
      const t = (i / n) * Math.PI * 2;
      return m.v([Math.cos(t) * r.r, r.y, Math.sin(t) * r.r], [0, -1, 0], [0, 0, 0]);
    });
    cap(b, r.y, -1);
  }
  return m.done();
}
const had = new Map<Form, BufferGeometry>();
const make: Record<Form, () => BufferGeometry> = {
  box: () => block(),
  slope: () => block(0.22),
  round: () =>
    turned(
      16,
      [
        { r: 0.5, y: -0.5, n: [1, 0], a: [0, 0] },
        { r: 0.5, y: 0.5, n: [1, 0], a: [0, 1] },
        { r: 0.5, y: 0.5, n: [0, 1], a: [1, 0] },
      ],
      true,
    ),
  cone: () =>
    turned(
      14,
      [
        { r: 0.5, y: -0.5, n: [0.9, 0.43], a: [0, 0] },
        { r: 0.24, y: 0.5, n: [0.9, 0.43], a: [0, 1] },
        { r: 0.24, y: 0.5, n: [0, 1], a: [1, 0] },
      ],
      true,
    ),
  ball: () => {
    const g = new SphereGeometry(0.5, 16, 12);
    g.deleteAttribute("uv");
    g.setAttribute("aIn", new Float32BufferAttribute(new Float32Array(g.getAttribute("position").count * 3), 3));
    return g;
  },
  knob: () =>
    turned(
      12,
      [
        { r: 0.5, y: -0.5, n: [1, 0], a: [0, 0] },
        { r: 0.5, y: 0.5, n: [1, 0], a: [0, 1] },
        { r: 0.5, y: 0.5, n: [0, 1], a: [1, 0] },
        { r: 0.3, y: 0.5, n: [-0.3, 0.95], a: [0, 0] },
        { r: 0.22, y: 0.26, n: [-0.3, 0.95], a: [0, 0] },
      ],
      false,
    ),
  boxfar: () => {
    const g = new BoxGeometry();
    g.deleteAttribute("uv");
    g.setAttribute("aIn", new Float32BufferAttribute(new Float32Array(72), 3));
    return g;
  },
  roundfar: () =>
    turned(
      16,
      [
        { r: 0.5, y: -0.5, n: [1, 0], a: [0, 0] },
        { r: 0.5, y: 0.5, n: [1, 0], a: [0, 0] },
        { r: 0.5, y: 0.5, n: [0, 1], a: [0, 0] },
      ],
      true,
    ),
  ballfar: () => {
    const g = new SphereGeometry(0.5, 9, 7);
    g.deleteAttribute("uv");
    g.setAttribute("aIn", new Float32BufferAttribute(new Float32Array(g.getAttribute("position").count * 3), 3));
    return g;
  },
  knobfar: () =>
    turned(
      7,
      [
        { r: 0.5, y: -0.5, n: [1, 0], a: [0, 0] },
        { r: 0.5, y: 0.5, n: [0.7, 0.7], a: [0, 0] },
      ],
      false,
    ),
  knobtiny: () =>
    turned(
      5,
      [
        { r: 0.5, y: -0.5, n: [1, 0], a: [0, 0] },
        { r: 0.5, y: 0.5, n: [0.7, 0.7], a: [0, 0] },
      ],
      false,
    ),
};

/**
 * The geometry of a part, one unit in size.
 *
 * @param f - Which part.
 * @returns The geometry. It is made once and shared, so clone it before you change it.
 * @example
 * ```ts
 * import { form } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const knob = form("knob").clone();
 * console.log(knob.getAttribute("aIn").itemSize);
 * ```
 */
export function form(f: Form) {
  const shape = had.get(f) ?? make[f]();
  had.set(f, shape);
  return shape;
}
