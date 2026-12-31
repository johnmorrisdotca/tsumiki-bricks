// The code that the page offers to copy.
import { isAnimalId, isThingId } from "../src/index.ts";
import { address, type Choice } from "./choice.ts";
import { type Language, modelNamed, SITE } from "./words.ts";

const NAME = "@johnmorrisdotca/tsumiki-bricks";
const THREE = "0.186.1";

interface Parts {
  /** What to import. */
  name: string;
  /** How to make it. */
  make: string;
  /** What a frame does. */
  frame: string;
  /** Where the camera stands, in studs. */
  from: string;
}
function parts({ show, night }: Choice): Parts {
  const frame = "model.update(ms / 1000);";
  if (isAnimalId(show)) return { name: "animal", make: `const model = animal("${show}");`, frame, from: "24, 16, 40" };
  if (isThingId(show))
    return {
      name: "thing",
      make: `const model = thing("${show}");${night ? "\nmodel.night(1); // windows and lamps are lit" : ""}`,
      frame,
      from: "34, 26, 58",
    };
  if (show === "clock")
    return {
      name: "digits",
      make: 'const model = digits("10:45", { color: "gold" });',
      frame: `model.set(new Date().toTimeString().slice(0, 5));\n  ${frame}`,
      from: "0, 0, 76",
    };
  return {
    name: "brickPicture",
    make: 'const texture = new THREE.TextureLoader().load("picture.jpg"); // or a VideoTexture\ntexture.colorSpace = THREE.SRGBColorSpace;\nconst model = brickPicture({ texture, across: 96, build: 4 });',
    frame,
    from: "0, 0, 150",
  };
}

/** The shortest way to have the model, for the page's own code box. */
export function importLine(choice: Choice): string {
  const { name, make } = parts(choice);
  const three = name === "brickPicture" ? 'import * as THREE from "three";\n' : "";
  return `${three}import { ${name} } from "${NAME}/three";\n\n${make}\nscene.add(model.root); // one unit is one stud`;
}

/** The call by itself, as the details name it. */
export const callOf = (choice: Choice): string =>
  /= ((?:animal|thing|digits|brickPicture)\(.*\));/.exec(parts(choice).make)?.[1] ?? "";

function scene(choice: Choice): string {
  const { name, make, frame, from } = parts(choice);
  return `import * as THREE from "three";
import { ${name} } from "${NAME}/three";

const canvas = document.getElementById("bricks");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const camera = new THREE.PerspectiveCamera(30, canvas.width / canvas.height, 1, 600);
camera.position.set(${from}); // one unit is one stud
camera.lookAt(0, ${name === "thing" ? 6 : 0}, 0);
const sun = new THREE.DirectionalLight("#fff3de", 3);
sun.position.set(2, 4, 3);
const scene = new THREE.Scene();
scene.add(sun, new THREE.HemisphereLight("#dfeeff", "#887766", 2));
${make}
scene.add(model.root);
renderer.setAnimationLoop((ms) => {
  ${frame}
  renderer.render(scene, camera);
});`;
}

/** The code of one tab of the panel, for the model on show. `size` is the width in pixels. */
export function embedCode(kind: string, choice: Choice, size: number, version: string, language: Language): string {
  const area = `width="${size}" height="${Math.round(size * 0.66)}"`;
  if (kind === "iframe")
    return `<iframe src="${SITE}embed.html?${address(choice).replaceAll("&", "&amp;")}&amp;lang=${language}"\n  title="${modelNamed(choice.show).name[language]}" ${area} loading="lazy" style="border: 0"></iframe>`;
  if (kind === "module") return `// for a page with <canvas id="bricks" ${area}></canvas>\n${scene(choice)}`;
  const cdn = "https://cdn.jsdelivr.net/npm";
  const map = {
    imports: {
      three: `${cdn}/three@${THREE}/build/three.module.js`,
      [`${NAME}/three`]: `${cdn}/${NAME}@${version}/dist/three.js`,
    },
  };
  return `<canvas id="bricks" ${area}></canvas>\n<script type="importmap">\n${JSON.stringify(map, null, 2)}\n</script>\n<script type="module">\n${scene(choice)}\n</script>`;
}
