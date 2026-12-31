# Contributing

Thank you for helping. Bug reports, ideas and pull requests are welcome in the [issues](https://github.com/johnmorrisdotca/tsumiki-bricks/issues).

## The rules

- **Our own bricks only.** No maker's name, logo, figures, measures or models, in code, words or pictures.
- **One unit is one stud.** Heights on the grid count in plates, and three plates are one stud. The caller scales `root`.
- **What could not be built is not drawn.** Bricks are stiff. Animals bend only at their joints, five at most, listed from the head to the tail.
- **Heads and bows look towards +x,** and the front of a house, a wall or a digit towards +z.
- **The same seed gives the same bricks.** No clock and no `Math.random`; the caller says what second it is.
- **Whoever makes it gives it back.** Everything with a `root` has a `dispose()` that frees its shapes and materials.
- **An animal stays under 14,000 triangles;** a test holds it.
- **People read English and Japanese.** Each name and every word of the demo have both.
- **Ports.** This package uses 8575 to 8599: the demo on 8575, the tests on 8576. Stop a server by its process id, never by name.
- **Needs Node 22.18 or later** to work on it. The TypeScript uses only syntax that can be erased, `import type` for types and `.ts` on relative imports.

## Where things are

| | |
|---|---|
| `src/catalog.ts`, `src/colors.ts`, `src/glyphs.ts` | the names, the colours and the digits, without three.js |
| `src/shapes.ts` | the parts that everything is made of, near and far |
| `src/plastic.ts` | the look of the plastic, the building up, the swaying and the joints |
| `src/build.ts` | `Bricks`, the grid |
| `src/town.ts`, `src/garden.ts`, `src/boats.ts`, `src/things.ts` | houses, trees, reefs and boats |
| `src/animal.ts`, `src/fish.ts`, `src/animals/`, `src/animals.ts` | how an animal is built, the fish by their measures, the others, and `animal` |
| `src/picture.ts`, `src/digits.ts` | the wall of bricks and the clock |

## Commands

```sh
pnpm dev            # the demo on http://127.0.0.1:8575/
pnpm check          # lint, file lengths, strict types, build, the packed package, tests with coverage
pnpm test:demo      # the demo in a real browser: use, accessibility, and that it never freezes a machine
pnpm test:usage     # the example page against the packed package
pnpm verify         # check and test:demo
```

`CHROMIUM=/path/to/chromium pnpm test:demo` uses a browser that is already installed. Coverage floors are in `vitest.config.ts` and only rise.

## Commits and pull requests

[Conventional Commits](https://www.conventionalcommits.org/), subjects up to 50 characters. One change per pull request, with a line in `CHANGELOG.md` under **Unreleased**.
