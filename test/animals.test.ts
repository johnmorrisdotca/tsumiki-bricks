import { Mesh, Vector3 } from "three";
import { expect, test } from "vitest";
import { ANIMAL_IDS, type AnimalId } from "../src/index.ts";
import { animal, animalShape, live } from "../src/three.ts";

const singles = ANIMAL_IDS.filter((id): id is Exclude<AnimalId, "dragon"> => id !== "dragon");

test.each(singles)("%s is sound: whole triangles, few joints, one length", (id) => {
  const { geometry, long, joints } = animalShape(id);
  const p = geometry.getAttribute("position");
  for (const name of ["position", "normal", "color", "aSeg", "aBL", "aBS", "aBX"]) {
    expect(geometry.getAttribute(name).count, name).toBe(p.count);
    expect([...geometry.getAttribute(name).array].every(Number.isFinite), name).toBe(true);
  }
  const index = geometry.index?.array ?? [];
  expect(index.length % 3).toBe(0);
  expect(index.length / 3).toBeLessThan(14_000);
  expect([...index].every((i) => i < p.count)).toBe(true);
  expect(joints.at.length).toBeLessThanOrEqual(5);
  // from the head to the tail
  expect([...joints.at].sort((a, b) => b - a)).toEqual(joints.at);
  const seg = geometry.getAttribute("aSeg");
  expect(Math.max(...Array.from({ length: seg.count }, (_, i) => seg.getX(i)))).toBeLessThanOrEqual(
    Math.max(joints.at.length, 0),
  );
  geometry.computeBoundingBox();
  const size = geometry.boundingBox?.getSize(new Vector3()) ?? new Vector3();
  expect(Math.max(size.x, size.y, size.z)).toBeGreaterThan(long * 0.7);
  expect(size.x).toBeLessThan(long * 1.5);
});

test("a fish is the same on both sides", () => {
  const p = animalShape("clownfish").geometry.getAttribute("position");
  let sum = 0;
  for (let i = 0; i < p.count; i++) sum += p.getZ(i);
  expect(Math.abs(sum / p.count)).toBeLessThan(0.01);
});

test.each(["clownfish", "jellyfish", "dragon"] as const)("%s swims, and gives back what it holds", (id) => {
  const shared = live();
  const one = animal(id, { shared });
  expect(one.shared).toBe(shared);
  one.update(1.5);
  one.update(2, { beat: 2, effort: 1, bend: 0.5, spread: 1 });
  shared.uSnap.value = 0;
  one.update(2.01);
  const held = new Set<object>();
  let gone = 0;
  one.root.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    for (const thing of [part.geometry, part.material]) {
      if (held.has(thing)) continue;
      held.add(thing);
      thing.addEventListener("dispose", () => gone++);
    }
  });
  one.dispose();
  expect(gone).toBe(held.size);
});

test("a dragon's body follows its head without gaps", () => {
  const { root, update } = animal("dragon");
  for (const seconds of [0, 1.3, 7.7]) {
    update(seconds);
    const places = root.children.slice(1).map(({ position }) => position);
    for (let i = 1; i < places.length; i++) expect(places[i].distanceTo(places[i - 1])).toBeLessThan(3.4);
  }
});
