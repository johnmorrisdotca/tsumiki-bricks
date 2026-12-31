import {
  Group,
  Color as Ink,
  InstancedBufferAttribute,
  InstancedMesh,
  MathUtils,
  Matrix4,
  Quaternion,
  Vector3,
} from "three";
import { hexOf, type Paint } from "./colors.ts";
import { GLYPH, type Glyph, type GlyphBrick, glyph } from "./glyphs.ts";
import { type Live, live, setPlastic } from "./plastic.ts";
import { type Form, form, KNOB } from "./shapes.ts";

/**
 * How the digits look and change. All of it can be left out.
 *
 * @example
 * ```ts
 * import { type DigitsOptions, digits } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const o: DigitsOptions = { color: "gold", plate: "black", change: 1.5 };
 * console.log(digits("10:45", o).wide);
 * ```
 */
export interface DigitsOptions {
  /** The colour of the digits; white if left out. */
  color?: Paint;
  /** The colour of the plate behind them; navy if left out. */
  plate?: Paint;
  /** How much they shine by themselves, 0 to 1. */
  glow?: number;
  /** Seconds that a change takes, 0 for at once. */
  change?: number;
}

/**
 * A text of digits that is ready to put into a scene.
 *
 * @example
 * ```ts
 * import { type Digits, digits } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const score: Digits = digits("3-2");
 * score.setColor("lime");
 * console.log(score.wide);
 * ```
 */
export interface Digits {
  /** The digits: the middle at 0, facing +z. One unit is one stud, and a digit is 12 studs high. */
  root: Group;
  /** Studs from side to side for the text on show. */
  readonly wide: number;
  /** What the bricks share: with `uSnap` at 1 the digits change in small steps, as in a stop-motion film. */
  shared: Live;
  /** Shows a text of digits, colons, minus signs and spaces. Every digit keeps a place of the same width, so nothing moves when one changes. */
  set(text: string): void;
  /** Moves the time on. Gives back true while a change is under way, so a page can stop drawing afterwards. */
  update(seconds: number): boolean;
  /** Changes the colour of the digits. */
  setColor(color: Paint): void;
  /** Changes how much the digits shine by themselves, 0 to 1. */
  setGlow(glow: number): void;
  /** Takes the digits out of the scene and frees what they hold. */
  dispose(): void;
}

const FLAT = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
const cell = (char: string) => (char === ":" ? 4 : GLYPH.wide + 1);
const widthOf = (text: string) => [...text].reduce((sum, char) => sum + cell(char), 0);
/** A number of its own for each brick. */
const own = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const nameOf = (p: GlyphBrick) => [p.x, p.y, p.w, p.h, p.plate].join();

/** Bricks of one form whose number changes. */
class Pool {
  readonly mesh: InstancedMesh;
  private used = 0;
  private readonly most: number;
  constructor(shape: Form, shared: Live, most: number) {
    this.most = most;
    const { material, depth } = setPlastic(shared, false);
    this.mesh = new InstancedMesh(form(shape).clone(), material, most);
    this.mesh.customDepthMaterial = depth;
    const kinds = new Float32Array(most * 3);
    if (shape === "knob") for (let i = 0; i < most; i++) kinds[i * 3 + 2] = 3;
    this.mesh.geometry.setAttribute("aB", new InstancedBufferAttribute(kinds, 3));
    this.mesh.geometry.setAttribute("aW", new InstancedBufferAttribute(new Float32Array(most * 2), 2));
    this.mesh.setColorAt(0, new Ink());
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
  }
  start() {
    this.used = 0;
  }
  add(place: Matrix4, color: Ink, glow: number) {
    if (this.used >= this.most) return;
    this.mesh.setMatrixAt(this.used, place);
    this.mesh.setColorAt(this.used, color);
    this.mesh.geometry.getAttribute("aB").setY(this.used++, glow);
  }
  end() {
    this.mesh.count = this.used;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    this.mesh.geometry.getAttribute("aB").needsUpdate = true;
  }
  dispose() {
    this.mesh.geometry.dispose();
    (this.mesh.material as { dispose(): void }).dispose();
    this.mesh.customDepthMaterial?.dispose();
    this.mesh.dispose();
  }
}

/**
 * A text of digits, built of bricks on a dark plate so that it stands out before anything.
 * In a change, bricks that both digits share stay. The others are taken off one by one, and the new ones pressed on.
 *
 * @param text - Digits, colons, minus signs and spaces.
 * @param o - Colours, light and the time a change takes.
 * @returns The digits. Put their `root` into your scene.
 * @example
 * ```ts
 * import { digits } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const clock = digits("10:45", { color: "gold" });
 * clock.set("10:46");
 * console.log(clock.update(0)); // true while the change is under way
 * ```
 */
export function digits(text: string, o: DigitsOptions = {}): Digits {
  const shared = live();
  const root = new Group();
  const most = 90 * Math.max(8, text.length);
  const [boxes, knobs] = [new Pool("box", shared, most), new Pool("knob", shared, most)];
  root.add(boxes.mesh, knobs.mesh);
  const [ink, back] = [new Ink(hexOf(o.color ?? "white")), new Ink(hexOf(o.plate ?? "navy"))];
  const [place, at, size] = [new Matrix4(), new Vector3(), new Vector3()];
  const change = o.change ?? 2.6;
  let glow = o.glow ?? 0.15;
  let [now, was, done, from] = [text, text, 1, Number.NaN];

  /** `away`: 0 in its place, 1 taken off. */
  const brick = (p: GlyphBrick, left: number, away: number, id: number) => {
    const gone = away * away;
    const scale = Math.max(0.001, 1 - gone * gone);
    const deep = p.plate ? 0.33 : 0.66;
    const x = left + p.x + (own(id, 1) - 0.5) * 5 * gone;
    const y = p.y - GLYPH.high / 2 - 5 * gone * own(id, 2);
    const z = (p.plate ? -0.12 : 0.21 + deep / 2) + 9 * away;
    boxes.add(
      place.compose(at.set(x, y, z), FLAT, size.set(p.w * scale, deep * scale, p.h * scale)),
      p.plate ? back : ink,
      p.plate ? 0.02 : glow,
    );
    if (p.plate) return;
    for (let i = 0; i < p.w; i++)
      for (let j = 0; j < p.h; j++) {
        at.set(x + (i - (p.w - 1) / 2) * scale, y + (j - (p.h - 1) / 2) * scale, z + (deep / 2 + KNOB.h / 2) * scale);
        knobs.add(place.compose(at, FLAT, size.set(KNOB.r * 2 * scale, KNOB.h * scale, KNOB.r * 2 * scale)), ink, glow);
      }
  };
  const sign = (next: Glyph, old: Glyph | null, middle: number, index: number) => {
    const [kept, mine] = [new Set(old?.bricks.map(nameOf)), new Set(next.bricks.map(nameOf))];
    for (const [i, p] of next.bricks.entries()) {
      const on =
        !old || kept.has(nameOf(p))
          ? 1
          : MathUtils.clamp((done - 0.42 - (p.plate ? 0 : 0.12) - own(i, index) * 0.26) / 0.16, 0, 1);
      if (on > 0) brick(p, middle - next.wide / 2, 1 - on, i + index * 100);
    }
    for (const [i, p] of (old?.bricks ?? []).entries()) {
      const off = MathUtils.clamp((done - (p.plate ? 0.2 : 0) - own(i, index + 9) * 0.22) / 0.16, 0, 1);
      if (old && off < 1 && !mine.has(nameOf(p))) brick(p, middle - old.wide / 2, off, i + index * 100 + 50);
    }
  };
  const lay = () => {
    boxes.start();
    knobs.start();
    let x = -widthOf(now) / 2;
    for (const [i, char] of [...now].entries()) {
      sign(glyph(char), done < 1 && was[i] !== char ? glyph(was[i]) : null, x + cell(char) / 2, i);
      x += cell(char);
    }
    boxes.end();
    knobs.end();
  };
  lay();
  return {
    root,
    shared,
    get wide() {
      return widthOf(now);
    },
    set(next) {
      if (next === now) return;
      // a text of another build starts afresh, because its places are others
      const same = next.length === now.length && [...next].every((char, i) => cell(char) === cell(now[i]));
      [was, now, from, done] = [now, next, Number.NaN, same && change > 0 ? 0 : 1];
      lay();
    },
    update(seconds) {
      if (done >= 1) return false;
      if (Number.isNaN(from)) from = seconds;
      const gone = Math.max(0, seconds - from);
      done = Math.min(1, (shared.uSnap.value ? Math.floor(gone * 14) / 14 : gone) / change);
      if (gone >= change) done = 1;
      lay();
      return done < 1;
    },
    setColor(color) {
      ink.set(hexOf(color));
      lay();
    },
    setGlow(value) {
      glow = value;
      lay();
    },
    dispose() {
      boxes.dispose();
      knobs.dispose();
      root.removeFromParent();
    },
  };
}
