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
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Choice, Show } from "./choice.ts";
import { modelOf, type Shown } from "./models.ts";

/** The view as `kazoku-view-controls` tells it: degrees turned and tipped, the zoom, and the move in pixels. */
export interface View {
  yaw: number;
  tilt: number;
  zoom: number;
  panX: number;
  panY: number;
}
const RAD = Math.PI / 180;

export class Stage {
  private readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(30, 1, 1, 900);
  private readonly sun = new DirectionalLight("#fff3de", 3.2);
  private readonly fill = new HemisphereLight("#dcecff", "#7a6a58", 1);
  private readonly bounds = new Box3();
  private shown?: Shown;
  private show?: Show;
  private view: View = { yaw: 0, tilt: 0, zoom: 1, panX: 0, panY: 0 };
  private move = false;
  private seen = true;
  private frame = 0;
  private last = 0;
  /** Seconds that the model has lived; it stands still while nothing is drawn. */
  private seconds = 0;
  private busy = false;

  /** Throws where there is no WebGL. */
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
    const { renderer, scene, sun, fill } = this;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = PCFShadowMap;
    const light = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = light.fromScene(room, 0.04).texture;
    room.dispose();
    light.dispose();
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    scene.add(sun, sun.target, fill);
    new ResizeObserver(() => this.fit()).observe(canvas);
    new IntersectionObserver(([entry]) => {
      this.seen = entry.isIntersecting;
      this.wake();
    }).observe(canvas);
    document.addEventListener("visibilitychange", () => this.wake());
  }

  private fit() {
    const [wide, high] = [this.canvas.clientWidth, this.canvas.clientHeight];
    if (!wide || !high) return;
    this.renderer.setPixelRatio(
      Math.min(devicePixelRatio, 2, Math.sqrt(6e6 / (wide * high)), 4096 / Math.max(wide, high)),
    );
    this.renderer.setSize(wide, high, false);
    this.camera.aspect = wide / high;
    this.place();
  }

  look(view: View) {
    this.view = view;
    this.place();
  }

  /** Asks for one more picture, unless one is already on its way. */
  wake() {
    if (this.frame || !this.seen || document.hidden || !this.canvas.clientWidth) return;
    delete this.canvas.dataset.still;
    this.frame = requestAnimationFrame((now) => this.draw(now));
  }

  private draw(now: number) {
    this.frame = 0;
    if (this.move || this.busy) this.seconds += Math.min(0.1, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.busy = this.shown?.update(this.seconds, this.renderer) ?? false;
    this.renderer.render(this.scene, this.camera);
    if (this.move || this.busy) this.wake();
    else this.canvas.dataset.still = "";
  }

  private lit(night: boolean) {
    // by day the page's own ground shows through
    this.scene.background = night ? new Color("#101a2c") : null;
    this.scene.environmentIntensity = night ? 0.08 : 0.4;
    this.sun.intensity = night ? 0.35 : 2.7;
    this.sun.color.set(night ? "#8fa8d8" : "#fff3de");
    this.fill.intensity = night ? 0.22 : 1;
    this.shown?.night(night);
  }

  private place() {
    const { shown, camera, bounds, sun, view } = this;
    if (!shown || !this.canvas.clientWidth) return;
    const [middle, size] = [bounds.getCenter(new Vector3()), bounds.getSize(new Vector3())];
    // the whole model fits, however narrow the window
    const wide = shown.round ? Math.hypot(size.x, size.z) * 0.92 : size.x;
    const half = Math.tan(camera.fov * RAD * 0.5);
    const away =
      size.z / 2 +
      Math.max(
        (size.y * 0.55 + (shown.round ? wide * 0.12 : 0)) / half,
        (wide * (shown.round ? 0.54 : 0.58)) / (half * camera.aspect),
      );
    const around = (shown.round ? 31 : 7) - view.yaw;
    const above = Math.max(-80, Math.min(88, (shown.round ? 20 : 3) - view.tilt));
    camera.position
      .set(
        Math.sin(around * RAD) * Math.cos(above * RAD),
        Math.sin(above * RAD),
        Math.cos(around * RAD) * Math.cos(above * RAD),
      )
      .multiplyScalar(away)
      .add(middle);
    camera.lookAt(middle);
    camera.far = away * 6;
    camera.zoom = view.zoom;
    const { clientWidth, clientHeight } = this.canvas;
    camera.setViewOffset(clientWidth, clientHeight, -view.panX, -view.panY, clientWidth, clientHeight);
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
      this.bounds.setFromObject(this.shown.root);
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

  /** The size of the model in studs: width, height and depth. */
  size(): [number, number, number] {
    const { x, y, z } = (this.shown?.within ?? this.bounds).getSize(new Vector3());
    return [Math.round(x), Math.round(y), Math.round(z)];
  }

  /** What the window shows now, as a picture. */
  picture(): string {
    this.shown?.update(this.seconds, this.renderer);
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL("image/png");
  }
}
