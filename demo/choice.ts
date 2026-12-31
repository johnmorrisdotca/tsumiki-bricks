// What an address asks for: ?show=tugboat&move=1&night=1
import { type AnimalId, isAnimalId, isThingId, type ThingId } from "../src/index.ts";

export type Show = AnimalId | ThingId | "picture" | "clock";
export interface Choice {
  show: Show;
  move: boolean;
  night: boolean;
}
export const isShow = (name: string): name is Show =>
  isAnimalId(name) || isThingId(name) || name === "picture" || name === "clock";

/** `still` is for people who asked for less movement: then nothing moves until they say so. */
export function choiceFrom(search: string, still = false): Choice {
  const asked = new URLSearchParams(search);
  const show = asked.get("show") ?? "";
  const move = asked.get("move");
  return {
    show: isShow(show) ? show : "clownfish",
    move: move === null ? !still : move === "1",
    night: asked.get("night") === "1",
  };
}
export const address = ({ show, move, night }: Choice): string =>
  `show=${show}&move=${Number(move)}${night ? "&night=1" : ""}`;
