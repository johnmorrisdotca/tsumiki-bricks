// The time in bricks, as an SVG picture, without three.js and without a browser: node clock.mjs 10:45 > clock.svg
import { GLYPH, glyph, hexOf } from "@johnmorrisdotca/tsumiki-bricks";

const colour = { ink: hexOf("gold"), plate: hexOf("slate") };
let left = 0;
let bricks = "";
for (const character of process.argv[2] ?? "10:45") {
  const { wide, bricks: own } = glyph(character);
  // a brick is named by its middle, counted from the lower left corner
  for (const { x, y, w, h, plate } of own)
    bricks += `<rect x="${left + x - w / 2}" y="${GLYPH.high - y - h / 2}" width="${w}" height="${h}" fill="${plate ? colour.plate : colour.ink}"/>`;
  left += wide + 1;
}
console.log(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 ${left + 1} ${GLYPH.high + 2}" stroke="#141517" stroke-width="0.06">${bricks}</svg>`,
);
