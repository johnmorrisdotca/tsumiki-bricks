// The family's must-have list for a package, as a test. scripts/check-standard.mjs is Kazoku UI's templates/check-standard.mjs, copied unchanged and held
// to one recorded hash.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { STANDARD_VERSION, standardProblems } from "../scripts/check-standard.mjs";

const RECORDED = { version: "2026-12-28", sha256: "92606382af40e00e2bc7066de3eea9b834cdf6882caa6e28d7f483fb122b8da4" };

describe("the family standard", () => {
  it("is checked by Kazoku UI's own file, byte for byte", () => {
    expect(STANDARD_VERSION).toBe(RECORDED.version);
    expect(createHash("sha256").update(readFileSync("scripts/check-standard.mjs")).digest("hex")).toBe(RECORDED.sha256);
  });

  it("has every item", () => {
    expect(standardProblems(".")).toEqual([]);
  });
});
