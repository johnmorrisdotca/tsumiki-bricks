import { animal } from "@johnmorrisdotca/tsumiki-bricks/three";
import * as THREE from "three";

export function start(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, canvas.clientWidth / canvas.clientHeight, 1, 600);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  camera.position.set(30, 21, 48); // one unit is one stud
  camera.lookAt(0, 0, 0);
  const sun = new THREE.DirectionalLight("#fff3de", 3);
  sun.position.set(2, 4, 3);
  scene.add(sun, new THREE.HemisphereLight("#dfeeff", "#876", 2));
  const model = animal("clownfish");
  scene.add(model.root);
  renderer.setAnimationLoop((ms) => {
    model.update(ms / 1000);
    renderer.render(scene, camera);
  });
  return () => {
    renderer.setAnimationLoop(null);
    model.dispose();
    renderer.dispose();
  };
}
