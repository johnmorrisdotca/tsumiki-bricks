import { Quaternion, Vector3 } from "three";
import { Beast, type Shape } from "../animal.ts";
import { PLATE } from "../build.ts";
import type { Color } from "../colors.ts";

const half = (a: number, b: number) => Math.sqrt(Math.max(0, 1 - a * a - b * b));
/** Layers of a rounded shell, seen from above: `at` gives the colour of each stud. */
function layers(
  b: Beast,
  a: number,
  w: number,
  high: number,
  up: number,
  at: (x: number, z: number, j: number) => Color,
  form = (x: number, z: number) => half(x, z),
) {
  for (let j = 0; j < high; j++)
    for (let z = -Math.ceil(w); z < Math.ceil(w); z++) {
      let run: [number, Color] | null = null;
      const end = (x: number) => {
        if (run && x > run[0])
          b.add((run[0] + x) / 2, (up + j + 0.5) * PLATE, z + 0.5, x - run[0], PLATE, 1, run[1], { flat: false });
        run = null;
      };
      for (let x = -Math.ceil(a); x <= Math.ceil(a); x++) {
        const d = form((x + 0.5) / a, (z + 0.5) / w) * high;
        const inner = form((x + 0.5) / a, (z + 0.5) / w) * high > j + 3.2 && Math.abs(z + 0.5) < w - 1;
        const c = d > j + 0.15 && !inner ? at(x, z, j) : null;
        if (!c) {
          end(x);
          continue;
        }
        const now = run as [number, Color] | null;
        if (now && (now[1] !== c || x - now[0] >= 4)) end(x);
        run ??= [x, c];
      }
      end(Math.ceil(a) + 1);
    }
}
function turtle(): Shape {
  const b = new Beast();
  layers(b, 6.2, 5, 9, 0, (x, z, j) =>
    (Math.abs(x) + Math.abs(z)) % 4 === 0 || j < 1 ? "brown" : j > 6 ? "lime" : "green",
  );
  for (let z = -4; z < 4; z++) b.add(0, -PLATE / 2, z + 0.5, z < -2 || z > 1 ? 7 : 10, PLATE, 1, "bone");
  b.add(7.2, 0.5, 0, 2.4, 1, 2, "mint");
  b.add(8.9, 0.84, 0, 3, 1.67, 3, "mint", { flat: false });
  b.add(10.6, 0.5, 0, 0.6, 1, 2, "bone");
  b.eyes(9.5, 1.0, 1.5, 0.42);
  b.both(4.2, 0.3, 7, 3, PLATE, 6, "mint", { flap: 1, hy: 0.3, hz: 4, flat: false });
  b.both(3.0, 0.3, 9.0, 3, PLATE, 3, "green", { flap: 1, hy: 0.3, hz: 4 });
  b.both(1.6, 0.3, 10.6, 2, PLATE, 1.6, "green", { flap: 1, hy: 0.3, hz: 4 });
  b.both(-5, 0.2, 4.6, 3, PLATE, 2.4, "mint", { flap: 1, hy: 0.2, hz: 3.4 });
  b.add(-6.8, 0.3, 0, 1.4, PLATE, 1, "mint");
  return b.model(17, [2, 0.8], { at: [], amp: 0, flap: [-0.12, 0.5, 1, 0] });
}
/** Wide and flat: the wings are hinged twice as they go out. */
function ray(top: Color, spot: Color, belly: Color): Shape {
  const b = new Beast();
  const wing = (z: number) => {
    const t = Math.abs(z) / 13;
    return [6.5 - t * 8.5, -4.5 + t * 1.2] as const;
  };
  for (let z = 0; z < 13; z++) {
    const [x1, x0] = wing(z + 0.5);
    const n = Math.max(1, x1 - x0);
    const t = z < 3 ? 3 : z < 7 ? 2 : 1;
    const side = z >= 3;
    for (const s of [1, -1] as const)
      for (let j = 0; j < t; j++) {
        const w = Math.max(1, Math.round(n - j * 1.6));
        const c = j === 0 && t > 1 ? belly : (z * 3 + j) % 5 === 1 && z > 2 ? spot : top;
        let x = Math.round(x0 + j * 0.8);
        for (let left = w; left > 0; ) {
          const l = Math.min(left, 3 + ((z + j) % 3));
          b.add(x + l / 2, (j + 0.5) * PLATE, s * (z + 0.5), l, PLATE, 1, c, {
            flat: j < t - 1,
            flap: side ? s : undefined,
            hy: 0.4,
            hz: s * 3,
          });
          x += l;
          left -= l;
        }
      }
  }
  b.both(7.6, 0.4, 2, 2.6, PLATE, 1, top);
  b.both(8.9, 0.4, 1.8, 0.6, 0.8, 0.8, spot);
  b.eyes(5.6, 0.6, 3.1, 0.4);
  for (let i = 0; i < 7; i++)
    b.add(-5 - i * 1.3, 0.4, 0, 1.4, 0.3, 0.4, i % 2 ? spot : top, { seg: 1 + Math.min(2, i >> 1) });
  return b.model(24, [-2, 0.5], { at: [-4.6, -7.2, -9.8], amp: 0.16, flap: [-0.06, 0.52, 0.8, 0.6 * 3] });
}
/** Clear dome, with strings of little round bricks that swing. */
function jelly(dome: Color, core: Color): Shape {
  const b = new Beast();
  const Z = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2); // built lying down: its top is the head
  for (const [i, d] of [7, 7.4, 7, 6, 4.4, 2.4].entries())
    b.add(i, 0, 0, d, 1, d, dome, { form: "round", q: Z, glow: 0.12, flat: true });
  b.add(1.2, 0, 0, 2.6, 2.4, 2.6, core, { form: "round", q: Z, glow: 0.5 });
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * 6.283;
    const r = k % 2 ? 2.6 : 1.5;
    for (let i = 0; i < 9 - (k % 3); i++)
      b.add(
        -1.2 - i * 1.05,
        Math.cos(a) * r * (1 - i * 0.03),
        Math.sin(a) * r,
        0.55,
        1,
        0.55,
        i % 3 === 1 ? core : dome,
        {
          form: i % 3 === 1 ? "cone" : "round",
          q: Z,
          seg: 1 + Math.min(3, Math.floor(i / 2.2)),
          glow: 0.2,
        },
      );
  }
  return b.model(16, [-2, 0], { at: [-0.7, -3, -5.4, -7.8], amp: 0.34 }, true);
}
/** Walks sideways over the ground, stops, and shows its claws. */
function crab(): Shape {
  const b = new Beast();
  layers(b, 3, 4, 3, 2, (x, z) => ((x + z) % 5 === 0 ? "dark" : "red"));
  for (const s of [1, -1]) {
    b.add(2.9, 1.7, s * 1, 0.45, 1.2, 0.45, "red", { form: "round" });
    b.add(2.9, 2.5, s * 1, 0.8, 0.6, 0.8, "white", { form: "round" });
    b.add(3.2, 2.5, s * 1, 0.35, 0.35, 0.45, "black", { form: "round" });
  }
  for (const x of [-2, -0.7, 0.6]) {
    b.both(x, 0.8, 5, 0.6, 0.5, 2.6, "red", { flap: 1, hy: 0.9, hz: 3.8 });
    b.both(x, 0.1, 6.4, 0.5, 1.7, 0.5, "dark", { flap: 1, hy: 0.9, hz: 3.8 });
  }
  b.both(3, 1, 4.4, 2, 0.7, 0.9, "red");
  b.both(4.9, 1.2, 4.4, 2, 1.1, 1.5, "orange", { flat: false });
  b.both(6.4, 1.55, 4, 1.6, 0.4, 0.6, "orange");
  b.both(6.3, 0.95, 4.7, 1.4, 0.4, 0.6, "orange");
  return b.model(10, [1, -0.8], { at: [], amp: 0, flap: [0, 0.16, 2.4, 2.5] });
}
/** Curled tail, upright, a small fin that hums. */
function seahorse(c: Color, d: Color): Shape {
  const b = new Beast();
  const y = [
    [0, 7.4, 2.2, 2],
    [0, 6.2, 1.5, 1.5],
    [0.4, 5, 2.4, 2],
    [0.7, 3.8, 3, 2.4],
    [0.7, 2.6, 3, 2.4],
    [0.4, 1.4, 2.6, 2],
    [0, 0.2, 2, 1.7],
    [-0.4, -1, 1.6, 1.4],
    [-0.6, -2.1, 1.3, 1.1],
    [-0.4, -3.1, 1.1, 1],
    [0.2, -4, 1, 0.9],
    [1.1, -4.4, 0.9, 0.8],
    [1.9, -4, 0.8, 0.7],
    [2, -3.2, 0.7, 0.6],
  ] as const;
  y.forEach(([x, h, w, t], i) => {
    b.add(x, h, 0, w, 1.12, t, i % 2 ? d : c, { flat: false });
    if (i > 1 && i < 9) b.add(x - w / 2 - 0.25, h, 0, 0.5, 0.5, 0.5, d);
  });
  b.add(1.9, 7.3, 0, 2.4, 0.7, 0.8, c);
  b.add(3.1, 7.3, 0, 0.4, 0.9, 1, d);
  b.add(-0.5, 8.4, 0, 0.5, 0.9, 0.5, d, { form: "cone" });
  b.add(0.4, 8.4, 0, 0.5, 0.9, 0.5, d, { form: "cone" });
  b.eyes(0.4, 7.6, 1, 0.4);
  b.add(-1.7, 3.2, 0, 1.4, 2, 0.3, "lemon", { clear: false });
  return b.model(13, [0.4, 2], { at: [], amp: 0 });
}
/** Eight arms, each a chain of round bricks. */
function octopus(): Shape {
  const b = new Beast();
  layers(b, 3.4, 3, 9, 1, (x, z) => ((x * 3 + z) % 7 === 0 ? "coral" : "violet"));
  b.eyes(2.2, 1.6, 2.4, 0.6, { iris: "lemon" });
  for (let k = 0; k < 8; k++) {
    const a = ((k + 0.5) / 8) * 6.283;
    for (let i = 0; i < 7; i++) {
      const r = 2.4 + i * 0.8;
      const x = Math.cos(a + i * 0.05) * r;
      const z = Math.sin(a + i * 0.05) * r;
      b.add(
        x,
        0.25 + Math.sin(i * 0.9 + k) * 0.3 + (i > 4 ? 0.35 * (i - 4) : 0),
        z,
        1.2 - i * 0.06,
        0.7,
        1.2 - i * 0.06,
        i % 2 ? "lilac" : "violet",
        {
          form: "round",
          flat: i > 4,
          flap: z > 0 ? 1 : -1,
          hy: 0.4,
          hz: z > 0 ? 1.6 : -1.6,
        },
      );
    }
  }
  return b.model(18, [0, 0], { at: [], amp: 0, flap: [0, 0.14, 0.8, 1.5 * 4] });
}

export const CREATURES = {
  "sea-turtle": turtle,
  manta: () => ray("slate", "white", "white"),
  "eagle-ray": () => ray("navy", "aqua", "white"),
  jellyfish: () => jelly("lilac", "pink"),
  "moon-jelly": () => jelly("aqua", "white"),
  crab: crab,
  seahorse: () => seahorse("gold", "orange"),
  "seahorse-pink": () => seahorse("pink", "magenta"),
  octopus: octopus,
};
