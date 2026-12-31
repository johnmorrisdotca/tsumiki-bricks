import { Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace, type Texture, Vector2, Vector3 } from "three";
import { SHADES } from "./colors.ts";

/**
 * What a wall of bricks shows, and how it is built. Only `texture` is needed.
 *
 * @example
 * ```ts
 * import { brickPicture, type PictureOptions } from "@johnmorrisdotca/tsumiki-bricks/three";
 * import { DataTexture } from "three";
 *
 * const o: PictureOptions = { texture: new DataTexture(new Uint8Array([200, 40, 30, 255]), 1, 1), across: 48 };
 * console.log(brickPicture(o).down);
 * ```
 */
export interface PictureOptions {
  /** What to show: an image, a canvas, a video or the picture of another scene. */
  texture: Texture;
  /** Bricks from side to side; 96 if left out. */
  across?: number;
  /** Bricks from top to bottom; left out, for a picture of 16 to 9. */
  down?: number;
  /** Seconds in which the wall builds itself, 0 for ready at once. */
  build?: number;
  /** True for a texture with linear light, such as a render target; left out, it goes by the texture's colour space. */
  linear?: boolean;
}

/**
 * A wall of bricks that is ready to put into a scene.
 *
 * @example
 * ```ts
 * import { type BrickPicture, brickPicture } from "@johnmorrisdotca/tsumiki-bricks/three";
 * import { Texture } from "three";
 *
 * const wall: BrickPicture = brickPicture({ texture: new Texture(), build: 4 });
 * wall.rebuild();
 * console.log(wall.update(0));
 * ```
 */
export interface BrickPicture {
  /** The wall: its middle at 0, facing +z. One unit is one stud. */
  root: Mesh<PlaneGeometry, ShaderMaterial>;
  /** Bricks from side to side. */
  across: number;
  /** Bricks from top to bottom. */
  down: number;
  /** Shows something else. */
  setTexture(texture: Texture, linear?: boolean): void;
  /** Takes the wall apart; it builds itself again from the next `update`. */
  rebuild(): void;
  /** Moves the time on. Gives back true while the wall is being built. */
  update(seconds: number): boolean;
  /** Frees the wall. The texture stays yours. */
  dispose(): void;
}
const VERTEX =
  "varying vec2 vU; varying vec3 vP, vN; void main(){ vU = uv; vP = (modelMatrix*vec4(position, 1.)).xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*vec4(vP, 1.); }";
const FRAGMENT = /* glsl */ `
varying vec2 vU; varying vec3 vP, vN; uniform sampler2D uPicture; uniform vec2 uN; uniform float uGone, uSecs, uLinear; uniform vec3 uShade[${SHADES.length}];
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 light(vec3 c){ return mix(c/12.92, pow((c+.055)/1.055, vec3(2.4)), step(.04045, c)); }
vec3 look(vec2 v){ vec3 c = clamp(texture2D(uPicture, clamp(v, .002, .998)).rgb, 0., 1.); return uLinear > .5 ? mix(c*12.92, 1.055*pow(c, vec3(1./2.4)) - .055, step(.0031308, c)) : c; }
vec3 cell(vec2 id){ vec3 s = look((id+.5)/uN)*.36; for(int i=0;i<4;i++) s += .16*look((id+.5+.28*vec2(i<2?-1.:1., (i==0||i==2)?-1.:1.))/uN); return s; }
vec3 nearest(vec3 s){ float l = dot(s, vec3(.3,.59,.11)); s = clamp(mix(vec3(l), s, 1.22), 0., 1.); s = mix(s, s*s*(3.-2.*s), .35); float d = 9.; vec3 o = s; for(int i=0;i<${SHADES.length};i++){ vec3 q = uShade[i]-s; float e = dot(q*q, vec3(.9,1.5,.7)) + .6*pow(dot(q, vec3(.3,.59,.11)), 2.); if(e < d){ d = e; o = uShade[i]; } } return o; }
void main(){
  vec2 g = vU*uN, id = floor(g), p = fract(g)-.5; float odd = mod(id.y, 2.), left = mod(id.x+odd, 2.); vec2 mate = id + vec2(left < .5 ? 1. : -1., 0.);
  float when = hash(id)*.55 + id.y/uN.y*.45, put = (uSecs > 0. ? clamp(uGone/uSecs, 0., 1.) : 1.)*1.06, there = step(when, put), fresh = smoothstep(.05, .0, put-when)*there*step(put, 1.05);
  vec3 a = nearest(cell(id)), b = nearest(cell(mate)); bool same = distance(a, b) < .004; if(there < .5) a = vec3(.30,.32,.34);
  float px = max(fwidth(g.x), fwidth(g.y)), seen = 1.-smoothstep(.10, .34, px); vec2 e = .5-abs(p); float ex = same && there > .5 && (left < .5 ? p.x > 0. : p.x < 0.) ? 1. : e.x, ed = min(ex, e.y);
  float r = length(p), ring = smoothstep(.045+px, .0, abs(r-.31)), top = smoothstep(.31+px*.5, .31-px*.5, r), dish = smoothstep(.17+px, .17-px, r); vec2 d = p/max(r, .001); float side = dot(d, normalize(vec2(-.45,.9)));
  float lum = 1. - .52*seen*smoothstep(.035+px, .0, ed); lum *= 1. + seen*(.10*top - .07*dish + ring*(.42*side - .08)); lum *= 1. - .26*seen*(1.-top)*smoothstep(.47, .31, length(p-vec2(.07,-.11)));
  vec3 lit = light(a)*lum*(.93 + .14*hash(id+7.)); vec3 view = normalize(vP-cameraPosition), nn = normalize(vN + .05*vec3(hash(id+1.)-.5, hash(id+2.)-.5, 0.) + .5*ring*seen*vec3(d, 0.)), rr = reflect(view, nn);
  vec2 win = (rr.xy/max(rr.z,.1)-vec2(-.42,.62))/vec2(.24,.16); float gl = smoothstep(1.,.8,abs(win.x))*smoothstep(1.,.8,abs(win.y)); lit += vec3(1.,.93,.82)*(gl*.16 + fresh*.35);
  gl_FragColor = vec4(lit, 1.);
  #include <colorspace_fragment>
}`;
const isLinear = (texture: Texture) => texture.colorSpace === SRGBColorSpace && !("isVideoTexture" in texture);

/**
 * Any picture as a wall of bricks, live. Each brick takes the nearest colour there is in plastic, and two neighbours of the same colour are one longer brick.
 * The graphics card does the work, so a video or another scene costs no more than a photograph.
 *
 * @param o - The texture, the number of bricks and the building time.
 * @returns The wall. Put its `root` into your scene.
 * @example
 * ```ts
 * import { brickPicture } from "@johnmorrisdotca/tsumiki-bricks/three";
 * import { Texture } from "three";
 *
 * const wall = brickPicture({ texture: new Texture(), across: 64 }); // or a VideoTexture, or a render target's texture
 * console.log(wall.across, wall.down);
 * ```
 */
export function brickPicture({
  texture,
  across = 96,
  down = Math.round((across * 9) / 16),
  build = 0,
  linear,
}: PictureOptions): BrickPicture {
  const uniforms = {
    uPicture: { value: texture },
    uN: { value: new Vector2(across, down) },
    uGone: { value: 0 },
    uSecs: { value: build },
    uLinear: { value: Number(linear ?? isLinear(texture)) },
    uShade: {
      value: SHADES.map(
        (hex) =>
          new Vector3(
            ...([1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]),
          ),
      ),
    },
  };
  const material = new ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, toneMapped: false });
  const root = new Mesh(new PlaneGeometry(across, down), material);
  let from = Number.NaN;
  return {
    root,
    across,
    down,
    setTexture(next, straight) {
      uniforms.uPicture.value = next;
      uniforms.uLinear.value = Number(straight ?? isLinear(next));
    },
    rebuild() {
      from = Number.NaN;
      uniforms.uGone.value = 0;
    },
    update(seconds) {
      if (Number.isNaN(from)) from = seconds;
      uniforms.uGone.value = seconds - from;
      return seconds - from < build;
    },
    dispose() {
      root.geometry.dispose();
      material.dispose();
      root.removeFromParent();
    },
  };
}
