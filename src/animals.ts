import { type Group, Group as Holder, type IUniform, Mesh, Vector4 } from "three";
import type { Shape } from "./animal.ts";
import { BEASTS, DRAGON } from "./animals/beasts.ts";
import { CREATURES } from "./animals/creatures.ts";
import { RIVER_FISH } from "./animals/river-fish.ts";
import { SEA_FISH } from "./animals/sea-fish.ts";
import type { AnimalId } from "./catalog.ts";
import { fishShape } from "./fish.ts";
import { jointPlastic, type Live, live } from "./plastic.ts";

type Whole = Exclude<AnimalId, "dragon">;
const PLANS = { ...SEA_FISH, ...RIVER_FISH };
const SHAPES: Record<Exclude<Whole, keyof typeof PLANS>, () => Shape> = { ...CREATURES, ...BEASTS };

/**
 * The bricks of an animal as one shape with joints, for an engine that draws and moves them its own way.
 *
 * @param id - Any animal except `dragon`, which is made of many shapes.
 * @returns A new shape. Its geometry is yours to dispose of.
 * @example
 * ```ts
 * import { animalShape } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const { geometry, long } = animalShape("clownfish");
 * console.log(geometry.getAttribute("position").count, long);
 * ```
 */
export const animalShape = (id: Whole): Shape =>
  id in PLANS ? fishShape(PLANS[id as keyof typeof PLANS]) : SHAPES[id as keyof typeof SHAPES]();

/**
 * How an animal moves at a moment. All of it can be left out.
 *
 * @example
 * ```ts
 * import { animal, type Swim } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const calm: Swim = { beat: 0.5, effort: 0.3, bend: 0.2 };
 * animal("manta").update(1.5, calm);
 * console.log(calm);
 * ```
 */
export interface Swim {
  /** Beats of the tail in a second. */
  beat?: number;
  /** How hard it swims, 0 to 1. */
  effort?: number;
  /** How far the body bends to a side, -1 to 1. */
  bend?: number;
  /** How far the fins are spread, -1 to 1. */
  spread?: number;
}

/**
 * An animal that is ready to put into a scene.
 *
 * @example
 * ```ts
 * import { type AnimalModel, animal } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const turtle: AnimalModel = animal("sea-turtle");
 * turtle.root.position.set(0, 10, 0);
 * console.log(turtle.id, turtle.long);
 * ```
 */
export interface AnimalModel {
  /** Which animal it is. */
  id: AnimalId;
  /** The animal: its middle at 0, its head towards +x. One unit is one stud. */
  root: Group;
  /** Its length in studs. */
  long: number;
  /** What its bricks share: with `uSnap` at 1 the joints move in small steps, as in a stop-motion film. */
  shared: Live;
  /** Puts it in the pose of that second. */
  update(seconds: number, swim?: Swim): void;
  /** Takes it out of the scene and frees what it holds. */
  dispose(): void;
}

interface Piece {
  mesh: Mesh;
  swim: IUniform<Vector4>;
  long: number;
}
function piece(shape: Shape, shared: Live): Piece {
  const swim = { value: new Vector4(0, 0.5, 0, 0) };
  const { material, depth } = jointPlastic(shared, shape.joints, shape.long, swim, shape.clear);
  const mesh = new Mesh(shape.geometry, material);
  mesh.customDepthMaterial = depth;
  mesh.castShadow = !shape.clear;
  mesh.receiveShadow = true;
  // joints carry the tail outside the shape at rest
  if (shape.geometry.boundingSphere) shape.geometry.boundingSphere.radius *= 1.3;
  return { mesh, swim, long: shape.long };
}
function free({ mesh }: Piece) {
  mesh.geometry.dispose();
  (mesh.material as { dispose(): void }).dispose();
  mesh.customDepthMaterial?.dispose();
}
const TURN = Math.PI * 2;

/** The head leads, and every piece of the body follows the same way a little later. */
function dragon(shared: Live): AnimalModel {
  const root = new Holder();
  const head = piece(DRAGON.head(), shared);
  const first = piece(DRAGON.piece(), shared);
  const body = Array.from({ length: 24 }, (_, i) =>
    i ? new Mesh(first.mesh.geometry, first.mesh.material) : first.mesh,
  );
  const all = [head.mesh, ...body];
  const [gap, long] = [1.75, 48];
  for (const [i, mesh] of all.entries()) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (i) mesh.scale.setScalar(i < 16 ? Math.min(1.15, 0.85 + i * 0.05) : 1.15 - (i - 15) * 0.085);
    root.add(mesh);
  }
  const update = (seconds: number, { beat = 0.35, effort = 0.5 }: Swim = {}) => {
    const step = shared.uSnap.value ? Math.floor(seconds * 12) / 12 : seconds;
    const high = 2.4 + effort * 2;
    const at = (i: number) => {
      const phase = step * beat * TURN - i * 0.42;
      return [
        long / 2 - 5 - (i ? i * gap + 2.4 : 0),
        Math.sin(phase) * high,
        Math.cos(phase * 0.7) * high * 0.8,
      ] as const;
    };
    for (const [i, mesh] of all.entries()) {
      const [here, before] = [at(i), at(i - 0.5)];
      const [x, y, z] = [before[0] - here[0], before[1] - here[1], before[2] - here[2]];
      mesh.position.set(...here);
      mesh.rotation.set(0, Math.atan2(-z, x), Math.atan2(y, Math.hypot(x, z)), "YXZ");
    }
  };
  update(0);
  return {
    id: "dragon",
    root,
    long,
    shared,
    update,
    dispose() {
      free(head);
      free(first);
      root.removeFromParent();
    },
  };
}

/**
 * An animal of bricks with joints that turn.
 *
 * @param id - Which animal; `ANIMALS` lists them.
 * @param o - `shared` from `live()`: give several animals the same one, and one switch serves them all.
 * @returns The animal. Put its `root` into your scene.
 * @example
 * ```ts
 * import { animal } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const fish = animal("clownfish");
 * fish.update(0.5, { beat: 1.2 }); // call it for each frame, with the time in seconds
 * console.log(fish.long);
 * ```
 */
export function animal(id: AnimalId, o: { shared?: Live } = {}): AnimalModel {
  const shared = o.shared ?? live();
  if (id === "dragon") return dragon(shared);
  const root = new Holder();
  const one = piece(animalShape(id), shared);
  // a jellyfish swims upwards
  if (id === "jellyfish" || id === "moon-jelly") one.mesh.rotation.z = Math.PI / 2;
  root.add(one.mesh);
  return {
    id,
    root,
    long: one.long,
    shared,
    update(seconds, { beat = 0.8, effort = 0.5, bend = 0, spread = 0 } = {}) {
      one.swim.value.set(seconds * beat * TURN, effort, bend, spread);
    },
    dispose() {
      free(one);
      root.removeFromParent();
    },
  };
}
