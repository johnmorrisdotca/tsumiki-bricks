import { Quaternion, Vector3 } from "three";
import { Beast, type Shape } from "../animal.ts";

/** Long, low and scaly. The legs hang down and paddle a little. */
function gator(): Shape {
  const b = new Beast();
  const J = [13, 9, 5];
  b.body(
    34,
    [-6, 8],
    (x, r) => {
      const y = r / 3;
      if (x < 14) {
        const t = x / 14;
        const h = 0.4 + t * 1.5;
        if (r >= -h * 2 && r < h * 2)
          return [r < -h ? "lime" : (x + r) % 4 === 0 ? "green" : "forest", Math.max(1, Math.round(t * 4))];
        if (r >= h * 2 && r < h * 2 + 2 && x % 2 === 0) return ["green", 0.5];
        return null;
      }
      if (x < 23) {
        if (r < -5 || r > 4) return r === 5 && x % 2 ? ["green", 3] : null;
        const e = Math.abs(y + 0.1) > 1.2 ? 4 : 6;
        return [r < -3 ? "bone" : (x * 3 + r * 5) % 7 < 2 ? "green" : "forest", e];
      }
      if (x < 27) return r >= -3 && r <= 4 ? [r < -1 ? "bone" : "forest", r > 2 ? 3 : 4] : null;
      return r >= -3 && r <= (x > 31 ? 1 : 0)
        ? [r === -1 ? (x % 2 ? "white" : "forest") : r < -1 ? "bone" : "forest", r === -1 ? 3 : 3]
        : null;
    },
    (x) => J.filter((j) => x < j).length,
    9,
  );
  for (const j of J) b.add(j, 0, 0, 0.8, 1.6, 0.8, "stone", { form: "round", seg: J.filter((q) => j < q).length });
  b.both(26, 1.9, 1.1, 1, 0.8, 1, "forest");
  b.eyes(26.2, 1.95, 1.5, 0.4, { iris: "gold" });
  for (const x of [15, 22]) {
    b.both(x, -0.9, 4, 1.4, 0.8, 2.4, "forest", { flap: 1, hy: -0.7, hz: 2.8 });
    b.both(x + 0.4, -1.2, 5.6, 2.4, 0.34, 1.4, "green", { flap: 1, hy: -0.7, hz: 2.8 });
  }
  return b.model(34, [17, 0], { at: J, amp: 0.2, flap: [0.55, 0.16, 0.6, 0] });
}
/** Round and slow, with one broad paddle at the back. */
function manatee(): Shape {
  const b = new Beast();
  const J = [10, 6];
  b.body(
    26,
    [-9, 10],
    (x, r) => {
      const y = (r + 0.5) / 3;
      if (x < 6) {
        const t = 1 - x / 6;
        return Math.abs(r) < 1 + (t < 0.7 ? 1 : 0) ? ["grey", Math.round(2 + Math.sin(t * 2.6) * 5)] : null;
      }
      const u = (x - 6) / 20;
      const h = 2.75 * Math.sin(Math.min(1, u * 1.02 + 0.12) * Math.PI * 0.94) ** 0.7;
      if (Math.abs(y) > h) return null;
      const e = Math.sqrt(1 - (y / (h + 0.1)) ** 2);
      return [
        (x * 5 + r * 3) % 11 === 0 ? "metal" : u > 0.9 && y < 0 ? "bone" : "grey",
        Math.max(1, Math.round((6 * e * h) / 2.75)),
      ];
    },
    (x) => J.filter((j) => x < j).length,
    9,
  );
  for (const j of J) b.add(j, 0, 0, 0.8, 1.4, 0.8, "stone", { form: "round", seg: J.filter((q) => j < q).length });
  b.eyes(23.2, 0.7, 1.9, 0.36, { iris: "slate" });
  b.both(18.5, -1.7, 3.6, 2, 0.5, 4, "grey", { flap: 1, hy: -1.4, hz: 2.2 });
  b.add(25.8, -0.5, 0, 0.8, 1.3, 2.4, "bone", { flat: true });
  return b.model(26, [14, 0], { at: J, amp: 0.2, up: true, flap: [0.5, 0.25, 0.6, 0] });
}
/** Big and square at the head, small at the tail. */
function whale(): Shape {
  const b = new Beast();
  const J = [13, 9, 5];
  b.body(
    40,
    [-14, 14],
    (x, r) => {
      const y = (r + 0.5) / 3;
      if (x < 5) return Math.abs(r) < 1 ? ["blue", Math.round(12 - x * 1.7)] : null;
      const u = (x - 5) / 35;
      const h = Math.min(4.3, 0.7 + 4.4 * (u * 1.25) ** 0.85) * (u > 0.93 ? 0.86 : 1);
      const Y = y - (u - 0.5) * 0.6;
      if (Math.abs(Y) > h) return null;
      const e = Math.sqrt(1 - (Y / (h + 0.3)) ** 2);
      return [
        Y < -h * 0.35
          ? r % 2
            ? "white"
            : "metal"
          : u > 0.55 && Math.abs(Y + h * 0.35) < 0.4
            ? "white"
            : (x * 7 + r * 5) % 17 === 0
              ? "sky"
              : "blue",
        Math.max(1, Math.round((8 * e * h) / 4.3)),
      ];
    },
    (x) => J.filter((j) => x < j).length,
    12,
  );
  b.eyes(33, -0.2, 4, 0.55, { iris: "slate" });
  b.both(28, -2.4, 6, 3, 0.67, 6, "blue", { flap: 1, hy: -2, hz: 3.2 });
  b.add(17, 3.3, 0, 2, 1.4, 0.8, "blue");
  return b.model(40, [22, 0], { at: J, amp: 0.15, up: true, flap: [0.3, 0.2, 0.5, 0] });
}

/** A dragon in pieces: its head, and one piece of its body. `dragon` in ../animals.ts puts them together. */
function dragonHead(): Shape {
  const b = new Beast();
  b.add(0, 0, 0, 4, 2, 4, "red", { flat: false, glow: 0.4 });
  b.add(3, -0.2, 0, 4, 1.2, 3, "red", { flat: false, glow: 0.4 });
  b.add(2.8, -1.4, 0, 4, 0.6, 2.6, "gold", { glow: 0.35 });
  for (let i = 0; i < 4; i++) b.both(1.6 + i, -0.95, 1.2, 0.4, 0.5, 0.3, "white", { form: "cone" });
  b.both(4.6, 0.7, 0.8, 0.8, 0.5, 0.8, "gold", { form: "round" });
  b.eyes(1.2, 0.8, 2, 0.7, { iris: "lemon", glow: 0.8 });
  for (const [i, h] of [
    [0, 1.6],
    [1, 2.4],
    [2, 3],
  ] as const)
    b.both(-1 - i * 0.8, 1 + h * 0.5, 1.2 + i * 0.2, 0.7, h * 0.7, 0.6, "gold", {
      glow: 0.5,
      q: new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 0.7),
    });
  for (let i = 0; i < 6; i++)
    b.both(4.6 - i * 0.7, 0.2 + Math.sin(i) * 0.3, 1.9 + i * 0.35, 0.85, 0.26, 0.26, "gold", { glow: 0.5 });
  for (let i = -2; i < 3; i++) b.add(-2.4, i * 0.5, i * 0.8, 1.6, 0.5, 0.7, i % 2 ? "orange" : "gold");
  b.add(3.4, -0.9, 0, 3, 0.3, 1, "coral");
  return b.model(9, [0, 0], { at: [], amp: 0 });
}
function dragonPiece(): Shape {
  const b = new Beast();
  b.add(0, 0, 0, 1.5, 1.9, 2.4, "red", { glow: 0.4 });
  b.add(0, 0, 0, 1.3, 1.3, 3, "red", { glow: 0.4 });
  b.add(0, -1.05, 0, 1.4, 0.34, 1.8, "gold", { glow: 0.35 });
  b.add(-0.1, 1.3, 0, 0.9, 0.8, 0.4, "gold", { glow: 0.5 });
  b.add(-0.35, 1.8, 0, 0.5, 0.6, 0.35, "orange", { glow: 0.6 });
  b.both(0, 0.2, 1.55, 0.7, 0.7, 0.12, "gold");
  b.both(0, 0.2, 1.63, 0.35, 0.35, 0.1, "lemon", { glow: 1.6 });
  b.add(0.9, 0, 0, 0.8, 1, 1, "slate", { form: "ball" });
  return b.model(3, [0, 0], { at: [], amp: 0 });
}

export const BEASTS = { alligator: gator, manatee: manatee, whale: whale };
export const DRAGON = { head: dragonHead, piece: dragonPiece };
