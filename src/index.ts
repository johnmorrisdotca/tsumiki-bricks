// The catalogue, the colours and the digits as plain data, without three.js. The bricks themselves are in "./three".
export {
  ANIMAL_IDS,
  ANIMALS,
  type AnimalFacts,
  type AnimalId,
  type AnimalKind,
  isAnimalId,
  isThingId,
  THING_IDS,
  THINGS,
  type ThingFacts,
  type ThingId,
  type ThingKind,
} from "./catalog.ts";
export { COLORS, type Color, hexOf, type Paint, SHADES } from "./colors.ts";
export { CHARACTERS, GLYPH, type Glyph, type GlyphBrick, glyph } from "./glyphs.ts";
export { random } from "./random.ts";
