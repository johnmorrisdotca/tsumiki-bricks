// The look of the plastic, as an addition to three.js' own standard material, so that lamps, shadows and surroundings work as usual. Everything is measured in studs.
import {
  type IUniform,
  type Material,
  MeshDepthMaterial,
  MeshStandardMaterial,
  RGBADepthPacking,
  Vector2,
  Vector4,
} from "three";
import { EDGE } from "./shapes.ts";

/**
 * What a set of bricks shares. The caller moves the time on; nothing here reads a clock.
 *
 * @example
 * ```ts
 * import { type Live, live } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const shared: Live = live();
 * shared.uNight.value = 1; // windows and lamps are lit
 * console.log(shared.uNight.value);
 * ```
 */
export interface Live {
  /** The time in seconds. */
  uTime: IUniform<number>;
  /** Seconds that the bricks take to be put on, 0 for ready at once. */
  uBuild: IUniform<number>;
  /** 1 when joints move in small steps, as in a stop-motion film. */
  uSnap: IUniform<number>;
  /** 0 by day to 1 at night, for windows and lamps. */
  uNight: IUniform<number>;
}

/**
 * A new set of shared values: time 0, ready built, by day, joints in small steps.
 *
 * @returns Values to give to `Bricks`, `animal`, `setPlastic` or `jointPlastic`.
 * @example
 * ```ts
 * import { animal, live } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const shared = live();
 * shared.uSnap.value = 0; // smooth joints for both
 * console.log(animal("koi", { shared }).long, animal("koi-gold", { shared }).long);
 * ```
 */
export const live = (): Live => ({
  uTime: { value: 0 },
  uBuild: { value: 0 },
  uSnap: { value: 1 },
  uNight: { value: 0 },
});

const NOISE = /* glsl */ `
float tH(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p, p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float tN(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(tH(i),tH(i+vec3(1,0,0)),f.x),mix(tH(i+vec3(0,1,0)),tH(i+vec3(1,1,0)),f.x),f.y),mix(mix(tH(i+vec3(0,0,1)),tH(i+vec3(1,0,1)),f.x),mix(tH(i+vec3(0,1,1)),tH(i+vec3(1,1,1)),f.x),f.y),f.z); }`;
// vBL: the place on the brick, vBS: its size, vBX: a number of its own, how much it glows, what kind of part it is. vWP: the place in the world, vStud: how large a stud is there.
const VARYINGS = "varying vec3 vBL, vBS, vBX, vWP; varying float vStud;";
const HEAD = `${VARYINGS} uniform float uClear, uNight; ${NOISE} float tScr;`;
/** A dark line where parts meet, shade around the knobs, and faint scratches. */
const COLOR = /* glsl */ `{
  vec3 e = vBS*.5 - abs(vBL); float lo = min(e.x, min(e.y, e.z)), hi = max(e.x, max(e.y, e.z)), m = vBX.z > 3.5 ? 1. : vBX.z > 1.5 ? e.y : e.x+e.y+e.z-lo-hi;
  float near = smoothstep(150., 45., length(vWP - cameraPosition)/vStud); diffuseColor.rgb *= mix(1., mix(.50, 1., smoothstep(-.01, .075, m)), near*(1.-uClear*.6));
  if(vBX.z > .5 && vBX.z < 1.5 && e.y < .03){ vec2 g = fract(vBL.xz + vBS.xz*.5) - .5; diffuseColor.rgb *= mix(1., .60 + .40*smoothstep(.29, .47, length(g)), near*(1.-uClear)); }
  vec3 q = vBL + floor(vBX.x*97.); tScr = smoothstep(.70, .95, tN(vec3(dot(q, vec3(.8,.3,.5))*46., dot(q, vec3(-.5,.2,.8))*1.7, vBX.x*50.)))*near;
  diffuseColor.rgb *= 1. + tScr*.05; }`;
/** Moulded parts are never quite flat, which shows in the shine. */
const NORMAL =
  "{ vec3 q = vBL*1.15 + vBX.x*61.; vec3 w = vec3(tN(q), tN(q+19.), tN(q+37.)) - .5; normal = normalize(normal + w*.075); }";
/** A large soft lamp mirrored in the plastic, and the light of parts that glow. */
const GLOW = /* glsl */ `{
  vec3 V = normalize(vWP - cameraPosition), N = inverseTransformDirection(normal, viewMatrix), R = reflect(V, N); float F = .05 + .95*pow(1. - max(dot(-V, N), 0.), 5.);
  vec2 k = R.xz/max(R.y, .05) - vec2(.25, .9); float lamp = R.y > 0. ? smoothstep(.52, .38, abs(k.x))*smoothstep(.36, .24, abs(k.y)) : 0.;
  float shine = max(vBX.y, 0.) + max(-vBX.y, 0.)*uNight;
  totalEmissiveRadiance += vec3(1., .92, .8)*lamp*F*(1.2 - tScr*.5)*.8*(1. - .85*uNight) + diffuseColor.rgb*shine;
  if(uClear > .5) diffuseColor.a = clamp(diffuseColor.a + F*.6 + lamp*F*2. + shine*.3, 0., 1.); }`;

/**
 * The two materials of a mesh of bricks.
 *
 * @example
 * ```ts
 * import { live, type Stuff, setPlastic } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const plastic: Stuff = setPlastic(live(), false);
 * console.log(plastic.material.type, plastic.depth.type);
 * ```
 */
export interface Stuff {
  /** The plastic itself. */
  material: MeshStandardMaterial;
  /** For the shadows, which must move as the bricks do: a mesh's `customDepthMaterial`. */
  depth: Material;
}
interface Added {
  key: string;
  uniforms: Record<string, IUniform>;
  head: string;
  /** run before the shape is used */ normal?: string;
  vertex: string;
  depthVertex: string;
}
function made(look: MeshStandardMaterial, { key, uniforms, head, normal = "", vertex, depthVertex }: Added): Stuff {
  look.customProgramCacheKey = () => `tsumiki-${key}`;
  look.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VARYINGS} ${head}`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${normal}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${vertex}`)
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
{ vec4 p4 = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  p4 = instanceMatrix*p4;
#endif
  vWP = (modelMatrix*p4).xyz; vStud = length(modelMatrix[0].xyz); }`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${HEAD}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${COLOR}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${NORMAL}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${GLOW}`);
  };
  const depth = new MeshDepthMaterial({ depthPacking: RGBADepthPacking });
  depth.customProgramCacheKey = () => `tsumiki-${key}-depth`;
  depth.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${head}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${depthVertex}`);
  };
  return { material: look, depth };
}

/**
 * For parts that stand still, drawn as instances. `aB`: when the part is put on (0 to 1), how much it glows (below 0 only at night), and what kind it is: 1 with knobs on top, 2 round, 3 a knob, 4 a ball.
 * `aW`: how far it sways, and its height for the timing.
 */
const SET = "attribute vec3 aIn, aB; attribute vec2 aW; uniform float uTime, uBuild, uDrop; uniform vec2 uRise;";
const place = (shown: string) => /* glsl */ `{
  vec3 bs = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); transformed -= aIn*min(vec3(${EDGE}), bs*.3)/bs; vec3 bl = transformed*bs;
  vec3 mv = vec3(0.); bool there = true; if(uBuild > 0.){ float k = clamp((uTime - .3 - aB.x*uBuild)/.6, 0., 1.); mv.y = (1.-k)*(1.-k)*uDrop; there = k > 0.; }
  if(aW.x < 0.){ float Y = instanceMatrix[3].y; mv.y = mod(Y - uRise.x + uTime*-aW.x*sign(uRise.y), abs(uRise.y)) + uRise.x - Y; mv.xz += .35*vec2(sin(uTime*1.7 + Y*1.1), cos(uTime*1.3 + Y*.7)); }
  else if(aW.x > 50.){ vec2 at = instanceMatrix[3].xz; float w = sin(at.x*.16 + uTime*.7)*1.3 + sin(at.y*.23 - uTime*.9 + at.x*.07)*1.1; mv.y += floor(w + .5)/3.; }
  else if(aW.x > 0.){ float t = uTime*.9; vec2 at = instanceMatrix[3].xz*.13; mv.xz += aW.x*vec2(sin(t + at.x + at.y - aW.y*.5), .55*cos(t*.8 + at.x*1.3 - aW.y*.4)); }
  if(there) transformed += vec3(dot(mv, instanceMatrix[0].xyz), dot(mv, instanceMatrix[1].xyz), dot(mv, instanceMatrix[2].xyz))/(bs*bs); else transformed = vec3(0.); ${shown} }`;
const SHOWN =
  "vBL = bl; vBS = bs; vBX = vec3(fract(sin(dot(instanceMatrix[3].xyz, vec3(4.67, 28.2, 13.6)))*437.5), aB.y, aB.z);";
const surface = (clear: boolean, jointed = false) =>
  new MeshStandardMaterial({
    vertexColors: jointed,
    roughness: clear ? 0.12 : 0.3,
    envMapIntensity: clear ? 1.1 : 0.75,
    transparent: clear,
    opacity: clear ? 0.45 : 1,
  });

/**
 * The plastic of parts that stand still or sway, drawn as instances. `Bricks` uses it for you.
 *
 * @param shared - The values from `live()`.
 * @param clear - True for see-through plastic.
 * @param drop - How high a brick falls from when it is put on, in studs.
 * @param rise - Where rising parts begin, and how far they go.
 * @returns The materials for the mesh and for its shadow.
 * @example
 * ```ts
 * import { live, setPlastic } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const { material } = setPlastic(live(), true);
 * console.log(material.transparent);
 * ```
 */
export function setPlastic(shared: Live, clear: boolean, drop = 6, rise: readonly [number, number] = [0, 1]): Stuff {
  const uniforms = {
    ...shared,
    uDrop: { value: drop },
    uRise: { value: new Vector2(...rise) },
    uClear: { value: clear ? 1 : 0 },
  };
  return made(surface(clear), {
    key: `set-${clear}`,
    uniforms,
    head: SET,
    vertex: place(SHOWN),
    depthVertex: place(""),
  });
}

/**
 * For animals: one shape of many bricks with joints. `aSeg`: which joint carries the part, which side a fin is on, and the height and depth of the fin's hinge.
 * Joints turn like hinges, so every brick stays stiff. `uSwim`: the beat, how hard it swims, how far it bends to a side, how far the fins are spread.
 */
const JOINT = /* glsl */ `attribute vec4 aSeg; attribute vec3 aBL, aBS, aBX; uniform float uJ[5], uJoints, uAmp, uUp, uSnap; uniform vec4 uFlap, uSwim; vec3 jP;
void jointed(inout vec3 p, inout vec3 n){
  float ph = uSwim.x; if(uSnap > .5) ph = floor(ph/.5236 + .5)*.5236;
  if(aSeg.y != 0.){ float a = aSeg.y*(uFlap.x + uFlap.y*sin(ph*uFlap.z + uFlap.w*p.x) + uSwim.w*.4), c = cos(a), s = sin(a); vec2 o = aSeg.zw, d = p.yz - o; p.yz = o + vec2(c*d.x + s*d.y, c*d.y - s*d.x); n.yz = vec2(c*n.y + s*n.z, c*n.z - s*n.y); }
  for(int i = 4; i >= 0; i--){ float j = float(i) + 1.; if(j > uJoints || aSeg.x < j) continue; float a = uAmp*(.55 + min(uSwim.y, .8))*(.6 + .4*j/uJoints)*sin(ph - j*.75) + uSwim.z*1.1/uJoints, c = cos(a), s = sin(a), x = p.x - uJ[i];
    if(uUp < .5){ p.x = uJ[i] + c*x + s*p.z; p.z = c*p.z - s*x; n = vec3(c*n.x + s*n.z, n.y, c*n.z - s*n.x); } else { p.x = uJ[i] + c*x + s*p.y; p.y = c*p.y - s*x; n = vec3(c*n.x + s*n.y, c*n.y - s*n.x, n.z); } } }`;

/**
 * Where an animal bends, and how its fins beat.
 *
 * @example
 * ```ts
 * import { animalShape, type Joints } from "@johnmorrisdotca/tsumiki-bricks/three";
 *
 * const joints: Joints = animalShape("manta").joints;
 * console.log(joints.at.length, joints.flap);
 * ```
 */
export interface Joints {
  /** Where the joints are, from the head to the tail, in studs. */
  at: number[];
  /** How far they turn. */
  amp?: number;
  /** Beats up and down, not from side to side. */
  up?: boolean;
  /** Resting angle of the fins, how far they beat, how many times for each beat of the tail, and how the beat runs along the body. */
  flap?: readonly [number, number, number, number];
}

/**
 * The plastic of an animal, whose joints turn like hinges so that every brick stays stiff. `animal` uses it for you.
 *
 * @param shared - The values from `live()`.
 * @param joints - The joints of the shape.
 * @param long - The animal's length in studs.
 * @param swim - The beat in radians, how hard it swims, how far it bends to a side, and how far its fins are spread.
 * @param clear - True for see-through plastic.
 * @returns The materials for the mesh and for its shadow.
 * @example
 * ```ts
 * import { animalShape, jointPlastic, live } from "@johnmorrisdotca/tsumiki-bricks/three";
 * import { Mesh, Vector4 } from "three";
 *
 * const { geometry, joints, long } = animalShape("trout");
 * const swim = { value: new Vector4(0, 0.5, 0, 0) }; // the beat, the effort, the bend, the spread of the fins
 * const { material, depth } = jointPlastic(live(), joints, long, swim);
 * const trout = new Mesh(geometry, material);
 * trout.customDepthMaterial = depth;
 * console.log(trout.isMesh);
 * ```
 */
export function jointPlastic(
  shared: Live,
  joints: Joints,
  long: number,
  swim: IUniform<Vector4>,
  clear = false,
): Stuff {
  const [rest, far, times, along] = joints.flap ?? [0, 0.35, 1, 0];
  const uniforms = {
    ...shared,
    uSwim: swim,
    uClear: { value: clear ? 1 : 0 },
    uJ: { value: [...joints.at, 0, 0, 0, 0, 0].slice(0, 5) },
    uJoints: { value: joints.at.length },
    uAmp: { value: joints.amp ?? 0.3 },
    uUp: { value: joints.up ? 1 : 0 },
    uFlap: { value: new Vector4(rest, far, times, along / long) },
  };
  return made(surface(clear, true), {
    key: `joint-${clear}`,
    uniforms,
    head: JOINT,
    normal: "jP = position; jointed(jP, objectNormal);",
    vertex: "transformed = jP; vBL = aBL; vBS = aBS; vBX = aBX;",
    depthVertex: "{ vec3 up = vec3(0., 1., 0.); jointed(transformed, up); }",
  });
}
