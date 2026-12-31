import {
  Group,
  Color as Ink,
  InstancedBufferAttribute,
  InstancedMesh,
  type Material,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { hexOf, type Paint } from "./colors.ts";
import { type Live, live, setPlastic } from "./plastic.ts";
import { random } from "./random.ts";
import { type Form, form, KNOB } from "./shapes.ts";

export type Body = "box" | "round" | "cone" | "slope" | "ball";
export interface Part {
  form?: Body /** without knobs on top */;
  flat?: boolean /** see-through */;
  clear?: boolean /** gives light: always (1), or only at night (-1) */;
  glow?: number /** turned about the upright, in quarters for grid parts */;
  turn?: number;
  /** any other turn */ q?: Quaternion /** how far it sways, in studs; below 0 it rises instead, that many studs a second, and WAVE makes it part of the water's surface */;
  sway?: number /** when it is put on, 0 to 1; left out, from the bottom to the top */;
  born?: number /** draws no shadow */;
  faint?: boolean;
}
export const WAVE = 99;
/** One brick: its middle and size, all in studs. */
export interface Rec extends Part {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  c: string;
}
/** A plate is a third of a stud high. Heights on the grid count in plates. */
export const PLATE = 1 / 3;
const key = (x: number, y: number, z: number) => x + 2048 + 4096 * (z + 2048 + 4096 * (y + 1024));

export interface Finish {
  /** where the camera stands, in studs from this set's origin. Bricks farther away are drawn more simply; left out, all are drawn in full */ eye?: readonly [
    number,
    number,
    number,
  ];
  /** how near the knobs are drawn in full, in studs */ near?: number;
  /** how high a brick falls from when it is put on, in studs */ drop?: number;
  /** the part of the building time in which these bricks are put on, 0 to 1 */ from?: number;
  to?: number;
  /** when a brick is put on, 0 to 1; left out, from the bottom to the top */ order?: (r: Rec) => number;
  /** where rising parts begin and how far they go, in studs; below 0 they fall */ rise?: readonly [number, number];
}

/**
 * Collects bricks on a grid and makes them into a few draw calls. One unit is one stud, so scale `root` to the size you need.
 * Call `done()` once all bricks are in, and `update(seconds)` for each frame if something is to move.
 */
export class Bricks {
  readonly root = new Group();
  readonly recs: Rec[] = [];
  /** what these bricks and their parts share: the time, the building up and the night */ readonly shared: Live;
  readonly random: () => number;
  private readonly full = new Set<number>();
  private readonly parts: Bricks[] = [];
  private knobs = true;
  constructor(
    o: { /** the same seed gives the same bricks */ seed?: number; shared?: Live; random?: () => number } = {},
  ) {
    this.shared = o.shared ?? live();
    this.random = o.random ?? random(o.seed);
  }
  private r() {
    return this.random();
  }
  /** Moves the time on: bricks that sway, rise or are being put on. */
  update(seconds: number) {
    this.shared.uTime.value = seconds;
    return this;
  }
  /** Lets the bricks put themselves on in so many seconds from the time 0; with 0 they are all there. */
  build(seconds: number) {
    this.shared.uBuild.value = seconds;
    return this;
  }
  /** 0 by day to 1 at night, when windows and lamps with a `glow` below 0 are lit. */
  night(dark: number) {
    this.shared.uNight.value = dark;
    return this;
  }
  /** Takes the bricks away and frees what they hold. */
  dispose() {
    for (const p of this.parts) p.dispose();
    for (const mesh of [...this.root.children])
      if (mesh instanceof InstancedMesh) {
        mesh.geometry.dispose();
        (mesh.material as Material).dispose();
        mesh.customDepthMaterial?.dispose();
        mesh.dispose();
      }
    this.root.removeFromParent();
  }
  /** A brick on the grid: the corner nearest to the origin, then its size. Its place counts as taken, so knobs under another brick are left out. */
  put(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, o: Part = {}) {
    for (let i = 0; i < w; i++)
      for (let k = 0; k < d; k++) for (const j of h > 1 ? [y, y + h - 1] : [y]) this.full.add(key(x + i, j, z + k));
    this.recs.push({ x: x + w / 2, y: (y + h / 2) * PLATE, z: z + d / 2, w, h: h * PLATE, d, c: hexOf(c), ...o });
    return this;
  }
  /** A brick anywhere, by its middle, in studs all ways. */
  free(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, o: Part = {}) {
    this.recs.push({ x, y, z, w, h, d, c: hexOf(c), flat: true, ...o });
    return this;
  }
  taken(x: number, y: number, z: number) {
    return this.full.has(key(x, y, z));
  }
  /** Bricks that move together, such as a boat, with their own origin in studs. */
  part(x: number, y: number, z: number) {
    const b = new Bricks({ shared: this.shared, random: this.random });
    b.root.position.set(x, y, z);
    this.root.add(b.root);
    this.parts.push(b);
    return b;
  }
  /** A wall in bond: rows of bricks of mixed lengths, with a hole wherever `c` gives null. `along` is the way it runs. */
  wall(
    x: number,
    y: number,
    z: number,
    len: number,
    rows: number,
    c: (i: number, row: number) => Paint | null,
    o: Part & { along?: "x" | "z"; thick?: number; high?: number; most?: number } = {},
  ) {
    const { along = "x", thick = 1, high = 3, most = 4, ...p } = o;
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < len; ) {
        const col = c(i, r);
        if (!col) {
          i++;
          continue;
        }
        let n = 1;
        const want = i === 0 && r % 2 ? Math.ceil(most / 2) : 1 + Math.floor(this.r() * most);
        while (n < want && i + n < len && c(i + n, r) === col) n++;
        if (along === "x") this.put(x + i, y + r * high, z, n, high, thick, col, p);
        else this.put(x, y + r * high, z + i, thick, high, n, col, p);
        i += n;
      }
    return this;
  }
  /** Ground in steps of one plate: flat stretches become larger plates. */
  ground(
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    height: (x: number, z: number) => number,
    color: (x: number, z: number, y: number) => Paint | null,
    o: Part = {},
  ) {
    const W = x1 - x0;
    const D = z1 - z0;
    const H = new Int16Array(W * D);
    const K: (Paint | null)[] = [];
    const used = new Uint8Array(W * D);
    const at = (i: number, k: number) => i + W * k;
    for (let k = 0; k < D; k++)
      for (let i = 0; i < W; i++) {
        H[at(i, k)] = Math.round(height(x0 + i, z0 + k));
        K[at(i, k)] = color(x0 + i, z0 + k, H[at(i, k)]);
      }
    const sizes = [
      [4, 2],
      [2, 4],
      [4, 4],
      [2, 2],
      [3, 2],
      [2, 3],
      [1, 2],
      [2, 1],
      [1, 1],
    ];
    for (let k = 0; k < D; k++)
      for (let i = 0; i < W; i++) {
        const a = at(i, k);
        if (used[a] || !K[a]) continue;
        const from = Math.floor(this.r() * 5);
        for (let s = from; s < sizes.length; s++) {
          const [w, d] = sizes[s];
          let ok = i + w <= W && k + d <= D;
          for (let q = 0; ok && q < d; q++)
            for (let p = 0; ok && p < w; p++) {
              const b = at(i + p, k + q);
              ok = !used[b] && H[b] === H[a] && K[b] === K[a];
            }
          if (!ok) continue;
          let low = H[a];
          for (let q = -1; q <= d; q++)
            for (let p = -1; p <= w; p++) {
              const I = i + p;
              const Q = k + q;
              if (I >= 0 && Q >= 0 && I < W && Q < D) {
                used[at(I, Q)] ||= Number(p >= 0 && q >= 0 && p < w && q < d);
                low = Math.min(low, H[at(I, Q)]);
              }
            }
          let deep = Math.max(1, Math.min(100, H[a] - low));
          for (let y = H[a]; deep > 0; ) {
            const n = deep > 8 ? 6 : deep;
            this.put(x0 + i, y - n, z0 + k, w, n, d, K[a] as Paint, o);
            y -= n;
            deep -= n;
          }
          break;
        }
      }
    return this;
  }
  /** A solid shape out of bricks: only what can be seen from outside is made. `high` is the height of a layer in plates. */
  solid(
    b: { x: [number, number]; y: [number, number]; z: [number, number] },
    inside: (x: number, y: number, z: number) => Paint | null | false,
    o: Part & { high?: number; most?: number } = {},
  ) {
    const { high = 3, most = 4, ...p } = o;
    const [x0, x1] = b.x;
    const [z0, z1] = b.z;
    const n = Math.ceil((b.y[1] - b.y[0]) / high);
    const W = x1 - x0;
    const D = z1 - z0;
    const g: (Paint | null)[] = new Array(W * D * n).fill(null);
    const at = (i: number, j: number, k: number) => i + W * (k + D * j);
    const get = (i: number, j: number, k: number) =>
      i < 0 || k < 0 || i >= W || k >= D || j >= n ? null : j < 0 ? "#x" : g[at(i, j, k)];
    for (let j = 0; j < n; j++)
      for (let k = 0; k < D; k++)
        for (let i = 0; i < W; i++) g[at(i, j, k)] = inside(x0 + i, b.y[0] + j * high, z0 + k) || null;
    const seen = (i: number, j: number, k: number) =>
      !(
        get(i - 1, j, k) &&
        get(i + 1, j, k) &&
        get(i, j - 1, k) &&
        get(i, j + 1, k) &&
        get(i, j, k - 1) &&
        get(i, j, k + 1)
      );
    for (let j = 0; j < n; j++) {
      const used = new Uint8Array(W * D);
      const ax = j % 2 === 0;
      for (let k = 0; k < D; k++)
        for (let i = 0; i < W; i++) {
          const c = g[at(i, j, k)];
          if (!c || used[i + W * k]) continue;
          if (!seen(i, j, k)) {
            this.full.add(key(x0 + i, b.y[0] + j * high, z0 + k));
            continue;
          }
          const can = (I: number, K: number) =>
            I < W && K < D && !used[I + W * K] && g[at(I, j, K)] === c && seen(I, j, K);
          const want = 1 + Math.floor(this.r() * most);
          let w = 1;
          let d = 1;
          if (ax) {
            while (w < want && can(i + w, k)) w++;
          } else while (d < want && can(i, k + d)) d++;
          if (ax && this.r() < 0.5) {
            let all = true;
            for (let q = 0; q < w; q++) all &&= can(i + q, k + 1);
            if (all) d = 2;
          }
          for (let q = 0; q < d; q++) for (let r = 0; r < w; r++) used[i + r + W * (k + q)] = 1;
          this.put(x0 + i, b.y[0] + j * high, z0 + k, w, high, d, c, p);
        }
    }
    return this;
  }
  /** Leaves out all knobs, for walls that are far away. */
  plain() {
    this.knobs = false;
    return this;
  }
  /** Makes the meshes, for this set and its parts, and gives back `root`. */
  done(o: Finish = {}): Group {
    interface One {
      m: Matrix4;
      c: Ink;
      b: [number, number, number];
      w: [number, number];
    }
    const near = o.eye ? (o.near ?? 30) : Infinity;
    const plain = Math.max(33, near * 1.35);
    const from = o.from ?? 0;
    const to = o.to ?? 1;
    const sets = new Map<string, { form: Form; clear: boolean; faint: boolean; list: One[] }>();
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const r of this.recs) {
      y0 = Math.min(y0, r.y);
      y1 = Math.max(y1, r.y);
    }
    const Y = new Vector3(0, 1, 0);
    const P = new Vector3();
    const S = new Vector3();
    const off = new Vector3();
    const Q = new Quaternion();
    const eye = new Vector3(...(o.eye ?? [0, 0, 0]));
    const add = (f: Form, r: Rec, m: Matrix4, c: Ink, b: [number, number, number]) => {
      const clear = !!r.clear;
      const faint = !!r.faint || f === "knobfar" || f === "knobtiny";
      const k = f + clear + faint;
      if (!sets.has(k)) sets.set(k, { form: f, clear, faint, list: [] });
      sets.get(k)?.list.push({ m, c, b, w: [r.sway ?? 0, r.y] });
    };
    for (const r of this.recs) {
      const c = new Ink(r.c);
      const t = 1 + (this.r() - 0.5) * 0.07;
      c.multiplyScalar(t);
      Q.copy(r.q ?? Q.setFromAxisAngle(Y, ((r.turn ?? 0) * Math.PI) / 2));
      const q = Q.clone();
      const odd = !r.q && (r.turn ?? 0) % 2;
      const w = odd ? r.d : r.w;
      const d = odd ? r.w : r.d;
      const born =
        from +
        (to - from) *
          (r.born ?? Math.min(1, (o.order ? o.order(r) : (r.y - y0) / Math.max(1, y1 - y0)) * 0.82 + this.r() * 0.18));
      const on = !r.flat && (r.form ?? "box") !== "slope" && r.form !== "cone" && r.form !== "ball" && this.knobs;
      const kind = r.form ?? "box";
      const far = P.set(r.x, r.y, r.z).distanceTo(eye) - Math.max(w, r.h, d) * 0.5 > plain;
      add(
        far && (kind === "box" || kind === "round" || kind === "ball") ? `${kind}far` : kind,
        r,
        new Matrix4().compose(P.set(r.x, r.y, r.z), q, S.set(w, r.h, d)),
        c,
        [born, r.glow ?? 0, r.form === "ball" ? 4 : r.form === "round" || r.form === "cone" ? 2 : on && !r.q ? 1 : 0],
      );
      if (!on) continue;
      const top = Math.round((r.y + r.h / 2) / PLATE);
      const grid =
        !r.q &&
        Math.abs(r.x - r.w / 2 - Math.round(r.x - r.w / 2)) < 0.01 &&
        Math.abs(r.z - r.d / 2 - Math.round(r.z - r.d / 2)) < 0.01;
      const nw = Math.max(1, Math.floor(w + 0.01));
      const nd = Math.max(1, Math.floor(d + 0.01));
      for (let i = 0; i < nw; i++)
        for (let k = 0; k < nd; k++) {
          off.set(i - (nw - 1) / 2, r.h / 2 + KNOB.h / 2, k - (nd - 1) / 2).applyQuaternion(q);
          const x = r.x + off.x;
          const z = r.z + off.z;
          if (grid && this.full.has(key(Math.floor(x), top, Math.floor(z)))) continue;
          P.set(x, r.y + off.y, z);
          const gap = P.distanceTo(eye);
          const f: Form = gap < near ? "knob" : gap < near * 1.6 ? "knobfar" : "knobtiny";
          add(f, r, new Matrix4().compose(P, q, S.set(KNOB.r * 2, KNOB.h, KNOB.r * 2)), c, [born, r.glow ?? 0, 3]);
        }
    }
    for (const s of sets.values()) {
      const g = form(s.form).clone();
      const n = s.list.length;
      const { material, depth } = setPlastic(this.shared, s.clear, o.drop, o.rise);
      const mesh = new InstancedMesh(g, material, n);
      const B = new Float32Array(n * 3);
      const W = new Float32Array(n * 2);
      s.list.forEach((x, i) => {
        mesh.setMatrixAt(i, x.m);
        mesh.setColorAt(i, x.c);
        B.set(x.b, i * 3);
        W.set(x.w, i * 2);
      });
      g.setAttribute("aB", new InstancedBufferAttribute(B, 3));
      g.setAttribute("aW", new InstancedBufferAttribute(W, 2));
      mesh.customDepthMaterial = depth;
      mesh.castShadow = !s.faint && !s.clear;
      mesh.receiveShadow = true;
      mesh.computeBoundingSphere();
      if (mesh.boundingSphere) mesh.boundingSphere.radius += 3 + Math.abs(o.rise?.[1] ?? 0);
      if (s.clear) mesh.renderOrder = 4;
      this.root.add(mesh);
    }
    for (const p of this.parts)
      if (p.recs.length) {
        const e = p.root.position;
        p.done(o.eye ? { ...o, eye: [o.eye[0] - e.x, o.eye[1] - e.y, o.eye[2] - e.z] } : o);
      }
    this.recs.length = 0;
    return this.root;
  }
}
