// What an address asks for: /tugboat/?move=1&night=1 on the page, embed.html?show=tugboat&move=1&night=1 in a frame.
import { type AnimalId, isAnimalId, isThingId, type ThingId } from "../src/index.ts";

export type Show = AnimalId | ThingId | "picture" | "clock";
export interface Choice {
  show: Show;
  move: boolean;
  night: boolean;
}
export const isShow = (name: string): name is Show =>
  isAnimalId(name) || isThingId(name) || name === "picture" || name === "clock";

/** What `path` or `?show=` names. `still` is for people who asked for less movement: then nothing moves until they say so. */
export function choiceFrom(search: string, still = false, path = ""): Choice {
  const asked = new URLSearchParams(search);
  const show = path.split("/").findLast(isShow) ?? asked.get("show") ?? "";
  const move = asked.get("move");
  return {
    show: isShow(show) ? show : "clownfish",
    move: move === null ? !still : move === "1",
    night: asked.get("night") === "1",
  };
}
export const address = ({ show, move, night }: Choice): string =>
  `show=${show}&move=${Number(move)}${night ? "&night=1" : ""}`;
