---
title: バンドラー、TypeScript、CDN、iframe
section: how-to
order: 2
description: "Vite や webpack、TypeScript での使い方、ビルドなしで CDN から読み込む方法、React などでの使い方、iframe での埋め込み方です。"
---

## バンドラーで使う

Vite や webpack では、特別な設定はいりません。`three` と一緒にインストールし、`@johnmorrisdotca/tsumiki-bricks/three` を読み込みます。

```sh
npm install @johnmorrisdotca/tsumiki-bricks three
```

## TypeScript で使う

型定義もパッケージに入っています。名前、色、数字のデータだけなら、`three` がなくても使えます。

```ts
import { ANIMALS, type AnimalId } from "@johnmorrisdotca/tsumiki-bricks";
import { type AnimalModel, animal } from "@johnmorrisdotca/tsumiki-bricks/three";

const sharks: AnimalId[] = ANIMALS.filter((one) => one.kind === "shark").map((one) => one.id);
const models: AnimalModel[] = sharks.map((id) => animal(id));
console.log(models.map((one) => one.long));
```

## ビルドなしで使う

インポートマップで `three` の場所を指定します。ページとパッケージが、同じ `three` を使うようになります。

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
  camera.position.set(20, 14, 32);
  camera.lookAt(0, 0, 0);
  const scene = new THREE.Scene();
  const fish = animal("clownfish");
  scene.add(new THREE.HemisphereLight("#dfeeff", "#887766", 4), fish.root);
  fish.update(0.4);
  renderer.render(scene, camera);
</script>
```

## React、Vue、Svelte、Angular の中で使う

モデルは three.js のオブジェクトなので、専用のコンポーネントはありません。シーンを用意する関数 `start(canvas)` を書き、終了用の関数を返すようにして、コンポーネントが表示されたときに呼びます。React では次のようになります。

```jsx no-check
import { useEffect, useRef } from "react";
import { start } from "./bricks.js";

export function Bricks() {
  const canvas = useRef(null);
  useEffect(() => start(canvas.current), []);
  return <canvas ref={canvas} width={480} height={320} />;
}
```

Vue では `onMounted` と `onBeforeUnmount`、Svelte では `onMount`、Angular では `afterNextRender` を使います。

## iframe で使う

埋め込み用のページは、回して見られるモデルを一つ表示します。`show` でモデルを選びます。`move=1` で動き、`night=1` で夜になります。`lang` は `en` か `ja` です。

```html
<iframe src="https://johnmorrisdotca.github.io/tsumiki-bricks/embed.html?show=tugboat&move=1"
  title="Tugboat" width="480" height="320" loading="lazy" style="border: 0"></iframe>
```
