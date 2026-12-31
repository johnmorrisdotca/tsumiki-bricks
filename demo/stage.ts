// The window that shows a model. It draws only when something has changed and it can be seen, so at rest it asks nothing of the machine.
import {
  ACESFilmicToneMapping,
  Box3,
  Color,
  DirectionalLight,
  HemisphereLight,
  PCFShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  type Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Choice, Show } from "./choice.ts";
import { modelOf, type Shown } from "./models.ts";

export class Stage {
  private readonly box: HTMLElement;
  private readonly renderer = new WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(30, 1, 1, 900);
  private readonly turn: OrbitControls;
  private readonly sun = new DirectionalLight("#fff3de", 3.2);
  private readonly fill = new HemisphereLight("#dcecff", "#7a6a58", 1);
  private readonly bounds = new Box3();
  private shown?: Shown;
  private show?: Show;
  private move = false;
  private seen = true;
  private frame = 0;
  private last = 0;
  /** seconds that the model has lived; it stands still while nothing is drawn */ private seconds = 0;
  private busy = false;

  constructor(box: HTMLElement) {
    this.box = box;
    const { renderer, scene, sun, fill } = this;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    box.append(renderer.domElement);
    const light = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = light.fromScene(room, 0.04).texture;
    room.dispose();
    light.dispose();
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun, sun.target, fill);
    this.turn = new OrbitControls(this.camera, renderer.domElement);
    this.turn.enableZoom = false;
    this.turn.enablePan = false;
    this.turn.addEventListener("change", () => this.wake());
    new ResizeObserver(() => this.fit()).observe(box);
    new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.wake();
    }).observe(box);
    document.addEventListener("visibilitychange", () => this.wake());
  }

  private fit() {
    const [wide, high] = [this.box.clientWidth, this.box.clientHeight];
    if (!wide || !high) return;
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2, Math.sqrt(6e6 / (wide * high)), 4096 / Math.max(wide, high)),
    );
    this.renderer.setSize(wide, high);
    this.camera.aspect = wide / high;
    this.place();
  }

  /** Asks for one more picture, unless one is already on its way. */
  wake() {
    if (!this.frame && this.seen && !document.hidden) this.frame = requestAnimationFrame((now) => this.draw(now));
  }

  private draw(now: number) {
    this.frame = 0;
    if (this.move || this.busy) this.seconds += Math.min(0.1, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.busy = this.shown?.update(this.seconds, this.renderer) ?? false;
    this.renderer.render(this.scene, this.camera);
    if (this.move || this.busy) this.wake();
  }

  private lit(night: boolean) {
    this.scene.background = new Color(night ? "#101a2c" : "#a9d3e2");
    this.scene.environmentIntensity = night ? 0.12 : 0.4;
    this.sun.intensity = night ? 0.5 : 2.7;
    this.sun.color.set(night ? "#8fa8d8" : "#fff3de");
    this.fill.intensity = night ? 0.35 : 1;
    this.shown?.night(night);
  }

  private place() {
    const { shown, camera, turn, bounds, sun } = this;
    if (!shown) return;
    const [middle, size] = [bounds.getCenter(new Vector3()), bounds.getSize(new Vector3())];
    // the whole model fits, however narrow the window
    const wide = shown.round ? Math.hypot(size.x, size.z) * 0.92 : size.x;
    const half = Math.tan((camera.fov * Math.PI) / 360);
    const away = Math.max(
      (size.y * 0.55 + (shown.round ? wide * 0.12 : 0)) / half,
      (wide * (shown.round ? 0.54 : 0.58)) / (half * camera.aspect),
    );
    const from = shown.round ? new Vector3(0.52, 0.36, 0.86) : new Vector3(0.12, 0.05, 1);
    camera.position.copy(from.normalize().multiplyScalar(away + size.z / 2)).add(middle);
    camera.far = away * 6;
    camera.updateProjectionMatrix();
    turn.target.copy(middle);
    turn.update();
    const long = Math.max(size.x, size.y, size.z);
    sun.target.position.copy(middle);
    sun.position
      .set(0.45, 0.9, 0.65)
      .normalize()
      .multiplyScalar(long * 1.5)
      .add(middle);
    Object.assign(sun.shadow.camera, {
      left: -long * 0.8,
      right: long * 0.8,
      top: long * 0.8,
      bottom: -long * 0.8,
      near: long * 0.1,
      far: long * 3,
    });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias = long * 0.0012;
    sun.shadow.bias = -0.0004;
    this.wake();
  }

  /** Shows a model. `own` is a picture for the wall of bricks. */
  set({ show, move, night }: Choice, own?: Texture) {
    if (show !== this.show || own) {
      this.shown?.dispose();
      this.show = show;
      this.seconds = 1;
      this.shown = modelOf(show, own);
      this.scene.add(this.shown.root);
      this.shown.root.updateMatrixWorld();
      // the sea round a boat is not what the window is about
      this.bounds.setFromObject(this.shown.root);
      if (this.shown.within) this.bounds.intersect(this.shown.within);
      this.place();
    }
    this.move = move;
    this.lit(night);
    this.wake();
  }

  build() {
    this.shown?.build(this.seconds);
    this.busy = true;
    this.wake();
  }

  /** What the window shows now, as a picture. */
  picture(): string {
    this.shown?.update(this.seconds, this.renderer);
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL("image/jpeg", 0.85);
  }
}
