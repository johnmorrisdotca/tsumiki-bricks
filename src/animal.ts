import { BufferGeometry, Float32BufferAttribute, Color as Ink, Quaternion, Vector3 } from "three";
import { PLATE, type Rec } from "./build.ts";
import { type Color, hexOf, type Paint } from "./colors.ts";
import type { Joints } from "./plastic.ts";
import { EDGE, type Form, form, KNOB } from "./shapes.ts";

/**
 * An animal as one shape. Its middle is at 0, its head looks to +x, and one unit is one stud.
 *
 * @example
 * ```ts
 * import { animalShape, type Shape } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const koi: Shape = animalShape("koi");
 * console.log(koi.long, koi.joints.at);
 * ```
 */
export interface Shape {
  /** All bricks as one geometry, with the attributes that the joints need. */
  geometry: BufferGeometry;
  /** Its length in studs. */
  long: number;
  /** Where it bends. */
  joints: Joints;
  /** True for see-through animals. */
  clear: boolean;
}

/**
 * A piece of an animal, in studs, with the head towards +x.
 *
 * @example
 * ```ts
 * import { Beast, type Piece } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const fin: Partial<Piece> = { flap: 1, hy: 0, hz: 1 };
 * console.log(new Beast().add(3, 0, 2, 2, 0.33, 2, "orange", fin).recs.length);
 * ```
 */
export interface Piece extends Rec {
  /** How many joints lie between it and the body. */
  seg?: number;
  /** Puts it on a hinge, on the left (-1) or on the right (1). */
  flap?: -1 | 1;
  /** The height of that hinge. */
  hy?: number;
  /** The depth of that hinge. */
  hz?: number;
}
const key = (x: number, y: number, z: number) => `${x},${y},${z}`;

/**
 * Collects the bricks of an animal of your own and makes them into one shape with joints.
 * The animals of this package are made with it.
 *
 * @example
 * ```ts
 * import { Beast } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const fish = new Beast()
 *   .body(9, [-3, 3], (x, y) => [x > 6 ? "white" : "orange", y === 0 ? 3 : 1])
 *   .eyes(7, 0.2, 1.5, 0.4);
 * console.log(fish.recs.length);
 * ```
 */
export class Beast {
  readonly recs: Piece[] = [];
  private full = new Set<string>();
  add(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, o: Partial<Piece> = {}) {
    this.recs.push({ x, y, z, w, h, d, c: hexOf(c), flat: true, ...o });
    return this;
  }
  /** The same piece on both sides. */
  both(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, o: Partial<Piece> = {}) {
    for (const s of [1, -1] as const)
      this.add(x, y, z * s, w, h, d, c, {
        ...o,
        flap: o.flap && s,
        hz: (o.hz ?? 0) * s,
        q: o.q && (s > 0 ? o.q : new Quaternion(-o.q.x, -o.q.y, o.q.z, o.q.w)),
      });
    return this;
  }
  /** Round eyes on the flanks: a white tile, a black one, and a glint. */
  eyes(x: number, y: number, z: number, r = 0.5, o: Partial<Piece> & { iris?: Color } = {}) {
    const q = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
    const { iris = "white", ...p } = o;
    this.both(x, y, z + 0.06, r * 2, 0.16, r * 2, iris, { form: "round", q, ...p });
    this.both(x + r * 0.12, y, z + 0.17, r * 1.25, 0.12, r * 1.25, "black", { form: "round", q, ...p });
    return this.both(x + r * 0.36, y + r * 0.3, z + 0.24, r * 0.36, 0.05, r * 0.36, "white", {
      form: "round",
      q,
      glow: 0.4,
      ...p,
    });
  }
  /**
   * A body out of layers one plate high. For each stud along and each plate up, `at` gives a colour and how many studs wide the body is there; below one stud it is a fin.
   * Equal neighbours become one brick.
   */
  body(
    len: number,
    rows: [number, number],
    at: (x: number, y: number) => [Paint, number] | null,
    seg: (x: number) => number = () => 0,
    most = 6,
  ) {
    const grid = new Map<string, [Paint, number]>();
    for (let y = rows[0]; y < rows[1]; y++)
      for (let x = 0; x < len; x++) {
        const q = at(x, y);
        if (q) grid.set(`${x},${y}`, [q[0], q[1]]);
      }
    const get = (x: number, y: number) => grid.get(`${x},${y}`);
    const same = (a?: [Paint, number], b?: [Paint, number]) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
    const used = new Set<string>();
    for (let y = rows[0]; y < rows[1]; y++)
      for (let x = 0; x < len; x++) {
        const q = get(x, y);
        if (!q || used.has(`${x},${y}`)) continue;
        const s = seg(x);
        const lim = 2 + ((x * 7 + y * 13) & 3) + (most > 6 ? 2 : 0);
        let n = 1;
        while (n < lim && same(get(x + n, y), q) && !used.has(`${x + n},${y}`) && seg(x + n) === s) n++;
        let h = 1;
        for (; h < 3; h++) {
          let ok = y + h < rows[1];
          for (let i = 0; ok && i < n; i++) ok = same(get(x + i, y + h), q) && !used.has(`${x + i},${y + h}`);
          if (!ok) break;
        }
        if (h === 2) h = 1;
        for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) used.add(`${x + i},${y + j}`);
        this.add(x + n / 2, (y + h / 2) * PLATE, 0, n, h * PLATE, q[1], q[0], { seg: s, flat: q[1] < 1 });
        for (let i = 0; i < n; i++)
          for (let j = 0; j < h; j++) for (let k = 0; k < q[1]; k++) this.full.add(key(x + i, y + j, k - q[1] / 2));
      }
    this.covered = (x, y, z) => {
      const q = get(Math.floor(x), y);
      return !!q && Math.abs(z) < q[1] / 2 + KNOB.r * 0.6;
    };
    return this;
  }
  private covered: (x: number, y: number, z: number) => boolean = () => false;
  /** Bakes everything into one shape of the length `len` in studs, with its middle at `mid`. */
  model(len: number, mid: [number, number], joints: Joints, clear = false): Shape {
    const P: number[] = [];
    const N: number[] = [];
    const K: number[] = [];
    const S: number[] = [];
    const BL: number[] = [];
    const BS: number[] = [];
    const BX: number[] = [];
    const I: number[] = [];
    const v = new Vector3();
    const n = new Vector3();
    const one = new Quaternion();
    const Y = new Vector3(0, 1, 0);
    // Large animals have hundreds of bricks: plain boxes there, the seams come from the shader.
    const many = this.recs.length > 40;
    const bake = (
      f: Form,
      r: Piece,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      kind: number,
    ) => {
      const g = form(f);
      const p = g.getAttribute("position");
      const m = g.getAttribute("normal");
      const a = g.getAttribute("aIn");
      const base = P.length / 3;
      const q = r.q ?? (r.turn ? new Quaternion().setFromAxisAngle(Y, (r.turn * Math.PI) / 2) : one);
      const c = new Ink(r.c);
      const seed = Math.abs(Math.sin(r.x * 12.98 + r.y * 78.2 + r.z * 3.1));
      const e = [w, h, d].map((q) => Math.min(EDGE, q * 0.3));
      c.multiplyScalar(0.97 + seed * 0.06);
      for (let i = 0; i < p.count; i++) {
        v.set(p.getX(i) * w - a.getX(i) * e[0], p.getY(i) * h - a.getY(i) * e[1], p.getZ(i) * d - a.getZ(i) * e[2]);
        BL.push(v.x, v.y, v.z);
        BS.push(w, h, d);
        BX.push(seed, r.glow ?? 0, kind);
        v.applyQuaternion(q);
        P.push(v.x + x - mid[0], v.y + y - mid[1], v.z + z);
        n.set(m.getX(i) / w, m.getY(i) / h, m.getZ(i) / d)
          .normalize()
          .applyQuaternion(q);
        N.push(n.x, n.y, n.z);
        K.push(c.r, c.g, c.b);
        S.push(r.seg ?? 0, r.flap ?? 0, (r.hy ?? 0) - mid[1], r.hz ?? 0);
      }
      for (const i of g.index?.array ?? []) I.push(base + i);
    };
    for (const r of this.recs) {
      const on = !r.flat && r.form !== "cone" && r.form !== "slope" && r.form !== "ball";
      bake(
        many && (r.form ?? "box") === "box" ? "boxfar" : (r.form ?? "box"),
        r,
        r.x,
        r.y,
        r.z,
        r.w,
        r.h,
        r.d,
        r.form === "ball" ? 4 : r.form === "round" || r.form === "cone" ? 2 : on ? 1 : 0,
      );
      if (!on) continue;
      const nw = Math.max(1, Math.round(r.w));
      const nd = Math.max(1, Math.round(r.d));
      const top = Math.round((r.y + r.h / 2) / PLATE);
      for (let i = 0; i < nw; i++)
        for (let j = 0; j < nd; j++) {
          v.set(i - (nw - 1) / 2, r.h / 2 + KNOB.h / 2, j - (nd - 1) / 2);
          if (r.q) v.applyQuaternion(r.q);
          const x = r.x + v.x;
          const z = r.z + v.z;
          if (!r.flap && this.covered(x, top, z)) continue;
          bake(many || len > 26 ? "knobfar" : "knob", r, x, r.y + v.y, z, KNOB.r * 2, KNOB.h, KNOB.r * 2, 3);
        }
    }
    const g = new BufferGeometry();
    const set = (id: string, l: number[], s: number) => g.setAttribute(id, new Float32BufferAttribute(l, s));
    set("position", P, 3);
    set("normal", N, 3);
    set("color", K, 3);
    set("aSeg", S, 4);
    set("aBL", BL, 3);
    set("aBS", BS, 3);
    set("aBX", BX, 3);
    g.setIndex(I);
    g.computeBoundingSphere();
    return { geometry: g, long: len, joints: { ...joints, at: joints.at.map((x) => x - mid[0]) }, clear };
  }
}
