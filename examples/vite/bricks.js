import { animal } from "@johnmorrisdotca/tsumiki-bricks/three";
import * as THREE from "three";

/** Starts a swimming fish on `canvas`. Call what it gives back when the canvas goes away. */
export function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  const camera = new THREE.PerspectiveCamera(30, canvas.width / canvas.height, 1, 600);
  camera.position.set(24, 16, 40); // one unit is one stud
  camera.lookAt(0, 0, 0);
  const sun = new THREE.DirectionalLight("#fff3de", 3);
  sun.position.set(2, 4, 3);
  const scene = new THREE.Scene();
  const fish = animal("clownfish");
  scene.add(fish.root, sun, new THREE.HemisphereLight("#dfeeff", "#887766", 2));
  renderer.setAnimationLoop((ms) => {
    fish.update(ms / 1000);
    renderer.render(scene, camera);
  });
  return () => {
    renderer.setAnimationLoop(null);
    fish.dispose();
    renderer.dispose();
  };
}
