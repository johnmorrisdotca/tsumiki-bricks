// What stands in the window for each choice, and how it moves.
import {
  Box3,
  CanvasTexture,
  Color,
  HemisphereLight,
  type Object3D,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  type Texture,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { isAnimalId, isThingId, THINGS } from "../src/index.ts";
import { type AnimalModel, animal, Bricks, brickPicture, digits, sea, thing } from "../src/three.ts";
import type { Show } from "./choice.ts";

export interface Shown {
  root: Object3D;
  /** False for what is looked at from the front, such as the clock. */
  round: boolean;
  /** The part whose size is told, if that is not all of it: a boat without its sea. */
  within?: Box3;
  /** Puts it in the pose of that second; true if it wants another frame even when the page holds still. */
  update(seconds: number, renderer: WebGLRenderer): boolean;
  build(seconds: number): void;
  night(on: boolean): void;
  dispose(): void;
}
const BUILD = 4;

function swimmer(one: AnimalModel): Shown {
  return {
    root: one.root,
    round: true,
    update: (seconds) => {
      one.update(seconds);
      return false;
    },
    build: () => undefined,
    night: (on) => {
      one.shared.uNight.value = Number(on);
    },
    dispose: () => one.dispose(),
  };
}

function built(bricks: Bricks, afloat: boolean): Shown {
  let water: Bricks | undefined;
  const within = afloat ? new Box3().setFromObject(bricks.root).expandByScalar(1) : undefined;
  if (afloat) {
    water = new Bricks({ shared: bricks.shared });
    sea(water, -14, 14, -8, 8, 0, (x, z) => ((x + z) % 3 ? "aqua" : "sky"), 4, 0.06);
    bricks.root.add(water.done());
  }
  let [from, secs] = [0, 0];
  return {
    root: bricks.root,
    round: true,
    within,
    update(seconds) {
      bricks.update(seconds - from);
      return secs > 0 && seconds - from < secs + 1;
    },
    build(seconds) {
      [from, secs] = [seconds, BUILD];
      bricks.build(BUILD);
    },
    night: (on) => {
      bricks.night(Number(on));
    },
    dispose() {
      water?.dispose();
      bricks.dispose();
    },
  };
}

/** Animals before blue water, drawn for the picture of bricks. */
function water() {
  const [scene, camera, target] = [
    new Scene(),
    new PerspectiveCamera(40, 16 / 9, 1, 200),
    new WebGLRenderTarget(384, 216),
  ];
  scene.background = new Color("#1d86b4");
  scene.add(new HemisphereLight("#dff6ff", "#2a6a80", 3.4));
  camera.position.z = 42;
  const all = (
    [
      ["clownfish", 0.75, 1, 1, 27],
      ["blue-tang", 0.7, -6, 0.8, 42],
      ["sea-turtle", 0.8, 7, 0.45, 48],
      ["great-white", 0.7, 11, 0.5, 18],
      ["angelfish", 0.7, -7, 0.6, 15],
    ] as const
  ).map(([id, size, y, speed, start]) => {
    const one = animal(id);
    one.root.scale.setScalar(size);
    scene.add(one.root);
    return { one, y, speed, z: id === "great-white" ? -14 : 0, start };
  });
  return {
    texture: target.texture,
    draw(seconds: number, renderer: WebGLRenderer) {
      for (const { one, y, z, speed, start } of all) {
        const span = 76;
        one.root.position.set(
          ((start + seconds * speed * 7) % span) - span / 2,
          y + Math.sin(seconds * 0.6 + start) * 1.2,
          z,
        );
        one.root.rotation.y = 0.15;
        one.update(seconds);
      }
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
    },
    dispose() {
      for (const { one } of all) one.dispose();
      target.dispose();
    },
  };
}
function picture(own?: Texture): Shown {
  const tank = own ? undefined : water();
  const wall = brickPicture({
    texture: own ?? (tank as { texture: Texture }).texture,
    across: 96,
    build: BUILD,
    linear: own ? undefined : true,
  });
  let building = false;
  wall.update(0);
  wall.update(BUILD * 2);
  return {
    root: wall.root,
    round: false,
    update(seconds, renderer) {
      tank?.draw(seconds, renderer);
      if (building) building = wall.update(seconds);
      return building;
    },
    build() {
      wall.rebuild();
      building = true;
    },
    // a picture shines by itself, by day and by night
    night: () => undefined,
    dispose() {
      wall.dispose();
      tank?.dispose();
      own?.dispose();
    },
  };
}

export const timeNow = (): string => new Date().toTimeString().slice(0, 5);
function clock(): Shown {
  let text = timeNow();
  const now = digits(text, { color: "gold" });
  const show = (next: string) => {
    text = next;
    now.set(next);
  };
  return {
    root: now.root,
    round: false,
    update(seconds) {
      if (now.update(seconds)) return true;
      if (text === timeNow()) return false;
      show(timeNow());
      return true;
    },
    // every brick in its place first, then the time again
    build: () => show("88:88"),
    night: (on) => now.setGlow(on ? 0.5 : 0.15),
    dispose: () => now.dispose(),
  };
}

export function modelOf(show: Show, own?: Texture): Shown {
  if (isAnimalId(show)) return swimmer(animal(show));
  if (isThingId(show)) return built(thing(show), THINGS.find(({ id }) => id === show)?.kind === "boat");
  return show === "clock" ? clock() : picture(own);
}

/** A picture from the person's own device, cut to the shape of the wall. */
export async function textureOf(file: Blob): Promise<Texture> {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  [canvas.width, canvas.height] = [768, 432];
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
  const [w, h] = [image.width * scale, image.height * scale];
  canvas.getContext("2d")?.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  image.close();
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
