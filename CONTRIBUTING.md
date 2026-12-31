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
- **Ports.** This package uses 9725 to 9749: the demo on 9725, the tests on 9726. Stop a server by its process id, never by name.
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
pnpm site && pnpm preview   # the demo on http://127.0.0.1:9725/
pnpm check                  # lint, file lengths, types, the packed package, the examples, tests with coverage, the guides and the README
pnpm test:demo              # the demo in a real browser: use and accessibility, on a desk and a phone size
pnpm test:freeze            # that the demo draws nothing at rest and gives back what it takes
pnpm cards                  # the pictures of the models in demo/cards, after a model has changed
pnpm pictures               # the README's pictures and the thumbnails
pnpm family:readme          # the list of packages in the README
```

`CHROMIUM=/path/to/chromium pnpm test:demo` uses a browser that is already installed. Coverage floors are in `vitest.config.ts` and only rise. The files that `scripts/` shares with the family (`check-standard.mjs`, `family-thumbnail.mjs`, `readme-lint.mjs`, `readme-pictures-lib.mjs`, `release-notes.mjs`) are copies: change them in kazoku-ui, not here.

## Commits and pull requests

[Conventional Commits](https://www.conventionalcommits.org/), subjects up to 50 characters. One change per pull request, with a line in `CHANGELOG.md` under **Unreleased**.
