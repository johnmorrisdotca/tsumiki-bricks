import { ANIMALS, type AnimalId, isAnimalId, type Paint } from "@johnmorrisdotca/tsumiki-bricks";
import { type AnimalModel, animal, type Digits, digits } from "@johnmorrisdotca/tsumiki-bricks/three";

const names: Record<string, string> = Object.fromEntries(ANIMALS.map(({ id, nameJa }) => [id, nameJa]));
export function fromAddress(name: string): AnimalModel {
  const id: AnimalId = isAnimalId(name) ? name : "koi";
  return animal(id);
}
const color: Paint = "gold";
export const clock: Digits = digits("10:45", { color });
export const title: string = names.koi;
