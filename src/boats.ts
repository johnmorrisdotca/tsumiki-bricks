import { Quaternion, Vector3 } from "three";
import type { Bricks } from "./build.ts";
import type { Color } from "./colors.ts";
import { hull, PANE, peg } from "./town.ts";

// Every boat stands on the water at its own height 0, with the bow towards +x. Give it a part of its own, so that it can rock.
const X = new Vector3(1, 0, 0);
const Z = new Vector3(0, 0, 1);

/**
 * A sailing boat with a mainsail, a jib and one person.
 * It floats at height 0 of the set, with the bow towards +x.
 *
 * @param b - The set to build in.
 * @param c - The main colour; red if left out.
 * @returns The same set, for further calls.
 * @example
 * ```ts
 * import { Bricks, sailboat } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const harbour = new Bricks();
 * const boat = sailboat(harbour.part(0, 0, 0), "red"); // a part of its own can rock
 * harbour.done();
 * console.log(boat.root.children.length);
 * ```
 */
export function sailboat(b: Bricks, c: Color = "red"): Bricks {
  hull(b, 16, 6, c, { stripe: "white", deep: 7 });
  b.free(1, 9, 0, 0.5, 15, 0.5, "brown", { form: "round" });
  for (let j = 0; j < 11; j++) {
    const w = 6.6 - j * 0.6;
    b.free(0.6 - w / 2, 4 + j, 0, w, 1, 0.3, j % 4 === 3 ? c : "white");
    if (j < 9) b.free(1.6 + (4.6 - j * 0.5) / 2, 3.6 + j, 0, 4.6 - j * 0.5, 1, 0.24, j % 4 === 1 ? c : "white");
  }
  peg(b, -5, 4, 0, "navy", "white");
  return b;
}

/**
 * A tugboat with a wheelhouse, a funnel and old tyres along its sides.
 * It floats at height 0 of the set, with the bow towards +x.
 *
 * @param b - The set to build in.
 * @param c - The main colour; blue if left out.
 * @returns The same set, for further calls.
 * @example
 * ```ts
 * import { Bricks, tugboat } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const harbour = new Bricks();
 * const boat = tugboat(harbour.part(0, 0, 0), "blue"); // a part of its own can rock
 * harbour.done();
 * console.log(boat.root.children.length);
 * ```
 */
export function tugboat(b: Bricks, c: Color = "blue"): Bricks {
  hull(b, 13, 6, c, { rim: "yellow", stripe: "yellow", high: 5 });
  b.put(-3, 4, -2, 5, 8, 4, "white").put(-3, 12, -2, 5, 1, 4, "red");
  for (const x of [-2.2, -0.4, 1.2]) b.free(x, 3, 2.02, 1.1, 1.1, 0.2, PANE, { glow: -14 });
  b.put(-2, 13, -1, 2, 6, 2, "black", { form: "round" }).put(-2, 17, -1, 2, 1, 2, "red", { form: "round" });
  const lying = new Quaternion().setFromAxisAngle(X, Math.PI / 2);
  for (const x of [-4, 0, 3.6]) b.free(x, 0.7, 3.1, 1.5, 1.5, 0.5, "black", { form: "round", q: lying });
  peg(b, 3.6, 4, 0, "orange", "yellow");
  return b;
}

/**
 * A trading boat of the Gulf, with one slanting sail.
 * It floats at height 0 of the set, with the bow towards +x.
 *
 * @param b - The set to build in.
 * @param c - The main colour; red if left out.
 * @returns The same set, for further calls.
 * @example
 * ```ts
 * import { Bricks, dhow } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const harbour = new Bricks();
 * const boat = dhow(harbour.part(0, 0, 0), "red"); // a part of its own can rock
 * harbour.done();
 * console.log(boat.root.children.length);
 * ```
 */
export function dhow(b: Bricks, c: Color = "red"): Bricks {
  hull(b, 19, 6, "brown", { rim: "bark", stripe: "lemon", deep: 7, high: 6, sharp: 0.75 });
  b.put(-9, 6, -2, 5, 3, 4, "brown").put(-9, 9, -2, 5, 1, 4, "gold");
  for (let i = 0; i < 4; i++) b.free(9.6 + i * 0.7, 2 + i * 0.55, 0, 1.2, 0.7, 0.7, "bark");
  b.free(0.6, 8, 0, 0.6, 13, 0.6, "bark", { form: "round", q: new Quaternion().setFromAxisAngle(Z, 0.16) });
  // the yard slopes down to the bow, and the sail hangs below it
  b.free(-1.4, 11, 0.4, 0.4, 18, 0.4, "bark", { form: "round", q: new Quaternion().setFromAxisAngle(Z, 0.82) });
  for (let y = 16; y > 4; y--) {
    const [fore, aft] = [-1.6 - (y - 11) * 1.07, -8 + (17 - y) * 0.2];
    b.free((fore + aft) / 2, y, 0.45, fore - aft, 1, 0.28, y % 4 === 2 ? c : "white");
  }
  peg(b, -5, 10, 0, "white", "red");
  peg(b, 4, 6, 0.4, "teal", "white");
  return b;
}

/**
 * An open boat with a roof on four posts and two people.
 * It floats at height 0 of the set, with the bow towards +x.
 *
 * @param b - The set to build in.
 * @param c - The main colour; teal if left out.
 * @returns The same set, for further calls.
 * @example
 * ```ts
 * import { Bricks, waterTaxi } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const harbour = new Bricks();
 * const boat = waterTaxi(harbour.part(0, 0, 0), "teal"); // a part of its own can rock
 * harbour.done();
 * console.log(boat.root.children.length);
 * ```
 */
export function waterTaxi(b: Bricks, c: Color = "teal"): Bricks {
  hull(b, 11, 4, "tan", { rim: c, stripe: "white", deep: 3, high: 3 });
  for (const [x, z] of [
    [-3, -1.4],
    [-3, 1.4],
    [2, -1.4],
    [2, 1.4],
  ])
    b.free(x, 2.7, z, 0.24, 3.6, 0.24, "white", { form: "round" });
  b.free(-0.5, 4.6, 0, 6.4, 0.3, 3.6, "red", { flat: false });
  peg(b, -1, 1, 0, "white");
  peg(b, 1.2, 1, 0, "violet");
  return b;
}

/**
 * A small open boat with one person.
 * It floats at height 0 of the set, with the bow towards +x.
 *
 * @param b - The set to build in.
 * @param c - The main colour; green if left out.
 * @returns The same set, for further calls.
 * @example
 * ```ts
 * import { Bricks, rowingBoat } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const harbour = new Bricks();
 * const boat = rowingBoat(harbour.part(0, 0, 0), "green"); // a part of its own can rock
 * harbour.done();
 * console.log(boat.root.children.length);
 * ```
 */
export function rowingBoat(b: Bricks, c: Color = "green"): Bricks {
  hull(b, 8, 4, c, { deep: 3, high: 3, rim: "lemon" });
  peg(b, -1, 1, 0, "red", "bone");
  return b;
}
