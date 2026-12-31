<p align="center"><a href="https://johnmorrisdotca.github.io/tsumiki-bricks/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/thumbnail.png" alt="A clownfish, a yellow house with a red roof and a tugboat, all built from toy bricks" width="1200"></picture></a></p>

# Tsumiki Bricks <sub>積み木</sub> — toy bricks for three.js

**Animals, houses, trees and boats, brick by brick, in your own scene. / 生き物、家、木、船を、ブロックで一つずつ。自分のシーンに置けます。**

37 animals with joints, 15 ready houses, trees, boats and pieces of reef, any picture or film as a wall of bricks, and clock digits that change brick by brick. Everything is made in code, so there is no model file to load, and a set can build itself before your eyes. No dependencies; `three` is needed only for the 3D entry.

関節で動く生き物が37種類、家や木、船、サンゴ礁などのセットが15種類あります。画像や動画をそのままブロックの壁で見せたり、ブロックを付け替えて変わる時計の数字を表示したりもできます。すべてコードで作っているので、読み込むモデルのファイルはありません。組み上がるようすも見せられます。ほかのパッケージには依存しません。3Dを使うときだけ `three` が必要です。

[![CI](https://github.com/johnmorrisdotca/tsumiki-bricks/actions/workflows/ci.yml/badge.svg)](https://github.com/johnmorrisdotca/tsumiki-bricks/actions/workflows/ci.yml)
[![licence](https://img.shields.io/badge/licence-MIT-2f5d4a)](LICENSE)
![dependencies](https://img.shields.io/badge/dependencies-0-2f5d4a)
![TypeScript](https://img.shields.io/badge/TypeScript-types%20included-2f5d4a)

[Play the demo →](https://johnmorrisdotca.github.io/tsumiki-bricks/) · [Documentation](https://johnmorrisdotca.github.io/tsumiki-bricks/docs/) · [Getting started](docs/guides/getting-started.md) · [API reference](https://johnmorrisdotca.github.io/tsumiki-bricks/api.html)

<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/hero-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/hero-desk-light.webp" alt="The demo on a desk: a yellow brick house with a red roof, with a search, kinds and cards to choose a model beside it" width="640"></picture>
<em>On a desk: choose a model, turn it, and copy the code.</em>
</p>
<p align="center">
<picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/hero-phone-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/hero-phone-light.webp" alt="The demo on a phone: a clownfish of bricks with buttons to turn it, light it and let it swim" width="260"></picture>
<em>On a phone, the model comes first and its buttons follow.</em>
</p>

## In 30 seconds / 30秒で始める

```sh
npm install @johnmorrisdotca/tsumiki-bricks three
```

```js
import * as THREE from "three";
import { thing } from "@johnmorrisdotca/tsumiki-bricks/three";

const scene = new THREE.Scene();
const house = thing("town-house").build(4); // puts itself together in four seconds
scene.add(house.root);
house.update(1); // the time in seconds, for each frame
```

One unit is one stud, the round knob on a brick. Scale `root` to the size your scene needs.

1単位は、ブロックの丸い突起（スタッド）1つ分です。`root` を自分のシーンに合う大きさにしてください。

## Who it is for / こんな人に

- **three.js scenes** that want something friendly in them without a model file. / **three.js で作る人**：モデルのファイルなしで、かわいいものを置けます。
- **Games and teaching**, where a toy look says that it is safe to try. / **ゲームや教材を作る人**：おもちゃの見た目なら、気軽に試してもらえます。
- **Dashboards and wall screens**: a clock in bricks, or a camera or film shown in plastic. / **大きな画面に映す人**：ブロックの時計や、ブロックで見る動画に。
- **People who like to build**: a grid, walls in bond, slopes and knobs, all from a few calls. / **組み立てるのが好きな人**：壁や屋根も、短いコードで積めます。

## Features / できること

- Animals of stiff bricks on hinges, which bend only where a real toy could. / 硬いブロックを関節でつないだ生き物。本物のおもちゃと同じ場所だけが曲がります。
- Sets that [build themselves](#in-threejs--threejs-で使う) and light their windows at night. / 自分で組み上がり、夜は窓に明かりがつくセット。
- [Any texture as a wall of bricks](#a-film-in-bricks--ブロックで見る動画), live, in the colours that plastic has. / 画像や動画を、プラスチックの色のブロックでそのまま表示。
- [Clock digits](#a-clock--時計) in which only the bricks that differ are changed. / 違う部分のブロックだけを付け替える時計の数字。
- [`Bricks`](#bricks-of-your-own--自分で組み立てる), the grid behind it all, for sets of your own. / 自分のセットを作れる `Bricks`。
- A whole model in a few draw calls, and the same seed gives the same bricks. / モデル全体を数回の描画で表示。シードが同じなら、いつも同じ形になります。
- Names in English and Japanese. / 名前は英語と日本語の両方。

### What's in it / 入っているもの

| Kind / 種類 | Call / 呼び出し | Names / 名前 |
| --- | --- | --- |
| Sea fish / 海の魚 | `animal` | `clownfish` `blue-tang` `angelfish` `garibaldi` `chromis` `anthias` `fusilier` `herring` `cod` `grouper` `anglerfish` `lanternfish` |
| Sharks / サメ | `animal` | `leopard-shark` `great-white` `hammerhead` `blue-shark` |
| River fish / 川や池の魚 | `animal` | `archerfish` `pike` `trout` `catfish` `koi` `koi-gold` `koi-black` `castle-fish` |
| Other animals / ほかの生き物 | `animal` | `sea-turtle` `manta` `eagle-ray` `jellyfish` `moon-jelly` `crab` `seahorse` `seahorse-pink` `octopus` `alligator` `manatee` `whale` `dragon` |
| Houses / 家 | `thing` | `town-house` `stepped-house` `timber-house` `shop` |
| Trees / 木 | `thing` | `tree` `fir` `palm` `blossom` |
| Boats / 船 | `thing` | `sailboat` `tugboat` `dhow` `water-taxi` `rowing-boat` |
| Under water / 水の中 | `thing` | `reef` `kelp` |

<table>
<tr>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/night-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/night-desk-light.webp" alt="The brick house at night, with its windows and the street lamp lit" width="420"></picture><br><em>At night the windows and the lamp are lit.</em></td>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/dragon-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/dragon-desk-light.webp" alt="A long red and gold dragon of bricks, bent in waves on its hinges" width="420"></picture><br><em>A dragon, bent on its hinges.</em></td>
</tr>
<tr>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/dhow-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/dhow-desk-light.webp" alt="A dhow with a red and white striped sail on a sea of clear plates" width="420"></picture><br><em>A dhow on a sea of clear plates.</em></td>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/reef-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/reef-desk-light.webp" alt="A piece of coral reef: rocks, corals and a starfish of coloured bricks" width="420"></picture><br><em>A piece of coral reef.</em></td>
</tr>
<tr>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/picture-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/picture-desk-light.webp" alt="A wall of small bricks that shows a shark, a turtle and three fish in blue water" width="420"></picture><br><em>A live scene, shown as a wall of bricks.</em></td>
<td><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/clock-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/clock-desk-light.webp" alt="The time 10:45 in large gold brick digits on dark plates" width="420"></picture><br><em>Clock digits, pressed onto plates.</em></td>
</tr>
<tr>
<td colspan="2"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/embed-desk-dark.webp"><img src="https://raw.githubusercontent.com/johnmorrisdotca/tsumiki-bricks/main/docs/images/embed-desk-light.webp" alt="The panel that writes the code to put a model in your own page, with a preview" width="640"></picture><br><em>Pick a model and a size, and copy the code.</em></td>
</tr>
</table>

## Use it in your project / プロジェクトで使う

### Install / インストール

```sh
npm install @johnmorrisdotca/tsumiki-bricks three
pnpm add @johnmorrisdotca/tsumiki-bricks three
yarn add @johnmorrisdotca/tsumiki-bricks three
```

A page with no bundler loads it from a CDN, jsDelivr or unpkg: see [From a CDN](#from-a-cdn--cdn-から使う).

バンドラーを使わないページでは、CDN（jsDelivr か unpkg）から読み込みます。[CDN から使う](#from-a-cdn--cdn-から使う)をご覧ください。

### Install under another name / 別の名前でインストールする

```sh
npm install bricks@npm:@johnmorrisdotca/tsumiki-bricks
```

```ts no-check
import { animal } from "bricks/three";
```

### In three.js / three.js で使う

Every model has a `root` to put in your scene, `update(seconds)` for each frame and `dispose()` for when you take it away. You decide where an animal goes: move `root`.

どのモデルにも、シーンに入れる `root`、毎フレーム呼ぶ `update(seconds)`、片づけるときの `dispose()` があります。生き物の位置や向きは、`root` を動かして決めます。

```js
import * as THREE from "three";
import { animal, thing } from "@johnmorrisdotca/tsumiki-bricks/three";

const scene = new THREE.Scene();
const fish = animal("clownfish");
const boat = thing("tugboat").build(4);
scene.add(fish.root, boat.root);

function frame(ms) {
  fish.root.position.x = (ms / 500) % 40;
  fish.update(ms / 1000, { beat: 1.2, bend: 0.2 });
  boat.update(ms / 1000);
  boat.night(1); // from 0, day, to 1, night
}
frame(500);
```

| `update(seconds, …)` | Meaning / 意味 |
| --- | --- |
| `beat` | beats of the tail in a second / 1秒間に尾を振る回数 |
| `effort` | how hard it swims, 0 to 1 / 泳ぐ強さ（0〜1） |
| `bend` | how far it bends to a side, -1 to 1 / 横に曲がる量（-1〜1） |
| `spread` | how far the fins are spread, -1 to 1 / ひれの開き（-1〜1） |

### From a CDN / CDN から使う

An import map makes the page and the package share one copy of `three`.

インポートマップを使うと、ページとパッケージが同じ `three` を使います。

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
  camera.position.set(24, 16, 40);
  camera.lookAt(0, 0, 0);
  const scene = new THREE.Scene();
  const fish = animal("clownfish");
  scene.add(new THREE.HemisphereLight("#dfeeff", "#887766", 4), fish.root);
  renderer.setAnimationLoop((ms) => {
    fish.update(ms / 1000);
    renderer.render(scene, camera);
  });
</script>
```

### With a bundler and TypeScript / バンドラーと TypeScript

Vite and webpack need nothing special, and the types come with the package. There is no element or framework component, because a model is a three.js object: React, Vue, Svelte and Angular call the same code when their own component appears. The [guide](https://johnmorrisdotca.github.io/tsumiki-bricks/docs/guides/pages-and-bundlers.html) shows how.

Vite や webpack では特別な設定はいりません。型定義も入っています。モデルは three.js のオブジェクトなので、カスタム要素やフレームワーク用の部品はありません。React、Vue、Svelte、Angular では、コンポーネントが表示されたときに同じコードを呼び出します。やり方は[ガイド](https://johnmorrisdotca.github.io/tsumiki-bricks/docs/ja/guides/pages-and-bundlers.html)にあります。

### In an iframe / iframe で使う

```html
<iframe src="https://johnmorrisdotca.github.io/tsumiki-bricks/embed.html?show=tugboat&move=1" title="Tugboat of toy bricks"
  width="480" height="320" loading="lazy" style="border: 0"></iframe>
```

The address takes `show`, `move=1`, `night=1` and `lang`.

アドレスには `show`、`move=1`、`night=1`、`lang` を指定できます。

## Examples / 使用例

Whole pages that run are in [examples/](examples). / そのまま動くページは [examples/](examples) にあります。

### Bricks of your own / 自分で組み立てる

Places and widths count in studs and heights in plates; three plates are one stud high.

位置と幅は突起の数、高さは薄い板の枚数で数えます。板3枚で高さ1です。

```js
import { Bricks, house, tree } from "@johnmorrisdotca/tsumiki-bricks/three";

const set = new Bricks({ seed: 1 });
set.ground(-12, 12, -12, 12, () => 0, () => "green"); // ground, in steps if you like
set.put(6, 0, 6, 4, 3, 2, "red"); // x, y, z, then width, height, depth
set.wall(-10, 0, 9, 8, 2, () => "white"); // a low wall in bond
house(set, -4, 0, -6, { w: 8, d: 7, floors: 2, wall: "sky" });
tree(set, 8, 0, -6, { kind: "fir", high: 5 });
set.done();
console.log(set.root.children.length); // a few meshes for all bricks
```

### A shape filled with bricks / 形をブロックで埋める

```js
import { Bricks } from "@johnmorrisdotca/tsumiki-bricks/three";

const ball = new Bricks().solid({ x: [-6, 6], y: [-18, 18], z: [-6, 6] }, (x, y, z) =>
  Math.hypot(x + 0.5, (y + 1.5) / 3, z + 0.5) < 5.6 ? "coral" : null,
);
console.log(ball.recs.length); // hollow: only what can be seen
```

### A film in bricks / ブロックで見る動画

`texture` is any three.js texture: an image, a canvas, a video or another scene. For a render target, pass `linear: true`.

`texture` には、画像、キャンバス、動画、別のシーンなど、three.js のテクスチャなら何でも使えます。レンダーターゲットには `linear: true` を指定します。

```js
import { DataTexture } from "three";
import { brickPicture } from "@johnmorrisdotca/tsumiki-bricks/three";

const texture = new DataTexture(new Uint8Array([196, 25, 15, 255, 15, 86, 184, 255]), 2, 1);
texture.needsUpdate = true;
const wall = brickPicture({ texture, across: 48, build: 4 });
wall.update(0); // call it for each frame while it builds itself
```

### A clock / 時計

`update` returns `true` while a change is under way, so a page can stop drawing afterwards. Every digit has the same width, so the time never shifts.

`update` は数字が変わっている間だけ `true` を返すので、終わったら描画を止められます。どの数字も同じ幅で、時刻の位置はずれません。

```js
import { digits } from "@johnmorrisdotca/tsumiki-bricks/three";

const clock = digits("10:45", { color: "gold" });
clock.update(0);
clock.set("10:46"); // only the bricks that differ are taken off and pressed on
console.log(clock.update(0.1)); // true
```

### Another tree of the same kind / 同じ種類の別の木

```js
import { thing } from "@johnmorrisdotca/tsumiki-bricks/three";

const wood = [1, 2, 3].map((seed) => thing("tree", { seed }));
wood.forEach((one, i) => one.root.position.setX(i * 14));
console.log(wood.length);
```

### Smooth joints / なめらかな動き

Animals move in small steps, as in a stop-motion film. This makes them smooth.

生き物は、コマ撮りのように少しずつ動きます。こうするとなめらかになります。

```js
import { animal } from "@johnmorrisdotca/tsumiki-bricks/three";

const whale = animal("whale");
whale.shared.uSnap.value = 0;
whale.update(0.5);
```

### Names for a menu, without three.js / three.js なしで名前を使う

```js
import { ANIMALS, COLORS, glyph } from "@johnmorrisdotca/tsumiki-bricks";

for (const { id, name, nameJa } of ANIMALS) console.log(id, name, nameJa);
console.log(Object.keys(COLORS).length, glyph("4").bricks.length);
```

## API

| Import / 読み込み元 | What it holds / 内容 |
| --- | --- |
| `@johnmorrisdotca/tsumiki-bricks` | Names, colours and digits as plain data / 名前、色、数字のデータ |
| `@johnmorrisdotca/tsumiki-bricks/three` | Bricks, models, pictures and clocks / ブロック、モデル、画像の壁、時計 |

| Call / 呼び出し | What it does / はたらき |
| --- | --- |
| `animal(id)` | An animal with joints / 関節で動く生き物 |
| `thing(id, options)` | A finished set / できあがったセット |
| `new Bricks(options)` | The grid for sets of your own / 自分で組み立てるための土台 |
| `brickPicture(options)` | A texture as a wall of bricks / テクスチャを映すブロックの壁 |
| `digits(text, options)` | Numbers for a clock / 時計の数字 |
| `glyph(character)` | One digit as data / 数字1文字分のデータ |

The [full reference](https://johnmorrisdotca.github.io/tsumiki-bricks/api.html) has every export. / すべてのエクスポートは [API の一覧](https://johnmorrisdotca.github.io/tsumiki-bricks/api.html)（英語）にあります。

## Theming / 見た目の調整

`COLORS` names 32 colours of plastic, and wherever a colour is taken, any hex colour works too. The light is your scene's own: a warm sun, a soft sky and an environment map bring out the shine. The demo's sky is the page's own CSS, light or dark.

`COLORS` に、プラスチックの色が32色あります。色を指定するところには、16進数の色も使えます。光は自分のシーンのものを使います。暖かい太陽の光とやわらかい空の光、環境マップがあると、つやがきれいに出ます。デモの空の色はページの CSS で決めていて、ライト表示とダーク表示があります。

## Limits / できないこと

- An animal has five joints at most and bends only there. / 生き物の関節は5つまでで、そこだけが曲がります。
- There is no physics: bricks do not fall, and nothing checks that a set of yours would hold together. / 物理演算はありません。ブロックは落ちませんし、自分で作ったセットが本当に組めるかどうかも確かめません。
- The digits are `0` to `9`, `:` and `-`. / 使える文字は `0`〜`9`、`:`、`-` です。
- It has been tried with software graphics in Chromium, on a desk and a phone size. Real phones have not been measured yet. / Chromium のソフトウェア描画で、パソコンとスマートフォンの画面サイズを確認しました。実際のスマートフォンでの速さは、まだ測っていません。

## Accessibility / アクセシビリティ

A screen reader cannot read a canvas, so give yours a label; `name` and `nameJa` are there for it. In the demo, every choice is a button that works from the keyboard, the 3D view takes the arrow keys, and nothing moves for people who ask their system for less movement until they press Move. Each tab is checked with axe at the width of a desk and a phone.

キャンバスの中身はスクリーンリーダーに伝わらないので、ラベルを付けてください。`name` と `nameJa` が使えます。デモの選択肢はすべて、キーボードで操作できるボタンです。3Dの表示は矢印キーで動かせます。端末の設定で動きを減らしている人には、「動かす」を押すまで何も動きません。どのタブも、パソコンとスマートフォンの幅で axe を使って確認しています。

## Browser support / 対応ブラウザー

Any current browser with WebGL 2, and `three` 0.170 or later. The names, colours and digits also work in Node 22 or later.

WebGL 2 に対応した最近のブラウザーと、`three` 0.170 以上で動きます。名前、色、数字のデータは Node 22 以上でも使えます。

## Languages / 言語

Names come in English and Japanese. The demo and the guides switch between the two; add `?lang=ja` to an address.

名前は英語と日本語があります。デモとガイドは切り替えられます。アドレスに `?lang=ja` を付けると、日本語で表示します。

## Roadmap / 今後の予定

More animals and sets, and letters beside the digits. What goes in is always a design of our own.

生き物とセットを増やし、数字のほかに文字も加える予定です。入れるのは、いつも独自のデザインだけです。

## Architecture / 構成

`src/build.ts` is the grid, and `src/shapes.ts` has the few parts that everything is made of, so a model of a thousand bricks is a few draw calls. `src/town.ts`, `src/boats.ts` and `src/garden.ts` build sets on the grid, `src/animal.ts` puts bricks on joints, and `src/plastic.ts` is the look of the plastic. `demo/` is the page and `scripts/` builds it. [How the bricks are made](https://johnmorrisdotca.github.io/tsumiki-bricks/docs/guides/how-it-is-made.html) says more.

`src/build.ts` が土台、`src/shapes.ts` がすべてのもとになる数種類の部品です。部品が少ないので、千個のブロックでも数回の描画で済みます。`src/town.ts`、`src/boats.ts`、`src/garden.ts` がその上にセットを組み、`src/animal.ts` がブロックを関節につなぎ、`src/plastic.ts` がプラスチックの見た目を作ります。`demo/` はページで、`scripts/` がそれを作ります。くわしくは[ブロックの仕組み](https://johnmorrisdotca.github.io/tsumiki-bricks/docs/ja/guides/how-it-is-made.html)をご覧ください。

<a name="the-name"></a>

## The name / 名前

積み木 (*tsumiki*) are the wooden building blocks that Japanese children play with. The word means "piled-up wood".

「積み木」は、積み重ねて遊ぶ木のおもちゃのことです。

## Where it comes from, and where it is used / 由来と使われている場所

Every brick, animal, house, boat and figure is our own design, made in code. The bricks have measures of their own: a brick is as tall as it is wide, and its knob is low, broad and dished. No model, texture or photograph from elsewhere is in the package. It is not affiliated with any maker of toy bricks. [NOTICE.md](NOTICE.md) says the same in full.

ブロック、生き物、家、船、人形はすべて独自のデザインで、コードで作っています。ブロックの寸法も独自のもので、高さと幅が同じで、突起は低くて広く、中央がくぼんでいます。よそのモデル、テクスチャ、写真は入っていません。ブロック玩具のメーカーとは関係ありません。くわしくは [NOTICE.md](NOTICE.md)（英語）にあります。

### Used by / 利用例

Nothing yet. / まだありません。

### The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Tsumiki Bricks is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Tsumiki Bricks は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

| Name / 名前 | Description / 説明 | Version | Downloads<br>last month |
| :-- | :-- | :-- | --: |
| **Drawings / 図とイラスト** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/chizu.webp" width="40" align="middle" alt=""> **[Chizu](https://github.com/johnmorrisdotca/chizu)** 地図 | Maps of the world and its regions<br>世界と各地域の地図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chizu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chizu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dougu-sports.webp" width="40" align="middle" alt=""> **[Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports)** 道具 | Sports emblems and gear as SVG<br>SVG のスポーツのエンブレムと用具 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dougu-sports-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dougu-sports-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/fuda-cards.webp" width="40" align="middle" alt=""> **[Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards)** 札 | Frames for collectible cards<br>コレクション用のカード枠 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fuda-cards-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fuda-cards-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/fune-ships.webp" width="40" align="middle" alt=""> **[Fune Ships](https://github.com/johnmorrisdotca/fune-ships)** 船 | Real ships in 3D<br>3Dの本物の船 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fune-ships-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/fune-ships-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hako-devices.webp" width="40" align="middle" alt=""> **[Hako Devices](https://github.com/johnmorrisdotca/hako-devices)** 箱 | Computer, phone and console drawings<br>コンピューター、携帯電話、ゲーム機の図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hako-devices-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hako-devices-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hata.webp" width="40" align="middle" alt=""> **[Hata](https://github.com/johnmorrisdotca/hata)** 旗 | Flags as SVG<br>SVG の旗 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hata-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hata-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hito-people.webp" width="40" align="middle" alt=""> **[Hito People](https://github.com/johnmorrisdotca/hito-people)** 人 | Moving 3D people, crowds, swimmers and divers. Not on npm yet.<br>動く3Dの人、群衆、泳ぐ人、ダイバー。npm ではまだ公開していません。 |  |  |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/ikimono-animals.webp" width="40" align="middle" alt=""> **[Ikimono Animals](https://github.com/johnmorrisdotca/ikimono-animals)** 生き物 | Animals in 3D that move. Not on npm yet.<br>3Dで動く生き物。npm ではまだ公開していません。 |  |  |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kamon-crests.webp" width="40" align="middle" alt=""> **[Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests)** 家紋 | Japanese family crests as SVG<br>日本の家紋を SVG で | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-crests-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-crests-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/koyomi-calendars.webp" width="40" align="middle" alt=""> **[Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars)** 暦 | Calendar icons and calendars as SVG<br>SVG のカレンダーアイコンと月間カレンダー | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/koyomi-calendars-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/koyomi-calendars-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kyogijo-stadiums.webp" width="40" align="middle" alt=""> **[Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums)** 競技場 | Sports venues drawn to scale<br>縮尺どおりに描いた競技場 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyogijo-stadiums-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyogijo-stadiums-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/senshu-jerseys.webp" width="40" align="middle" alt=""> **[Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys)** 選手 | Sports jerseys and kits as SVG<br>SVG のスポーツ用ジャージとユニフォーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/senshu-jerseys-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/senshu-jerseys-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/taisen-brackets.webp" width="40" align="middle" alt=""> **[Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets)** 対戦 | Tournament brackets as SVG<br>SVG のトーナメント表 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/taisen-brackets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/taisen-brackets-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tatemono-towers.webp" width="40" align="middle" alt=""> **[Tatemono Towers](https://github.com/johnmorrisdotca/tatemono-towers)** 建物 | Towers and buildings drawn to scale<br>縮尺どおりに描いた塔や建物 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tatemono-towers-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tatemono-towers-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tsumiki-bricks.webp" width="40" align="middle" alt=""> **[Tsumiki Bricks](https://github.com/johnmorrisdotca/tsumiki-bricks)** 積み木 | Animals, houses and pictures in toy bricks. Not on npm yet.<br>おもちゃのブロックの動物、家、絵。npm ではまだ公開していません。 |  |  |
| **Games / ゲーム** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/domino.webp" width="40" align="middle" alt=""> **[Domino](https://github.com/johnmorrisdotca/domino)** ドミノ | Dominoes and Mexican Train<br>ドミノとメキシカントレイン | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/domino-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/domino-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/gunjin.webp" width="40" align="middle" alt=""> **[Gunjin](https://github.com/johnmorrisdotca/gunjin)** 軍人 | Hidden-rank strategy games<br>駒の階級を隠して遊ぶ戦略ゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/gunjin-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/gunjin-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hitotsu.webp" width="40" align="middle" alt=""> **[Hitotsu](https://github.com/johnmorrisdotca/hitotsu)** 一つ | A coloured-card shedding game<br>色つきのカードを出し切るゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hitotsu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hitotsu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/houseki.webp" width="40" align="middle" alt=""> **[Houseki](https://github.com/johnmorrisdotca/houseki)** 宝石 | Gem matching puzzles<br>宝石をそろえるパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/houseki-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/houseki-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jarajara.webp" width="40" align="middle" alt=""> **[Jarajara](https://github.com/johnmorrisdotca/jarajara)** ジャラジャラ | Mahjong tiles as SVG<br>SVG の麻雀牌 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jarajara-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jarajara-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jirai.webp" width="40" align="middle" alt=""> **[Jirai](https://github.com/johnmorrisdotca/jirai)** 地雷 | Minesweeper with no guessing<br>当てずっぽうに頼らず解けるマインスイーパー | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jirai-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jirai-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/karakuri.webp" width="40" align="middle" alt=""> **[Karakuri](https://github.com/johnmorrisdotca/karakuri)** からくり | Eight hyper-casual puzzles<br>手軽に遊べる8種類のパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/karakuri-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/karakuri-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kazu.webp" width="40" align="middle" alt=""> **[Kazu](https://github.com/johnmorrisdotca/kazu)** 数 | Sudoku and other number puzzles<br>ナンプレなどの数字パズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kazu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kazu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/korokoro.webp" width="40" align="middle" alt=""> **[Korokoro](https://github.com/johnmorrisdotca/korokoro)** コロコロ | Dice and their odds<br>ダイスと出目の確率 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korokoro-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korokoro-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kumimoji.webp" width="40" align="middle" alt=""> **[Kumimoji](https://github.com/johnmorrisdotca/kumimoji)** 組み文字 | A fast crossword tile game<br>文字タイルをクロスワードのように並べて速さを競うゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kumimoji-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kumimoji-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kyuubu.webp" width="40" align="middle" alt=""> **[Kyuubu](https://github.com/johnmorrisdotca/kyuubu)** キューブ | A cube puzzle, 2×2 to 7×7<br>回して遊ぶキューブパズル（2×2〜7×7） | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyuubu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kyuubu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/meikyuu.webp" width="40" align="middle" alt=""> **[Meikyuu](https://github.com/johnmorrisdotca/meikyuu)** 迷宮 | Mazes on grids of many shapes<br>さまざまな形のマスで作る迷路 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meikyuu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meikyuu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/narabe.webp" width="40" align="middle" alt=""> **[Narabe](https://github.com/johnmorrisdotca/narabe)** 並べ | Abstract board games on one engine<br>一つのエンジンで動くアブストラクトゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/narabe-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/narabe-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/sugoroku.webp" width="40" align="middle" alt=""> **[Sugoroku](https://github.com/johnmorrisdotca/sugoroku)** 双六 | Backgammon and its variants<br>バックギャモンとその派生ルール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sugoroku-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sugoroku-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/suido.webp" width="40" align="middle" alt=""> **[Suido](https://github.com/johnmorrisdotca/suido)** 水道 | A pipe puzzle<br>パイプをつなぐパズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/suido-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/suido-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tenka.webp" width="40" align="middle" alt=""> **[Tenka](https://github.com/johnmorrisdotca/tenka)** 天下 | A conquest game on a real map<br>実際の地図で遊ぶ征服ゲーム | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tenka-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tenka-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tobiishi.webp" width="40" align="middle" alt=""> **[Tobiishi](https://github.com/johnmorrisdotca/tobiishi)** 飛び石 | Peg solitaire<br>ペグ・ソリティア | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tobiishi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tobiishi-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/toranpu.webp" width="40" align="middle" alt=""> **[Toranpu](https://github.com/johnmorrisdotca/toranpu)** トランプ | Playing cards and solitaire<br>トランプとソリティア | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/toranpu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/toranpu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tsunagi.webp" width="40" align="middle" alt=""> **[Tsunagi](https://github.com/johnmorrisdotca/tsunagi)** 繋ぎ | A connect-the-pairs puzzle<br>線をつなぐ論理パズル | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tsunagi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tsunagi-d.svg) |
| **Look-ups / 辞典・データ** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/bushu.webp" width="40" align="middle" alt=""> **[Bushu](https://github.com/johnmorrisdotca/bushu)** 部首 | Find a kanji by its parts<br>漢字を部品から探す | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/bushu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/bushu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/darekana.webp" width="40" align="middle" alt=""> **[Darekana](https://github.com/johnmorrisdotca/darekana)** 誰かな | Japanese family names looked up<br>日本の名字を調べる | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/darekana-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/darekana-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/jisho.webp" width="40" align="middle" alt=""> **[Jisho](https://github.com/johnmorrisdotca/jisho)** 辞書 | Japanese words and kanji<br>日本語の単語と漢字 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jisho-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/jisho-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kinshu.webp" width="40" align="middle" alt=""> **[Kinshu](https://github.com/johnmorrisdotca/kinshu)** 金種 | Currencies, cash and exchange rates<br>通貨、現金、為替レート | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kinshu-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kinshu-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kotoba.webp" width="40" align="middle" alt=""> **[Kotoba](https://github.com/johnmorrisdotca/kotoba)** 言葉 | Word lists and word-game rules<br>単語リストとことば遊びのルール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kotoba-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kotoba-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kuni.webp" width="40" align="middle" alt=""> **[Kuni](https://github.com/johnmorrisdotca/kuni)** 国 | Countries and their regions<br>世界の国と行政区画 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kuni-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kuni-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/meigen-sports.webp" width="40" align="middle" alt=""> **[Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports)** 名言 | Sports quotations and history<br>スポーツの名言と歴史 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meigen-sports-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/meigen-sports-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/nanori.webp" width="40" align="middle" alt=""> **[Nanori](https://github.com/johnmorrisdotca/nanori)** 名乗り | Japanese names for test data<br>テストデータ用の日本人の名前 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/nanori-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/nanori-d.svg) |
| **Text tools / テキストツール** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/address-plus.webp" width="40" align="middle" alt=""> **[Address Plus](https://github.com/johnmorrisdotca/address-plus)** アドレスプラス | Address parsing and formatting<br>住所の解析と整形 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/address-plus-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/address-plus-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dokokana.webp" width="40" align="middle" alt=""> **[Dokokana](https://github.com/johnmorrisdotca/dokokana)** どこかな | Japanese name search<br>日本人の名前の検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dokokana-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dokokana-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hikidashi.webp" width="40" align="middle" alt=""> **[Hikidashi](https://github.com/johnmorrisdotca/hikidashi)** 引き出し | Tools for Japanese text<br>日本語の文章に使える小さなツール | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hikidashi-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hikidashi-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kirimoji.webp" width="40" align="middle" alt=""> **[Kirimoji](https://github.com/johnmorrisdotca/kirimoji)** 切り文字 | A Japanese word splitter, with readings<br>日本語の文章の分かち書きと読み | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kirimoji-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kirimoji-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/korasiku.webp" width="40" align="middle" alt=""> **[Korasiku](https://github.com/johnmorrisdotca/korasiku)** コラシック | Many terms found in a text at once<br>文章の中の多くの語をまとめて検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korasiku-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/korasiku-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/ludishtein.webp" width="40" align="middle" alt=""> **[Ludishtein](https://github.com/johnmorrisdotca/ludishtein)** ルーディシュタイン | The closest word in a list<br>いちばん近い単語の検索 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/ludishtein-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/ludishtein-d.svg) |
| **Developer tools / 開発ツール** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/rest-in-pieces.webp" width="40" align="middle" alt=""> **[REST in Pieces](https://github.com/spxis/rest-in-pieces)** レスト・イン・ピーシーズ | Seeded test data and REST APIs<br>シード値で再現できるテストデータと REST API | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/rest-in-pieces-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/rest-in-pieces-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/sumilabu-client.webp" width="40" align="middle" alt=""> **[SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client)** スミラブ・クライアント | A ticket and telemetry client<br>チケットとテレメトリーのクライアント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sumilabu-client-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/sumilabu-client-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/tane.webp" width="40" align="middle" alt=""> **[Tane](https://github.com/johnmorrisdotca/tane)** 種 | Seeded random numbers<br>シード値で再現できる乱数 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tane-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/tane-d.svg) |
| **Fonts / フォント** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/asanova.webp" width="40" align="middle" alt=""> **[Asanova](https://github.com/johnmorrisdotca/asanova)** アサノヴァ | A single-case Latin and kana display font<br>欧文大文字とかなの見出し用書体 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/asanova-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/asanova-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/dotastra.webp" width="40" align="middle" alt=""> **[Dotastra](https://github.com/johnmorrisdotca/dotastra)** ドタストラ | An alphabet of bars and dots<br>棒と点だけのアルファベットのフォント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dotastra-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/dotastra-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/kamon-font.webp" width="40" align="middle" alt=""> **[Kamon Font](https://github.com/johnmorrisdotca/kamon-font)** 家紋フォント | Japanese family crests as a font<br>日本の家紋を収録したフォント | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-font-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/kamon-font-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/michroma-jp.webp" width="40" align="middle" alt=""> **[Microma JP](https://github.com/johnmorrisdotca/michroma-jp)** ミクロマ | A wide Latin and kana display font<br>横長の欧文・かなの見出し用書体 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/michroma-jp-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/michroma-jp-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/moji-editor.webp" width="40" align="middle" alt=""> **[Moji Editor](https://github.com/johnmorrisdotca/moji-editor)** 文字エディター | An open-source glyph editor<br>フォントの字形を描くオープンソースのエディター | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/moji-editor-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/moji-editor-d.svg) |
| **Space Program X** | | | |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/chikyu-earth.webp" width="40" align="middle" alt=""> **[Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth)** 地球 | A line-drawn globe<br>線画の地球儀 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chikyu-earth-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/chikyu-earth-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/hoshi-stars.webp" width="40" align="middle" alt=""> **[Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars)** 星 | Stars, constellations and sky maps<br>恒星、星座、星図 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hoshi-stars-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/hoshi-stars-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/uchusen-rockets.webp" width="40" align="middle" alt=""> **[Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets)** 宇宙船 | Rocket drawings and 3D views<br>ロケットの図と3D表示 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/uchusen-rockets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/uchusen-rockets-d.svg) |
| <img src="https://johnmorrisdotca.github.io/kazoku-ui/cards/wakusei-planets.webp" width="40" align="middle" alt=""> **[Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets)** 惑星 | The Sun, planets and moons<br>太陽、惑星、衛星 | ![version](https://johnmorrisdotca.github.io/kazoku-ui/numbers/wakusei-planets-v.svg) | ![downloads](https://johnmorrisdotca.github.io/kazoku-ui/numbers/wakusei-planets-d.svg) |

**This package is Tsumiki Bricks.** All the demos share one header and footer and link to each other.

**このパッケージは Tsumiki Bricks です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Development / 開発

```sh no-run
pnpm install
pnpm site && pnpm preview   # http://127.0.0.1:8575/
pnpm check                  # lint, types, examples, tests and the README
pnpm test:demo              # the demo in a browser
```

## Contributing / 参加する

Bug reports and ideas are welcome in the [issues](https://github.com/johnmorrisdotca/tsumiki-bricks/issues); [CONTRIBUTING.md](CONTRIBUTING.md) has the rules of the code.

不具合の報告やアイデアは [issues](https://github.com/johnmorrisdotca/tsumiki-bricks/issues) へどうぞ。コードの決まりは [CONTRIBUTING.md](CONTRIBUTING.md)（英語）にあります。

## Changes / 変更履歴

What changed in each version is in [CHANGELOG.md](CHANGELOG.md). / 各バージョンの変更点は [CHANGELOG.md](CHANGELOG.md) にあります。

## Licence / ライセンス

[MIT](LICENSE) © John Morris. See also [NOTICE.md](NOTICE.md). / [NOTICE.md](NOTICE.md) もご覧ください。
