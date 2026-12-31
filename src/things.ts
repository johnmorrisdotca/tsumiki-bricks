import { dhow, rowingBoat, sailboat, tugboat, waterTaxi } from "./boats.ts";
import { Bricks } from "./build.ts";
import type { ThingId } from "./catalog.ts";
import type { Color } from "./colors.ts";
import { Garden } from "./garden.ts";
import { house, lamp, mix, peg, tree } from "./town.ts";

/** A round of grass or sand to stand on; its top is at height 0. */
const lawn = (b: Bricks, r: number, colors: Color[]) =>
  b.ground(
    -r,
    r,
    -r,
    r,
    () => 0,
    (x, z) => (Math.hypot(x + 0.5, z + 0.5) < r ? mix(x, z, colors) : null),
  );
const GRASS: Color[] = ["green", "green", "green", "lime"];

const MAKE: Record<ThingId, (b: Bricks) => void> = {
  "town-house"(b) {
    lawn(b, 11, GRASS);
    house(b, -4, 0, -5, { w: 9, d: 8, floors: 2, wall: "gold", roof: "red", door: "green" });
    lamp(b, -7.5, 0, 5.5);
    peg(b, 5, 0, 6, "blue", "red");
  },
  "stepped-house"(b) {
    lawn(b, 10, ["grey", "stone", "grey"]);
    house(b, -4, 0, -5, { w: 8, d: 8, floors: 3, wall: "coral", roof: "slate", top: "steps", door: "navy" });
    peg(b, 4, 0, 5, "teal", "lemon");
  },
  "timber-house"(b) {
    lawn(b, 12, GRASS);
    house(b, -6, 0, -5, {
      w: 12,
      d: 8,
      floors: 2,
      wall: "bone",
      roof: "dark",
      beams: "brown",
      door: "brown",
      top: "eaves",
    });
    peg(b, 7, 0, 6, "orange", "green");
  },
  shop(b) {
    lawn(b, 10, ["sand", "bone"]);
    house(b, -5, 0, -5, { w: 10, d: 8, floors: 2, wall: "mint", roof: "teal", top: "flat", door: "magenta" });
    lamp(b, 7, 0, 4);
    peg(b, -5, 0, 6, "magenta", "white");
  },
  tree(b) {
    lawn(b, 6, GRASS);
    tree(b, 0, 0, 0, { high: 5, r: 4 });
  },
  fir(b) {
    lawn(b, 6, ["white", "white", "bone"]);
    tree(b, 0, 0, 0, { kind: "fir", high: 6, r: 4, snow: true });
  },
  palm(b) {
    lawn(b, 6, ["sand", "bone"]);
    tree(b, 0, 0, 0, { kind: "palm", high: 11 });
  },
  blossom(b) {
    lawn(b, 7, ["green", "lime", "pink"]);
    tree(b, 0, 0, 0, { high: 5, r: 4, c: "pink", d: "white" });
  },
  sailboat: (b) => void sailboat(b),
  tugboat: (b) => void tugboat(b),
  dhow: (b) => void dhow(b),
  "water-taxi": (b) => void waterTaxi(b),
  "rowing-boat": (b) => void rowingBoat(b),
  reef(b) {
    lawn(b, 13, ["sand", "bone", "sand"]);
    const g = new Garden(b);
    g.rock(-5, -5, 5, 18, 4);
    g.stag(4, -6, "magenta", "pink");
    g.table(-3, 4, "teal", 3, 5, "aqua");
    g.brain(6, 1, "lime", "green");
    g.tubes(-9, 2, "violet");
    g.fan(9, -2, "coral", 4);
    g.anemone(2, 7, "pink", "lemon");
    g.star(-6, 8, "orange");
  },
  kelp(b) {
    lawn(b, 9, ["sand", "tan", "stone"]);
    const g = new Garden(b);
    for (const [x, z, high] of [
      [-5, -3, 20],
      [0, -5, 25],
      [4, -1, 18],
      [-1, 3, 14],
    ])
      g.kelp(x, z, high);
    for (const [x, z] of [
      [-6, 3],
      [3, 5],
      [6, 2],
      [-3, 6],
    ])
      g.grass(x, z);
    g.rock(5, -6, 3, 8, 2);
  },
};

/**
 * Something ready to put into a scene: a house with its garden, a tree, a boat or a piece of reef.
 *
 * @param id - Which thing; `THINGS` lists them.
 * @param o - `seed`: the same number gives the same bricks.
 * @returns The finished set. Put its `root` into your scene.
 * @example
 * ```ts
 * import { thing } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const house = thing("town-house", { seed: 2 }).build(4); // puts itself together in four seconds
 * house.update(1);
 * console.log(house.root.children.length);
 * ```
 */
export function thing(id: ThingId, o: { seed?: number } = {}): Bricks {
  const b = new Bricks(o);
  MAKE[id](b);
  b.done();
  return b;
}
