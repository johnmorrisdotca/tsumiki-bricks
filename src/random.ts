/**
 * Random numbers that are the same each time for the same seed, so that the same code gives the same bricks.
 *
 * @param seed - Any whole number; 1 if left out.
 * @returns A function that gives the next number, from 0 up to but not including 1.
 * @example
 * ```ts
 * import { random } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const next = random(7);
 * console.log(next(), next());
 * ```
 */
export function random(seed = 1): () => number {
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
