import { Bricks, house, tree } from "@johnmorrisdotca/tsumiki-bricks/three";
import * as THREE from "three";

const bricks = new Bricks({ seed: 1 });
bricks.ground(
  -14,
  14,
  -10,
  10,
  () => 0,
  () => "green",
);
house(bricks, -4, 0, -2, { w: 8, d: 7, floors: 2, wall: "sky" });
tree(bricks, 9, 0, 0, { kind: "fir", high: 5 });
bricks.done();

const renderer = new THREE.WebGLRenderer({
  canvas: document.getElementById("scene"),
  antialias: true,
  preserveDrawingBuffer: true,
});
const scene = new THREE.Scene();
scene.background = new THREE.Color("#cfe5ee");
const sun = new THREE.DirectionalLight("#fff3de", 3);
sun.position.set(2, 4, 3);
scene.add(bricks.root, sun, new THREE.HemisphereLight("#dfeeff", "#887766", 2));
const camera = new THREE.PerspectiveCamera(30, 1.5, 1, 600);
camera.position.set(26, 24, 52); // one unit is one stud
camera.lookAt(0, 5, 0);
renderer.render(scene, camera);
