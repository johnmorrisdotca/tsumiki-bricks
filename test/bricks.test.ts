import {
  InstancedMesh,
  type MeshStandardMaterial,
  ShaderLib,
  type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from "three";
import { expect, test } from "vitest";
import { THING_IDS, THINGS } from "../src/index.ts";
import {
  Bricks,
  bubbles,
  form,
  Garden,
  house,
  jointPlastic,
  live,
  mix,
  peg,
  sea,
  setPlastic,
  skirt,
  thing,
  tree,
  WAVE,
} from "../src/three.ts";

const meshes = (b: Bricks) => {
  const all: InstancedMesh[] = [];
  b.root.traverse((one) => {
    if (one instanceof InstancedMesh) all.push(one);
  });
  return all;
};
/** parts by kind: 0 plain, 1 with knobs, 2 round, 3 knob, 4 ball */
const count = (b: Bricks, kind: number) =>
  meshes(b).reduce(
    (sum, mesh) =>
      sum +
      Array.from({ length: mesh.count }, (_, i) => mesh.geometry.getAttribute("aB").getZ(i)).filter(
        (one) => one === kind,
      ).length,
    0,
  );
const triangles = (b: Bricks) =>
  meshes(b).reduce((sum, mesh) => sum + ((mesh.geometry.index?.count ?? 0) / 3) * mesh.count, 0);
const print = (b: Bricks) =>
  meshes(b)
    .map((mesh) => [...mesh.instanceMatrix.array].join())
    .join("|");

test("a brick has a knob for each stud, and none under another brick", () => {
  const one = new Bricks().put(0, 0, 0, 4, 3, 2, "red");
  one.done();
  expect(count(one, 3)).toBe(8);
  const two = new Bricks().put(0, 0, 0, 4, 3, 2, "red").put(0, 3, 0, 2, 3, 2, "blue");
  two.done();
  expect(count(two, 3)).toBe(4 + 4);
  expect(two.taken(1, 3, 1)).toBe(true);
  expect(two.taken(3, 3, 1)).toBe(false);
  const flat = new Bricks().put(0, 0, 0, 4, 1, 2, "red", { flat: true });
  flat.done();
  expect(count(flat, 3)).toBe(0);
  const plain = new Bricks().plain().put(0, 0, 0, 4, 1, 2, "red");
  plain.done();
  expect(count(plain, 3)).toBe(0);
});

test("a wall leaves its holes open and fills every other place, both ways", () => {
  for (const along of ["x", "z"] as const) {
    const b = new Bricks().wall(0, 0, 0, 9, 3, (i, r) => (r === 1 && i === 4 ? null : "white"), { along });
    for (let i = 0; i < 9; i++)
      for (let r = 0; r < 3; r++)
        expect(along === "x" ? b.taken(i, r * 3, 0) : b.taken(0, r * 3, i)).toBe(!(r === 1 && i === 4));
  }
});

test("ground covers every place once, and a solid shape is hollow", () => {
  const area = (b: Bricks) => b.recs.reduce((sum, { w, d }) => sum + w * d, 0);
  expect(
    area(
      new Bricks().ground(
        -5,
        5,
        -4,
        4,
        () => 0,
        () => "green",
      ),
    ),
  ).toBe(80);
  const hill = new Bricks().ground(
    -6,
    6,
    -6,
    6,
    (x, z) => 12 - Math.abs(x) - Math.abs(z),
    (x) => (x > 4 ? null : "green"),
  );
  expect(area(hill)).toBeGreaterThanOrEqual(12 * 11);
  const cube = new Bricks().solid({ x: [0, 8], y: [0, 24], z: [0, 8] }, () => "red");
  expect(area(cube)).toBeLessThan(8 * 8 * 8);
  expect(cube.taken(4, 12, 4)).toBe(true);
});

test("the same seed gives the same bricks", () => {
  expect(print(thing("town-house", { seed: 4 }))).toBe(print(thing("town-house", { seed: 4 })));
  expect(print(thing("town-house", { seed: 4 }))).not.toBe(print(thing("town-house", { seed: 5 })));
});

test("time, building and night reach every part, and all is given back", () => {
  const b = new Bricks();
  const boat = b.part(2, 1, 0);
  boat.put(0, 0, 0, 2, 3, 2, "red").free(0, 3, 0, 1, 1, 1, "white", { form: "ball", clear: true });
  b.put(0, 0, 0, 2, 3, 2, "blue").done({ rise: [0, 9], order: (r) => r.x / 9, from: 0.2, to: 0.8 });
  b.build(3).night(1).update(7);
  expect([boat.shared.uTime.value, boat.shared.uBuild.value, boat.shared.uNight.value]).toEqual([7, 3, 1]);
  const held = meshes(b);
  let gone = 0;
  for (const mesh of held) {
    mesh.geometry.addEventListener("dispose", () => gone++);
    (mesh.material as MeshStandardMaterial).addEventListener("dispose", () => gone++);
    mesh.customDepthMaterial?.addEventListener("dispose", () => gone++);
  }
  b.dispose();
  expect(gone).toBe(held.length * 3);
});

test("bricks far from the eye are simpler", () => {
  const row = (eye?: [number, number, number]) => {
    const b = new Bricks();
    const part = b.part(0, 0, -20);
    for (const one of [b, part])
      for (let x = 0; x < 200; x += 4) one.put(x, 0, 0, 4, 3, 2, "red").put(x, 0, 4, 2, 3, 2, "red", { form: "round" });
    b.done({ eye });
    return triangles(b);
  };
  expect(row([0, 5, 10])).toBeLessThan(row() / 2);
});

test.each(THING_IDS)("%s stands on its place and is not too heavy", (id) => {
  const b = thing(id);
  expect(triangles(b)).toBeGreaterThan(500);
  expect(triangles(b)).toBeLessThan(260_000);
  for (const mesh of meshes(b)) expect([...mesh.instanceMatrix.array].every(Number.isFinite)).toBe(true);
  expect(b.recs).toHaveLength(0);
  expect(THINGS.some((one) => one.id === id)).toBe(true);
});

test("the helpers take their options", () => {
  const b = new Bricks({ seed: 2 });
  house(b, 1, 0, 0, { w: 6, d: 5, floors: 1, wall: "bone", window: 1, high: 5 });
  house(b, 20, 0, 0, { w: 7, d: 6, floors: 1, wall: "red", top: "eaves" });
  skirt(b, 0, 40, 0, 6, 6, "teal", 2, "gold");
  peg(b, 0, 0, 9, "red", null, { size: 2, face: 1, skin: "bone" });
  tree(b, 9, 0, 9);
  sea(b, 0, 8, 0, 8, 0, () => "aqua");
  bubbles(b, [[0, 0]], 5, 10);
  const g = new Garden(b, () => 2);
  g.rock(30, 0, 5, 18, 4, { hole: 2, colors: ["grey"] });
  g.grass(0, 20);
  expect(b.recs.filter(({ sway }) => sway === WAVE)).toHaveLength(5);
  expect(
    b.recs.every(({ x, y, z, w, h, d }) => [x, y, z, w, h, d].every(Number.isFinite) && w > 0 && h > 0 && d > 0),
  ).toBe(true);
  expect(["red", "blue"]).toContain(mix(3, 4, ["red", "blue"]));
});

test("a rounded block is closed: every edge belongs to two triangles", () => {
  for (const name of ["box", "slope", "round", "cone", "boxfar", "ball"] as const) {
    const shape = form(name);
    const p = shape.getAttribute("position");
    const n = shape.getAttribute("aIn");
    const at = (i: number) =>
      [p.getX(i) - n.getX(i) * 0.05, p.getY(i) - n.getY(i) * 0.05, p.getZ(i) - n.getZ(i) * 0.05]
        .map((x) => Math.round(x * 1e4))
        .join();
    const edges = new Map<string, number>();
    const index = shape.index?.array ?? [];
    for (let i = 0; i < index.length; i += 3) {
      const three = [0, 1, 2].map((k) => at(index[i + k]));
      if (new Set(three).size < 3) continue;
      for (let k = 0; k < 3; k++) {
        const [a, b] = [three[k], three[(k + 1) % 3]];
        edges.set(`${a}>${b}`, (edges.get(`${a}>${b}`) ?? 0) + 1);
      }
    }
    for (const edge of edges.keys())
      expect(edges.has(edge.split(">").reverse().join(">")), `${name} ${edge}`).toBe(true);
  }
});

test("the plastic finds every place in three.js' shaders that it adds to", () => {
  const swim = { value: { x: 0 } } as never;
  for (const { material, depth } of [
    setPlastic(live(), false),
    setPlastic(live(), true),
    jointPlastic(live(), { at: [1] }, 10, swim),
    jointPlastic(live(), { at: [], up: true, flap: [0, 1, 1, 0] }, 10, swim, true),
  ]) {
    const lit = { ...ShaderLib.standard, uniforms: {} } as unknown as WebGLProgramParametersWithUniforms;
    material.onBeforeCompile(lit, {} as WebGLRenderer);
    for (const word of ["vWP = ", "vStud = ", "transformed"]) expect(lit.vertexShader).toContain(word);
    for (const word of ["tScr = ", "tN(q+19.)", "lamp*F"]) expect(lit.fragmentShader).toContain(word);
    const dark = { ...ShaderLib.depth, uniforms: {} } as unknown as WebGLProgramParametersWithUniforms;
    depth.onBeforeCompile(dark, {} as WebGLRenderer);
    expect(dark.vertexShader.length).toBeGreaterThan(ShaderLib.depth.vertexShader.length + 400);
    expect(Object.keys(dark.uniforms)).toContain("uTime");
    expect(material.customProgramCacheKey()).not.toBe(depth.customProgramCacheKey());
  }
});
