import { expect, test } from "vitest";
import { address, choiceFrom, type Show } from "../demo/choice.ts";
import { callOf, embedCode, importLine } from "../demo/code.ts";
import { aboutOf, FACES, KINDS, MODELS, matching, modelNamed } from "../demo/words.ts";
import { ANIMAL_IDS, THING_IDS } from "../src/index.ts";

const ALL: Show[] = [...ANIMAL_IDS, ...THING_IDS, "picture", "clock"];

test.each(ALL)("every tab has code and words for %s", (show) => {
  const choice = { show, move: true, night: true };
  for (const kind of ["html", "module", "iframe"]) {
    const code = embedCode(kind, choice, 480, "0.1.0", "ja");
    expect(code, kind).toContain('width="480" height="317"');
    expect(code, kind).not.toMatch(/undefined|NaN|\$\{/);
  }
  expect(importLine(choice)).toContain("scene.add(model.root)");
  expect(callOf(choice)).toMatch(/^(animal|thing|digits|brickPicture)\(/);
  const { en, ja } = aboutOf(modelNamed(show));
  expect(en.length * ja.length).toBeGreaterThan(0);
});

test("every model has a kind that can be chosen, and every kind a face of its own", () => {
  expect(KINDS.flatMap((kind) => matching("", kind).map(({ id }) => id)).sort()).toEqual([...ALL].sort());
  for (const kind of KINDS) expect(modelNamed(FACES[kind]).kind).toBe(kind);
});

test("the search takes both languages, in any order of the words", () => {
  const ids = (text: string) => matching(text, "").map(({ id }) => id);
  expect(ids("")).toHaveLength(MODELS.length);
  expect(ids("shark great")).toEqual(["great-white"]);
  expect(ids("タコ")).toEqual(["octopus"]);
  expect(ids("no such thing")).toEqual([]);
});

test("an address reads back, and what it does not know falls back", () => {
  const choice = { show: "tugboat", move: false, night: true } as const;
  expect(choiceFrom(address(choice))).toEqual(choice);
  expect(choiceFrom("?night=1&move=0", false, "/tsumiki-bricks/tugboat/")).toEqual(choice);
  expect(choiceFrom("?show=ark", false, "/colours/")).toEqual({ show: "clownfish", move: true, night: false });
  expect(choiceFrom("", true).move).toBe(false);
  expect(choiceFrom("?move=1", true).move).toBe(true);
});
