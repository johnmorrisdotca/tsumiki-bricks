import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import {
  ANIMAL_IDS,
  ANIMALS,
  CHARACTERS,
  COLORS,
  GLYPH,
  glyph,
  hexOf,
  isAnimalId,
  isThingId,
  random,
  SHADES,
  THINGS,
} from "../src/index.ts";

test("everything has one id and a name in English and Japanese", () => {
  const all = [...ANIMALS, ...THINGS];
  expect(new Set(all.map(({ id }) => id)).size).toBe(all.length);
  for (const { name, nameJa } of all) {
    expect(name).toMatch(/^[A-Z][\w ,-]+$/);
    expect(nameJa).toMatch(/[\u3040-\u30ff\u4e00-\u9fff]/);
  }
  expect(isAnimalId("dragon") && isThingId("dhow")).toBe(true);
  expect(isAnimalId("dhow") || isThingId("dragon")).toBe(false);
  expect(ANIMAL_IDS).toHaveLength(37);
});

test("colours go by name or as hex", () => {
  expect(hexOf("red")).toBe(COLORS.red);
  expect(hexOf("#123456")).toBe("#123456");
  for (const shade of SHADES) expect(shade).toMatch(/^#[0-9a-f]{6}$/);
  expect(new Set(SHADES).size).toBe(SHADES.length);
});

test("the same seed gives the same numbers, another seed others", () => {
  const five = (seed?: number) => Array.from({ length: 5 }, random(seed));
  expect(five(3)).toEqual(five(3));
  expect(five(3)).not.toEqual(five(4));
  for (const number of Array.from({ length: 500 }, random())) expect(number >= 0 && number < 1).toBe(true);
});

test.each([...CHARACTERS])("the bricks of %s lie side by side, on a plate that is half a stud larger", (char) => {
  const { wide, bricks } = glyph(char);
  for (const plate of [false, true]) {
    const seen = new Set<string>();
    for (const { x, y, w, h } of bricks.filter((one) => one.plate === plate))
      for (let i = 0; i < w; i++)
        for (let j = 0; j < h; j++) {
          const place = `${x - w / 2 + i},${y - h / 2 + j}`;
          expect(seen.has(place), place).toBe(false);
          seen.add(place);
        }
    const edge = plate ? 0.5 : 0;
    for (const { x, y, w, h } of bricks)
      if (!plate)
        expect(x - w / 2 >= -0.5 && x + w / 2 <= wide + 0.5 && y - h / 2 >= -0.5 && y + h / 2 <= GLYPH.high + 0.5).toBe(
          true,
        );
    expect(Math.min(...[...seen].map((place) => Number(place.split(",")[0])))).toBeGreaterThanOrEqual(-edge);
    expect(seen.size).toBeGreaterThan(7);
  }
});

test("anything else is an empty space", () => {
  expect(glyph(" ").bricks).toEqual([]);
  expect(glyph("constructor").bricks).toEqual([]);
  expect(glyph("").wide).toBe(GLYPH.wide);
});

test("models read no clock and roll no dice of their own", () => {
  for (const file of readdirSync("src", { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".ts")))
    expect(readFileSync(`src/${file}`, "utf8"), file).not.toMatch(/Math\.random|Date\.now|new Date|performance\.now/);
});
