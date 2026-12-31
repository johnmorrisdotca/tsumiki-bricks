import { expect, test } from "vitest";
import { lintReadme, readInputs } from "../scripts/readme-lint.mjs";
import { ANIMAL_IDS, THING_IDS } from "../src/index.ts";

const inputs = readInputs(".");

test("the README names every animal and every ready thing", () => {
  for (const id of [...ANIMAL_IDS, ...THING_IDS]) expect(inputs.readme).toContain(`\`${id}\``);
});

test("the README stays under the family's 45,000 characters, its table of packages included", () => {
  expect(inputs.readme.length).toBeLessThan(45_000);
});

test("the README keeps the family's standard", () => {
  // The headings are "English / 日本語"; the standard's section names are matched on the English half.
  // The family's table is written by kazoku-ui with its own cards, and `kazoku-family-readme --check` looks after it.
  const own = inputs.readme.replace(/(<!-- family:start[^>]*-->)[\s\S]*?(<!-- family:end -->)/, "$1\n$2");
  const readme = own.replace(
    /^(#{2,6} .+?) \/ [^\n]*[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}][^\n]*$/gmu,
    "$1",
  );
  expect(lintReadme({ ...inputs, readme })).toEqual([]);
});
