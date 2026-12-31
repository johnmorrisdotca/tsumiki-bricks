<h1 align="center">Tsumiki Bricks <sub>積み木</sub></h1>

<p align="center"><strong>Toy bricks for three.js: jointed animals, houses, trees and boats, any picture live in bricks, and clock digits.</strong><br>
Everything is made in code, brick by brick, and can build itself before your eyes.</p>

<p align="center" lang="ja"><strong>three.jsで使えるおもちゃのブロック。関節で動く生き物、家、木、船、そのままブロックになる画面、時計の数字。</strong><br>
すべてコードで一つずつ積み上げ、組み上がるようすも見せられます。</p>

<p align="center"><a href="https://johnmorrisdotca.github.io/tsumiki-bricks/"><strong>Open the demo →</strong></a> · <a href="https://johnmorrisdotca.github.io/tsumiki-bricks/?lang=ja"><strong>デモを開く →</strong></a></p>

<p align="center"><img alt="A clownfish of orange, white and black toy bricks." src="docs/images/clownfish.jpg" width="410"> <img alt="A gold house of toy bricks with a red roof, a lamp and a garden." src="docs/images/town-house.jpg" width="410"></p>

## One minute / 1分で試す

```sh
npm install @johnmorrisdotca/tsumiki-bricks three
```

```js
import { animal, thing } from '@johnmorrisdotca/tsumiki-bricks/three';

const fish = animal('clownfish');
scene.add(fish.root);

const house = thing('town-house').build(4); // puts itself together in four seconds
scene.add(house.root);

renderer.setAnimationLoop(ms => {
  fish.update(ms / 1000);
  house.update(ms / 1000);
  renderer.render(scene, camera);
});
```

One unit is one stud: scale `root` to the size you need. A whole page is in [examples/vite](examples/vite). In the [demo](https://johnmorrisdotca.github.io/tsumiki-bricks/) you can choose a model and copy the code for React, Vue, Svelte, Angular or an iframe.

1単位がブロックの突起（スタッド）1つ分です。`root` を好きな大きさに拡大・縮小してください。ページ全体の例は [examples/vite](examples/vite) にあります。[デモ](https://johnmorrisdotca.github.io/tsumiki-bricks/?lang=ja)でモデルを選び、React、Vue、Svelte、Angular、iframe用のコードをコピーできます。

## Animals / 生き物

| Kind | `animal(id)` |
| --- | --- |
| Sea fish / 海の魚 | `clownfish` `blue-tang` `angelfish` `garibaldi` `chromis` `anthias` `fusilier` `herring` `cod` `grouper` `anglerfish` `lanternfish` |
| Sharks / サメ | `leopard-shark` `great-white` `hammerhead` `blue-shark` |
| River fish / 川や池の魚 | `archerfish` `pike` `trout` `catfish` `koi` `koi-gold` `koi-black` `castle-fish` |
| Other animals / ほかの生き物 | `sea-turtle` `manta` `eagle-ray` `jellyfish` `moon-jelly` `crab` `seahorse` `seahorse-pink` `octopus` `alligator` `manatee` `whale` `dragon` |

The bricks stay stiff and turn on hinges, in small steps like a stop-motion film. `fish.shared.uSnap.value = 0` makes them turn smoothly.

ブロックは硬いまま関節で曲がり、コマ撮りのように少しずつ動きます。`fish.shared.uSnap.value = 0` でなめらかな動きになります。

| `update(seconds, …)` | Meaning | 意味 |
| --- | --- | --- |
| `beat` | beats of the tail in a second | 1秒間に尾を振る回数 |
| `effort` | how hard it swims, 0 to 1 | 泳ぐ強さ（0〜1） |
| `bend` | how far it bends to a side, -1 to 1 | 横に曲がる量（-1〜1） |
| `spread` | how far the fins are spread, -1 to 1 | ひれの開き（-1〜1） |

Where the animal goes is up to you: move `root`. / 進む向きや場所は `root` を動かして決めます。

## Houses, trees, boats / 家、木、船

`thing(id)`: `town-house` `stepped-house` `timber-house` `shop` `tree` `fir` `palm` `blossom` `sailboat` `tugboat` `dhow` `water-taxi` `rowing-boat` `reef` `kelp`

- `build(seconds)` lets them put themselves together. / 組み上がるようすを見せます。
- `night(1)` lights windows and lamps. / 窓と街灯に明かりがつきます。
- `thing('tree', { seed: 7 })` gives another tree of the same kind. / 同じ種類の別の木になります。

<p align="center"><img alt="A dhow with a striped sail on a sea of clear plates." src="docs/images/dhow.jpg" width="410"> <img alt="A coral reef of toy bricks." src="docs/images/reef.jpg" width="410"></p>

## Build your own / 自分で作る

```js
import { Bricks, house, tree } from '@johnmorrisdotca/tsumiki-bricks/three';

const b = new Bricks({ seed: 1 });
b.ground(-12, 12, -12, 12, () => 0, () => 'green');        // stepped ground
b.put(6, 0, 6, 4, 3, 2, 'red');                            // x, y, z, then width, height, depth
b.wall(-10, 0, 9, 8, 2, () => 'white');                    // a low wall in bond
house(b, -4, 0, -6, { w: 8, d: 7, floors: 2, wall: 'sky' });
tree(b, 8, 0, -6, { kind: 'fir', high: 5 });
scene.add(b.done());
```

On the grid, places and widths count in studs and heights in plates; three plates are one stud high. Knobs under another brick are left out. `free` puts a brick anywhere, `solid` fills a shape with bricks and leaves it hollow, and `part` gives bricks that move together. Give `done({ eye })` the camera's place, and bricks far away are drawn more simply.

位置と幅は突起の数、高さは板の枚数で数えます。板3枚で高さ1です。ほかのブロックに隠れる突起は作られません。`free` は好きな位置に置き、`solid` は形を中空のブロックで埋め、`part` は一緒に動くまとまりを作ります。`done({ eye })` にカメラの位置を渡すと、遠くのブロックは簡単な形で描かれます。

## A picture in bricks / ブロックの画面

```js
import { brickPicture } from '@johnmorrisdotca/tsumiki-bricks/three';

const wall = brickPicture({ texture, across: 96, build: 4 });
scene.add(wall.root);
```

`texture` is any three.js texture: an image, a canvas, a video or another scene. Each brick takes the nearest colour there is in plastic, and equal neighbours become one longer brick. The graphics card does the work for every frame, so a film stays live. For a render target, pass `linear: true`.

`texture` には画像、キャンバス、動画、別のシーンなど、three.jsのテクスチャーなら何でも使えます。一つひとつがいちばん近いプラスチックの色になり、同じ色が並ぶと1つの長いブロックになります。計算はGPUが毎フレーム行うので、動画もそのまま動きます。レンダーターゲットには `linear: true` を指定します。

<p align="center"><img alt="Fish swimming, shown as a wall of toy bricks." src="docs/images/picture.jpg" width="410"> <img alt="The time in gold digits of toy bricks on dark plates." src="docs/images/clock.jpg" width="410"></p>

## Clock digits / 時計の数字

```js
import { digits } from '@johnmorrisdotca/tsumiki-bricks/three';

const clock = digits('10:45', { color: 'gold' });
scene.add(clock.root);
clock.set('10:46'); // only the bricks that differ are taken off and pressed on
```

`update(seconds)` gives back `true` while a change is under way, so your page can stop drawing afterwards. Every digit has a place of the same width, so the time never shifts.

`update(seconds)` は数字が変わっている間だけ `true` を返すので、終わったら描画を止められます。どの数字も同じ幅なので、時刻の位置はずれません。

## Without three.js / three.jsなしで

`@johnmorrisdotca/tsumiki-bricks` alone holds the names in English and Japanese (`ANIMALS`, `THINGS`), the colours (`COLORS`, `SHADES`) and the digits as plain data (`glyph('4')`), for menus and for drawing on a canvas.

`@johnmorrisdotca/tsumiki-bricks` だけなら、英語と日本語の名前（`ANIMALS`、`THINGS`）、色（`COLORS`、`SHADES`）、数字のデータ（`glyph('4')`）を使えます。メニューや2Dキャンバスに便利です。

## Good to know / ご注意

- Call `dispose()` when you take something away. / 取り除くときは `dispose()` を呼んでください。
- The bricks, animals, houses and figures are our own designs. This package is not affiliated with any maker of toy bricks. / ブロック、生き物、家、人形はすべて独自のデザインです。ブロック玩具のメーカーとは関係ありません。

## Licence / ライセンス

[MIT](LICENSE) © John Morris. See also [NOTICE.md](NOTICE.md). / [NOTICE.md](NOTICE.md) もご覧ください。
