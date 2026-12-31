// The code the demo page offers to copy.
import { isAnimalId, isThingId } from "../src/index.ts";
import { address, type Choice } from "./choice.ts";
import { type Language, nameOf } from "./words.ts";

const NAME = "@johnmorrisdotca/tsumiki-bricks";
const PAGE = "https://johnmorrisdotca.github.io/tsumiki-bricks/";

/** What to import, how to make it, what a frame does, and how far away the camera stands, in studs. */
function parts({ show, night }: Choice): [string, string, string, number] {
  if (isAnimalId(show)) return ["animal", `const model = animal('${show}');`, "model.update(ms / 1000);", 60];
  if (isThingId(show))
    return [
      "thing",
      `const model = thing('${show}');${night ? "\n  model.night(1); // windows and lamps are lit" : ""}`,
      "model.update(ms / 1000);",
      60,
    ];
  if (show === "clock")
    return [
      "digits",
      "const model = digits('10:45', { color: 'gold' });",
      "model.set(new Date().toTimeString().slice(0, 5));\n    model.update(ms / 1000);",
      76,
    ];
  return [
    "brickPicture",
    "const texture = new THREE.TextureLoader().load('/picture.jpg'); // or a VideoTexture, or the picture of another scene\n  texture.colorSpace = THREE.SRGBColorSpace;\n  const model = brickPicture({ texture, across: 96, build: 4 });",
    "model.update(ms / 1000);",
    150,
  ];
}

function code(choice: Choice): string {
  const [name, make, frame, away] = parts(choice);
  const from = name === "animal" || name === "thing" ? `${away * 0.5}, ${away * 0.35}, ${away * 0.8}` : `0, 0, ${away}`;
  return `import * as THREE from 'three';
import { ${name} } from '${NAME}/three';

export function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, canvas.clientWidth / canvas.clientHeight, 1, 600);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.position.set(${from}); // one unit is one stud
  camera.lookAt(0, 0, 0);
  const sun = new THREE.DirectionalLight('#fff3de', 3);
  sun.position.set(2, 4, 3);
  scene.add(sun, new THREE.HemisphereLight('#dfeeff', '#876', 2));
  ${make}
  scene.add(model.root);
  renderer.setAnimationLoop(ms => {
    ${frame}
    renderer.render(scene, camera);
  });
  return () => { renderer.setAnimationLoop(null); model.dispose(); renderer.dispose(); };
}`;
}

/** The code for one tab, for the model on show. */
export function snippet(kind: string, choice: Choice, size: number, language: Language): string {
  const canvas = `width="${size}" height="${Math.round(size * 0.6)}"`;
  const file = `// bricks.js\n${code(choice)}\n\n`;
  if (kind === "iframe")
    return `<iframe src="${PAGE}embed.html?${address(choice)}&lang=${language}" ${canvas} loading="lazy" title="${nameOf(language, choice.show)}" style="border:0"></iframe>`;
  if (kind === "react")
    return `${file}// Bricks.jsx\nimport { useEffect, useRef } from 'react';\nimport { start } from './bricks.js';\n\nexport function Bricks() {\n  const canvas = useRef(null);\n  useEffect(() => start(canvas.current), []);\n  return <canvas ref={canvas} ${canvas} />;\n}`;
  if (kind === "vue")
    return `${file}<!-- Bricks.vue -->\n<script setup>\nimport { onBeforeUnmount, onMounted, ref } from 'vue';\nimport { start } from './bricks.js';\n\nconst canvas = ref();\nlet stop;\nonMounted(() => { stop = start(canvas.value); });\nonBeforeUnmount(() => stop());\n</script>\n\n<template><canvas ref="canvas" ${canvas} /></template>`;
  if (kind === "svelte")
    return `${file}<!-- Bricks.svelte -->\n<script>\n  import { onMount } from 'svelte';\n  import { start } from './bricks.js';\n\n  let canvas;\n  onMount(() => start(canvas));\n</script>\n\n<canvas bind:this={canvas} ${canvas}></canvas>`;
  if (kind === "angular")
    return `${file}// bricks.component.ts\nimport { Component, ElementRef, afterNextRender, inject, DestroyRef, viewChild } from '@angular/core';\nimport { start } from './bricks.js';\n\n@Component({ selector: 'app-bricks', template: '<canvas #canvas ${canvas}></canvas>' })\nexport class Bricks {\n  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');\n  private gone = inject(DestroyRef);\n  constructor() { afterNextRender(() => this.gone.onDestroy(start(this.canvas().nativeElement))); }\n}`;
  return `${file}// main.js, for a page with <canvas ${canvas}></canvas>\nimport { start } from './bricks.js';\n\nstart(document.querySelector('canvas'));`;
}
