import { type InstancedMesh, Matrix4, SRGBColorSpace, Texture, VideoTexture } from "three";
import { expect, test } from "vitest";
import { brickPicture, type Digits, digits } from "../src/three.ts";

const bricks = ({ root }: Digits) => (root.children as InstancedMesh[])[0];
const places = (d: Digits) =>
  Array.from({ length: bricks(d).count }, (_, i) =>
    [...bricks(d).instanceMatrix.array.slice(i * 16, i * 16 + 16)].map((x) => x.toFixed(3)).join(),
  );

test("a digit that does not change does not move", () => {
  const [a, b] = [digits("10:41"), digits("10:42")];
  expect(a.wide).toBe(4 * 8 + 4);
  expect(b.wide).toBe(a.wide);
  const same = new Set(places(b));
  expect(places(a).filter((place) => same.has(place)).length).toBeGreaterThan(bricks(a).count * 0.75);
});

test("a change takes its time, and ends at rest in the new digits", () => {
  const d = digits("10:45", { change: 2 });
  expect(d.update(0)).toBe(false);
  d.set("10:45");
  expect(d.update(1)).toBe(false);
  d.set("10:46");
  expect(d.update(10)).toBe(true);
  expect(d.update(11)).toBe(true);
  expect(d.update(12)).toBe(false);
  expect(new Set(places(d))).toEqual(new Set(places(digits("10:46"))));
  d.shared.uSnap.value = 0;
  d.set("9:46");
  expect(d.wide).toBe(28);
  expect(d.update(13)).toBe(false);
});

test("colour, plate and glow can be chosen, and all is given back", () => {
  const d = digits("7", { color: "gold", plate: "#000000", glow: 0.4, change: 0 });
  d.setColor("red");
  d.setGlow(0.9);
  d.set("8");
  expect(d.update(0)).toBe(false);
  const glow = bricks(d).geometry.getAttribute("aB");
  expect(
    Array.from({ length: bricks(d).count }, (_, i) => glow.getY(i).toFixed(2))
      .sort()
      .at(-1),
  ).toBe("0.90");
  const place = new Matrix4();
  bricks(d).getMatrixAt(0, place);
  expect(place.determinant()).toBeGreaterThan(0);
  let gone = 0;
  for (const mesh of d.root.children as InstancedMesh[]) mesh.geometry.addEventListener("dispose", () => gone++);
  d.dispose();
  expect(gone).toBe(2);
});

test("a wall of bricks takes any picture, builds itself and rests", () => {
  const photo = new Texture();
  photo.colorSpace = SRGBColorSpace;
  const wall = brickPicture({ texture: photo, build: 3 });
  const { uniforms } = wall.root.material;
  expect([wall.across, wall.down, uniforms.uLinear.value]).toEqual([96, 54, 1]);
  expect([wall.update(5), wall.update(7), wall.update(8)]).toEqual([true, true, false]);
  wall.rebuild();
  expect(wall.update(20)).toBe(true);
  wall.setTexture(new Texture());
  expect(uniforms.uLinear.value).toBe(0);
  wall.setTexture(new Texture(), true);
  expect(uniforms.uLinear.value).toBe(1);
  // a video arrives as it is shown, whatever its colour space says
  const video = new VideoTexture({ readyState: 0, videoWidth: 0 } as unknown as HTMLVideoElement);
  video.colorSpace = SRGBColorSpace;
  wall.setTexture(video);
  expect(uniforms.uLinear.value).toBe(0);
  let gone = 0;
  photo.addEventListener("dispose", () => gone++);
  wall.dispose();
  expect(gone).toBe(0);
  expect(
    brickPicture({ texture: photo, across: 40, down: 40, linear: false }).root.material.uniforms.uN.value.toArray(),
  ).toEqual([40, 40]);
});
