---
title: How the bricks are made
section: explanation
order: 3
description: "Why a model of thousands of bricks is only a few draw calls, how animals bend, and how a picture turns into plastic."
---

## A few parts, many places

Every model is made of a few parts: a brick, a cylinder, a cone, a roof brick, a ball and a knob. `Bricks` notes where each one goes, and `done()` draws all parts of a kind in one call. A house of a thousand bricks is a handful of meshes.

A knob that another brick covers is left out. A solid shape is hollow, because nobody can see inside:

```js
import { Bricks } from "@johnmorrisdotca/tsumiki-bricks/three";

const ball = new Bricks().solid({ x: [-6, 6], y: [-18, 18], z: [-6, 6] }, (x, y, z) =>
  Math.hypot(x + 0.5, (y + 1.5) / 3, z + 0.5) < 5.6 ? "coral" : null,
);
console.log(ball.recs.length);
```

Give `done({ eye })` the camera's place, and bricks that are far away get plainer knobs.

## Bricks stay stiff

An animal is one shape. Each brick knows which joint carries it, and the graphics card turns it about that joint like a hinge. So an animal bends only where a real toy could. It has five joints at most.

## The same seed, the same bricks

Nothing reads a clock or calls `Math.random`. You say which second it is with `update(seconds)`, and `seed` decides about the mix of lengths and shades. Two screens with the same numbers show the same picture.

## A picture in plastic

`brickPicture` runs on the graphics card. For every brick it looks at the picture behind it, takes the nearest of the 50 shades in `SHADES`, and joins two neighbours of one colour into a longer brick. A film or another scene is no more work than a photograph.

## Our own design

The bricks have measures of their own: a brick is as tall as it is wide, and its knob is low, broad and dished. Animals, houses, boats and figures are our own designs. The package is not affiliated with any maker of toy bricks.
