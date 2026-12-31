/**
 * The colours of the plastic, by name. Any other CSS hex colour works wherever a colour is asked for.
 *
 * @example
 * ```ts
 * import { COLORS } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * for (const [name, hex] of Object.entries(COLORS)) console.log(name, hex);
 * ```
 */
export const COLORS = {
  white: "#eeeeea",
  bone: "#e2d6b0",
  sand: "#d8bd84",
  tan: "#b58f55",
  brown: "#5c3317",
  bark: "#38200f",
  red: "#c4190f",
  dark: "#6e0f0f",
  orange: "#ee6b0c",
  gold: "#f6a70a",
  yellow: "#fbcb0e",
  lemon: "#f6ec62",
  lime: "#9ec717",
  green: "#1f8a2c",
  forest: "#0f4a24",
  mint: "#7fd0b0",
  teal: "#07868a",
  aqua: "#39c0d6",
  sky: "#4f9fe0",
  blue: "#0f56b8",
  navy: "#0c2350",
  violet: "#5a2f97",
  lilac: "#a67fd0",
  magenta: "#b81f78",
  pink: "#f08bb4",
  coral: "#f8604a",
  grey: "#8f979b",
  stone: "#5e666b",
  slate: "#373e43",
  black: "#141517",
  metal: "#aeb6ba",
  brass: "#c98f24",
} as const;

/**
 * The name of a colour in `COLORS`.
 *
 * @example
 * ```ts
 * import { COLORS, type Color } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const color: Color = "teal";
 * console.log(COLORS[color]);
 * ```
 */
export type Color = keyof typeof COLORS;

/**
 * A colour by its name in `COLORS`, or as a hex colour.
 *
 * @example
 * ```ts
 * import { hexOf, type Paint } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const paints: Paint[] = ["red", "#123456"];
 * console.log(paints.map(hexOf));
 * ```
 */
export type Paint = Color | `#${string}`;

/**
 * The hex colour of a paint.
 *
 * @param color - A name from `COLORS`, or a hex colour.
 * @returns The hex colour. A hex colour comes back as it is.
 * @example
 * ```ts
 * import { hexOf } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log(hexOf("gold"), hexOf("#123456"));
 * ```
 */
export const hexOf = (color: Paint): string => COLORS[color as Color] ?? color;

/**
 * The shades that a picture is made in: the plastic's own colours, and those between them that water, leaves and skin need.
 *
 * @example
 * ```ts
 * import { COLORS, SHADES } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log(SHADES.length, Object.keys(COLORS).length);
 * ```
 */
export const SHADES: readonly string[] = [
  ...Object.values(COLORS),
  "#06182c",
  "#0a3350",
  "#0e4a70",
  "#145f8c",
  "#1c7fae",
  "#2f98c4",
  "#58b4d8",
  "#8fd0e6",
  "#063a3e",
  "#0b5558",
  "#1f9a94",
  "#53bdb0",
  "#a4dcd0",
  "#24400f",
  "#4a6a1c",
  "#7a8a3a",
  "#8a6a3a",
  "#3f2a18",
];
