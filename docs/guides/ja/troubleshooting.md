---
title: 困ったときは
section: troubleshooting
order: 4
description: "モデルが黒い、大きすぎる、見えない、動かない、画像の色がおかしい、ページが描画し続ける、というときの対処法です。"
---

## モデルが真っ黒になる

ブロックには色だけがあり、光はありません。`HemisphereLight` と `DirectionalLight` を加えてください。つやを出すには環境マップを使います。

## モデルが大きすぎる

1単位は1スタッドです。シーンがメートル単位なら、おもちゃの大きさにするには `root` を0.01くらいに縮小します。

## `build` のあと何も見えない

`build(seconds)` は、時刻0ではブロックが一つもない状態から始まります。組み立てを始めた時点から数えた秒数を、フレームごとに `update(seconds)` に渡してください。

## 窓が暗いまま

明かりがつくのは夜だけです。

```js
import { thing } from "@johnmorrisdotca/tsumiki-bricks/three";

const shop = thing("shop");
shop.night(1);
console.log(shop.shared.uNight.value);
```

## 画像の色がおかしい

`brickPicture` は、テクスチャの色空間に従います。画像やキャンバスには `texture.colorSpace = THREE.SRGBColorSpace` を設定し、レンダーターゲットのテクスチャには `linear: true` を指定してください。

## ページが描画し続ける

何かが動いている間だけ描画してください。`digits` と `brickPicture` の `update` は、変化している間だけ `true` を返します。

```js
import { digits } from "@johnmorrisdotca/tsumiki-bricks/three";

const clock = digits("10:45", { change: 2 });
clock.set("10:46");
console.log(clock.update(0), clock.update(3)); // true false
```

## three.js が二重に読み込まれる

コンソールに three.js が複数あるという警告が出たら、バンドラーかインポートマップが `three` を2回読み込んでいます。ページとパッケージが同じ `three` を使うようにしてください。
