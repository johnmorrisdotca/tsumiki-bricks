// Digits as bricks, without three.js. One digit is 7 studs wide and 12 high.

/** Bars at the top, middle and bottom, then the sides: upper left, upper right, lower left, lower right. */
const BARS: Record<string, string> = {
  0: "tb1234",
  2: "tmb23",
  3: "tmb24",
  5: "tmb14",
  6: "tmb134",
  8: "tmb1234",
  9: "tmb124",
  "-": "m",
};
const OWN: Record<string, string[]> = {
  1: [
    "...##..",
    "..###..",
    ".####..",
    ".####..",
    "...##..",
    "...##..",
    "...##..",
    "...##..",
    "...##..",
    "...##..",
    ".######",
    ".######",
  ],
  4: [
    "....##.",
    "...###.",
    "..####.",
    ".##.##.",
    "##..##.",
    "##..##.",
    "#######",
    "#######",
    "....##.",
    "....##.",
    "....##.",
    "....##.",
  ],
  7: [
    "#######",
    "#######",
    ".....##",
    ".....##",
    "....##.",
    "....##.",
    "...##..",
    "...##..",
    "..##...",
    "..##...",
    "..##...",
    "..##...",
  ],
  ":": ["..", "..", "##", "##", "..", "..", "..", "..", "##", "##", "..", ".."],
};

/**
 * The size of a digit, in studs.
 *
 * @example
 * ```ts
 * import { GLYPH } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log(GLYPH.wide, GLYPH.high);
 * ```
 */
export const GLYPH = { wide: 7, high: 12 } as const;

/**
 * One brick of a digit, by its middle, measured in studs from the lower left corner of the digit.
 *
 * @example
 * ```ts
 * import { glyph, type GlyphBrick } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const first: GlyphBrick = glyph("8").bricks[0];
 * console.log(first.x, first.y, first.w, first.h);
 * ```
 */
export interface GlyphBrick {
  /** The middle, from the left. */
  x: number;
  /** The middle, from below. */
  y: number;
  /** Studs from side to side. */
  w: number;
  /** Studs from top to bottom. */
  h: number;
  /** True for the dark plate behind, which is half a stud larger all round. */
  plate: boolean;
}

/**
 * A digit, a colon or a minus sign as bricks.
 *
 * @example
 * ```ts
 * import { type Glyph, glyph } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const seven: Glyph = glyph("7");
 * console.log(seven.wide, seven.bricks.length);
 * ```
 */
export interface Glyph {
  /** Studs from side to side. */
  wide: number;
  /** The bricks, the plate behind first. */
  bricks: readonly GlyphBrick[];
}

/**
 * What `glyph` can write, besides the space.
 *
 * @example
 * ```ts
 * import { CHARACTERS } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log([..."10:45"].every((char) => CHARACTERS.includes(char)));
 * ```
 */
export const CHARACTERS = "0123456789:-";
const made = new Map<string, Glyph>();

function filled(char: string): (x: number, y: number) => boolean {
  const rows = OWN[char];
  const wide = rows ? rows[0].length : GLYPH.wide;
  const bars = BARS[char] ?? "";
  return (x, y) => {
    if (x < 0 || y < 0 || x >= wide || y >= GLYPH.high) return false;
    const row = GLYPH.high - 1 - y;
    if (rows) return rows[row][x] === "#";
    const [left, right, upper] = [x < 2, x > 4, row < 6];
    const side = (left && bars.includes(upper ? "1" : "3")) || (right && bars.includes(upper ? "2" : "4"));
    const bar =
      (row < 2 && bars.includes("t")) ||
      ((row === 5 || row === 6) && bars.includes("m")) ||
      (row > 9 && bars.includes("b"));
    const corner =
      (x === 0 || x === 6) &&
      (row === 0 || row === 11) &&
      (side || !bars.includes(row === 0 ? (left ? "1" : "2") : left ? "3" : "4"));
    return (side || bar) && !corner;
  };
}

function cover(has: (x: number, y: number) => boolean, wide: number, high: number, plate: boolean): GlyphBrick[] {
  const bricks: GlyphBrick[] = [];
  const used = new Set<string>();
  const free = (x: number, y: number) => has(x, y) && !used.has(`${x},${y}`);
  const shift = plate ? 0.5 : 0;
  for (let y = 0; y < high; y++)
    for (let x = 0; x < wide; x++) {
      if (!free(x, y)) continue;
      const most = 1 + ((x * 7 + y * 5) % 4);
      let w = 1;
      while (w < most && free(x + w, y)) w++;
      const h =
        (plate || y % 2 === 0) && Array.from({ length: w }, (_, i) => free(x + i, y + 1)).every(Boolean) ? 2 : 1;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) used.add(`${x + i},${y + j}`);
      bricks.push({ x: x + w / 2 - shift, y: y + h / 2 - shift, w, h, plate });
    }
  return bricks;
}

/**
 * A digit, a colon or a minus sign as bricks.
 * The same place always gets the same brick, so a change keeps what two digits share.
 *
 * @param char - One character of `CHARACTERS`.
 * @returns Its bricks. Any other character is an empty space without bricks.
 * @example
 * ```ts
 * import { glyph } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const four = glyph("4").bricks.filter((brick) => !brick.plate);
 * console.log(four.length);
 * ```
 */
export function glyph(char: string): Glyph {
  const old = made.get(char);
  if (old) return old;
  if (char.length !== 1 || !CHARACTERS.includes(char)) return { wide: GLYPH.wide, bricks: [] };
  const wide = OWN[char]?.[0].length ?? GLYPH.wide;
  const on = filled(char);
  const plate = cover(
    (x, y) => on(x, y) || on(x - 1, y) || on(x, y - 1) || on(x - 1, y - 1),
    wide + 1,
    GLYPH.high + 1,
    true,
  );
  const one = { wide, bricks: [...plate, ...cover(on, wide, GLYPH.high, false)] };
  made.set(char, one);
  return one;
}
