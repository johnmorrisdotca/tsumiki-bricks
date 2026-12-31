---
title: はじめに
section: tutorial
order: 1
description: "おもちゃのブロックの家を three.js のシーンに置き、ひとりでに組み立てさせ、泳ぐ魚を加えます。"
---

Tsumiki Bricks は、three.js で使えるおもちゃのブロックです。関節で動く生き物が37種類、家、木、船、サンゴ礁などが15種類あり、好きな画像を映すブロックの壁や、時計の数字も作れます。すべてコードで作るので、モデルのファイルを読み込む必要はありません。

```sh
npm install @johnmorrisdotca/tsumiki-bricks three
```

## ひとりでに組み上がる家

`thing` は、できあがったモデルを返します。`root` は three.js のふつうの Group です。

```js
import * as THREE from "three";
import { thing } from "@johnmorrisdotca/tsumiki-bricks/three";

const scene = new THREE.Scene();
scene.add(new THREE.HemisphereLight("#dfeeff", "#887766", 2), new THREE.DirectionalLight("#fff3de", 3));

const house = thing("town-house").build(4); // 4秒かけて一つずつ積み上がる
scene.add(house.root);
house.update(1); // フレームごとに、秒単位の時刻を渡す
console.log(scene.children.length);
```

1単位は、ブロックの上の丸い突起（スタッド）1つ分です。家の幅は20スタッドほどなので、`root` をシーンに合う大きさに拡大・縮小してください。

## 泳ぐ魚

`animal` は、頭が +x を向いた生き物を返します。`update` で、その時刻の姿勢になります。どこへ進むかは自分で決めます。

```js
import { animal } from "@johnmorrisdotca/tsumiki-bricks/three";

const fish = animal("clownfish");
fish.root.scale.setScalar(0.1); // 10スタッドで1単位
for (let second = 0; second < 3; second++) {
  fish.root.position.x = second * 2; // 好きな場所へ動かす
  fish.update(second, { beat: 1.2, bend: 0.2 });
}
console.log(fish.long * 0.1);
```

ブロックは硬いまま関節で曲がり、コマ撮りのように少しずつ動きます。なめらかに動かすには、`fish.shared.uSnap.value` を 0 にします。

## 自分で組み立てる

`Bricks` は、すべてのモデルの土台になっている方眼です。位置と幅はスタッドの数、高さは板の枚数で数えます。板3枚で1スタッドの高さです。

```js
import { Bricks, house, tree } from "@johnmorrisdotca/tsumiki-bricks/three";

const set = new Bricks({ seed: 1 });
set.ground(-12, 12, -12, 12, () => 0, () => "green");
set.put(6, 0, 6, 4, 3, 2, "red"); // x, y, z, そのあとに幅、高さ、奥行き
set.wall(-10, 0, 9, 8, 2, () => "white");
house(set, -4, 0, -6, { w: 8, d: 7, floors: 2, wall: "sky" });
tree(set, 8, 0, -6, { kind: "fir", high: 5 });
set.done();
console.log(set.root.children.length); // すべてのブロックが数個のメッシュにまとまる
```

## 使い終わったら

取り除くものには `dispose()` を呼んでください。シーンから外れ、形とマテリアルも解放されます。
