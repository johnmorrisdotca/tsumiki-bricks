import { expect, test } from "vitest";
import { address, choiceFrom, type Show } from "../demo/choice.ts";
import { snippet } from "../demo/snippets.ts";
import { aboutOf, KINDS, type Kind, kindOf, nameOf, showsOf } from "../demo/words.ts";
import { ANIMAL_IDS, THING_IDS } from "../src/index.ts";

const ALL: Show[] = [...ANIMAL_IDS, ...THING_IDS, "picture", "clock"];

test.each(ALL)("every tab has code and words for %s", (show) => {
  for (const kind of ["module", "react", "vue", "svelte", "angular", "iframe"]) {
    const code = snippet(kind, { show, move: true, night: true }, 480, "en");
    expect(code, kind).toContain('width="480" height="288"');
    expect(code, kind).not.toMatch(/undefined|NaN|\$\{/);
  }
  expect(aboutOf("ja", show).length * nameOf("en", show).length).toBeGreaterThan(0);
  expect(showsOf(kindOf(show))).toContain(show);
});

test("every kind has something to show", () => {
  expect((Object.keys(KINDS) as Kind[]).flatMap(showsOf).sort()).toEqual([...ALL].sort());
});

test("an address reads back, and what it does not know falls back", () => {
  const choice = { show: "tugboat", move: false, night: true } as const;
  expect(choiceFrom(address(choice))).toEqual(choice);
  expect(choiceFrom("?show=ark")).toEqual({ show: "clownfish", move: true, night: false });
  expect(choiceFrom("", true).move).toBe(false);
  expect(choiceFrom("?move=1", true).move).toBe(true);
});
