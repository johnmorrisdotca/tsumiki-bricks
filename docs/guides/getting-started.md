---
title: Getting started
section: tutorial
order: 1
description: "Put a house of toy bricks into a three.js scene, let it build itself, and add a fish that swims."
---

Tsumiki Bricks makes toy bricks for three.js: 37 animals with joints, 15 houses, trees, boats and pieces of reef, any picture as a wall of bricks, and clock digits. Everything is made in code, so there is no model file to load.

```sh
npm install @johnmorrisdotca/tsumiki-bricks three
```

## A house that builds itself

`thing` gives a finished set. Its `root` is an ordinary three.js group.

```js
import * as THREE from "three";
import { thing } from "@johnmorrisdotca/tsumiki-bricks/three";

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight("#dfeeff", "#887766", 2), new THREE.DirectionalLight("#fff3de", 3));

const house = thing("town-house").build(4); // put on brick by brick in four seconds
scene.add(house.root);
house.update(1); // the time in seconds, for each frame
console.log(scene.children.length);
```

One unit is one stud, the round knob on a brick. A house is about 20 studs wide, so scale `root` to the size your scene needs.

## A fish that swims

`animal` gives an animal with its head towards +x. `update` puts it in the pose of a second, and you decide where it goes.

```js
import { animal } from "@johnmorrisdotca/tsumiki-bricks/three";

const fish = animal("clownfish");
fish.root.scale.setScalar(0.1); // ten studs to a unit
for (let second = 0; second < 3; second++) {
  fish.root.position.x = second * 2; // move it where you like
  fish.update(second, { beat: 1.2, bend: 0.2 });
}
console.log(fish.long * 0.1);
```

The bricks stay stiff and turn on hinges, in small steps as in a stop-motion film. Set `fish.shared.uSnap.value` to 0 for smooth joints.

## Bricks of your own

`Bricks` is the grid that everything here is built on. Places and widths count in studs, heights in plates, and three plates are one stud high.

```js
import { Bricks, house, tree } from "@johnmorrisdotca/tsumiki-bricks/three";

const set = new Bricks({ seed: 1 });
set.ground(-12, 12, -12, 12, () => 0, () => "green");
set.put(6, 0, 6, 4, 3, 2, "red"); // x, y, z, then width, height, depth
set.wall(-10, 0, 9, 8, 2, () => "white");
house(set, -4, 0, -6, { w: 8, d: 7, floors: 2, wall: "sky" });
tree(set, 8, 0, -6, { kind: "fir", high: 5 });
set.done();
console.log(set.root.children.length); // a few meshes for all bricks
```

## When you are done

Call `dispose()` on what you take away. It leaves the scene and frees its shapes and materials.
