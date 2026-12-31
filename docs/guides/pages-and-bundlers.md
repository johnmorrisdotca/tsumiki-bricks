---
title: Bundlers, TypeScript, CDNs and iframes
section: how-to
order: 2
description: "Use the bricks with Vite or webpack and TypeScript, from a CDN without a build, inside React and others, or in an iframe."
---

## With a bundler

Vite and webpack need nothing special. Install the package beside `three` and import `@johnmorrisdotca/tsumiki-bricks/three`.

```sh
npm install @johnmorrisdotca/tsumiki-bricks three
```

## With TypeScript

The types come with the package. The first entry has the names, the colours and the digits as plain data and does not need `three`.

```ts
import { ANIMALS, type AnimalId } from "@johnmorrisdotca/tsumiki-bricks";
import { type AnimalModel, animal } from "@johnmorrisdotca/tsumiki-bricks/three";

const sharks: AnimalId[] = ANIMALS.filter((one) => one.kind === "shark").map((one) => one.id);
const models: AnimalModel[] = sharks.map((id) => animal(id));
console.log(models.map((one) => one.long));
```

## Without a build

An import map tells the page where `three` is, so that the page and the package share one copy.

```html
<canvas id="bricks" width="480" height="320"></canvas>
<script type="importmap">
  {
    "imports": {
      "three": "https://cdn.jsdelivr.net/npm/three@0.186.1/build/three.module.js",
      "@johnmorrisdotca/tsumiki-bricks/three": "https://cdn.jsdelivr.net/npm/@johnmorrisdotca/tsumiki-bricks@0/dist/three.js"
    }
  }
</script>
<script type="module">
  import * as THREE from "three";
  import { animal } from "@johnmorrisdotca/tsumiki-bricks/three";

  const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("bricks"), antialias: true, alpha: true });
  const camera = new THREE.PerspectiveCamera(30, 480 / 320, 1, 600);
  camera.position.set(20, 14, 32);
  camera.lookAt(0, 0, 0);
  const scene = new THREE.Scene();
  const fish = animal("clownfish");
  scene.add(new THREE.HemisphereLight("#dfeeff", "#887766", 4), fish.root);
  fish.update(0.4);
  renderer.render(scene, camera);
</script>
```

## Inside React, Vue, Svelte or Angular

There is no component, because a model is a three.js object. Write a function `start(canvas)` that sets up your scene and returns a function that ends it, and call it when the component appears. In React:

```jsx no-check
import { useEffect, useRef } from "react";
import { start } from "./bricks.js";

export function Bricks() {
  const canvas = useRef(null);
  useEffect(() => start(canvas.current), []);
  return <canvas ref={canvas} width={480} height={320} />;
}
```

`onMounted` and `onBeforeUnmount` do the same in Vue, `onMount` in Svelte, and `afterNextRender` in Angular.

## In an iframe

The embed page shows one model that people can turn. `show` is which one, `move=1` lets it move, `night=1` is night, and `lang` is `en` or `ja`.

```html
<iframe src="https://johnmorrisdotca.github.io/tsumiki-bricks/embed.html?show=tugboat&move=1"
  title="Tugboat" width="480" height="320" loading="lazy" style="border: 0"></iframe>
```
