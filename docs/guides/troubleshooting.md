---
title: Troubleshooting
section: troubleshooting
order: 4
description: "A model that is black, too large, invisible or still, a picture with wrong colours, and a page that never rests."
---

## The model is black

Bricks have colours and no light of their own. Add a `HemisphereLight` and a `DirectionalLight`, or an environment map for shine.

## The model is far too large

One unit is one stud. If your scene counts in metres, scale `root` to about 0.01 for the size of a toy, or to what you like.

## Nothing shows after `build`

`build(seconds)` starts at the time 0 with no bricks at all. Call `update(seconds)` for each frame, counted from the moment at which it should begin.

## Windows stay dark

They are lit only at night.

```js
import { thing } from "@johnmorrisdotca/tsumiki-bricks/three";

const shop = thing("shop");
shop.night(1);
console.log(shop.shared.uNight.value);
```

## The colours of a picture are wrong

`brickPicture` goes by the texture's colour space. Set `texture.colorSpace = THREE.SRGBColorSpace` for images and canvases, and pass `linear: true` for the texture of a render target.

## The page draws all the time

Draw only while something moves. `update` of `digits` and `brickPicture` returns `true` as long as a change is under way.

```js
import { digits } from "@johnmorrisdotca/tsumiki-bricks/three";

const clock = digits("10:45", { change: 2 });
clock.set("10:46");
console.log(clock.update(0), clock.update(3)); // true false
```

## Two copies of three.js

If the console warns about multiple instances of three.js, your bundler or import map loads `three` twice. Point both the page and the package to the same copy.
