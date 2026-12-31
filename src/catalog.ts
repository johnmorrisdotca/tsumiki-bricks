/**
 * The four groups of animals: fish of the sea, fish of rivers and ponds, sharks, and all others.
 *
 * @example
 * ```ts
 * import { ANIMALS, type AnimalKind } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const kind: AnimalKind = "shark";
 * console.log(ANIMALS.filter((one) => one.kind === kind).map((one) => one.name));
 * ```
 */
export type AnimalKind = "sea" | "river" | "shark" | "other";

/**
 * What the catalogue knows about an animal.
 *
 * @example
 * ```ts
 * import { ANIMALS, type AnimalFacts } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const first: AnimalFacts = ANIMALS[0];
 * console.log(first.id, first.name, first.nameJa);
 * ```
 */
export interface AnimalFacts {
  /** What `animal()` and `animalShape()` take. */
  id: AnimalId;
  /** Its name in English. */
  name: string;
  /** Its name in Japanese. */
  nameJa: string;
  /** The group it belongs to. */
  kind: AnimalKind;
}
const LIST = [
  ["clownfish", "Clownfish", "カクレクマノミ", "sea"],
  ["blue-tang", "Blue tang", "ナンヨウハギ", "sea"],
  ["angelfish", "Angelfish", "エンゼルフィッシュ", "sea"],
  ["garibaldi", "Garibaldi", "ガリバルディ", "sea"],
  ["chromis", "Chromis", "デバスズメダイ", "sea"],
  ["anthias", "Anthias", "ハナダイ", "sea"],
  ["fusilier", "Fusilier", "タカサゴ", "sea"],
  ["herring", "Herring", "ニシン", "sea"],
  ["cod", "Cod", "タラ", "sea"],
  ["grouper", "Grouper", "ハタ", "sea"],
  ["anglerfish", "Anglerfish", "チョウチンアンコウ", "sea"],
  ["lanternfish", "Lanternfish", "ハダカイワシ", "sea"],
  ["leopard-shark", "Leopard shark", "カリフォルニアドチザメ", "shark"],
  ["great-white", "Great white shark", "ホホジロザメ", "shark"],
  ["hammerhead", "Hammerhead", "シュモクザメ", "shark"],
  ["blue-shark", "Blue shark", "ヨシキリザメ", "shark"],
  ["archerfish", "Archerfish", "テッポウウオ", "river"],
  ["pike", "Pike", "カワカマス", "river"],
  ["trout", "Trout", "マス", "river"],
  ["catfish", "Wels catfish", "ヨーロッパオオナマズ", "river"],
  ["koi", "Koi, red and white", "錦鯉（紅白）", "river"],
  ["koi-gold", "Koi, gold", "錦鯉（黄金）", "river"],
  ["koi-black", "Koi, black and orange", "錦鯉（黒とオレンジ）", "river"],
  ["castle-fish", "Golden castle fish", "金のしゃちほこ", "river"],
  ["sea-turtle", "Sea turtle", "ウミガメ", "other"],
  ["manta", "Manta ray", "マンタ", "other"],
  ["eagle-ray", "Eagle ray", "トビエイ", "other"],
  ["jellyfish", "Jellyfish", "クラゲ", "other"],
  ["moon-jelly", "Moon jelly", "ミズクラゲ", "other"],
  ["crab", "Crab", "カニ", "other"],
  ["seahorse", "Seahorse", "タツノオトシゴ", "other"],
  ["seahorse-pink", "Seahorse, pink", "タツノオトシゴ（ピンク）", "other"],
  ["octopus", "Octopus", "タコ", "other"],
  ["alligator", "Alligator", "アリゲーター", "other"],
  ["manatee", "Manatee", "マナティー", "other"],
  ["whale", "Whale", "クジラ", "other"],
  ["dragon", "Dragon", "龍", "other"],
] as const;

/**
 * The id of an animal, such as `clownfish` or `sea-turtle`.
 *
 * @example
 * ```ts
 * import { type AnimalId } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const id: AnimalId = "sea-turtle";
 * console.log(id);
 * ```
 */
export type AnimalId = (typeof LIST)[number][0];

/**
 * Every animal, in the order of its group.
 *
 * @example
 * ```ts
 * import { ANIMALS } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * for (const one of ANIMALS) console.log(one.id, one.name, one.nameJa);
 * ```
 */
export const ANIMALS: readonly AnimalFacts[] = LIST.map(([id, name, nameJa, kind]) => ({ id, name, nameJa, kind }));

/**
 * The ids of all animals, in the order of `ANIMALS`.
 *
 * @example
 * ```ts
 * import { ANIMAL_IDS } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log(ANIMAL_IDS.length, ANIMAL_IDS[0]);
 * ```
 */
export const ANIMAL_IDS: readonly AnimalId[] = LIST.map(([id]) => id);

/**
 * Whether a text is the id of an animal, for text that comes from an address or a form.
 *
 * @param id - The text to look up.
 * @returns True for a known animal, and TypeScript then takes the text as an `AnimalId`.
 * @example
 * ```ts
 * import { isAnimalId } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log(isAnimalId("manta"), isAnimalId("tugboat"));
 * ```
 */
export const isAnimalId = (id: string): id is AnimalId => (ANIMAL_IDS as readonly string[]).includes(id);

/**
 * The four groups of things: houses, trees, boats, and pieces of reef.
 *
 * @example
 * ```ts
 * import { THINGS, type ThingKind } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const kind: ThingKind = "boat";
 * console.log(THINGS.filter((one) => one.kind === kind).map((one) => one.name));
 * ```
 */
export type ThingKind = "house" | "tree" | "boat" | "reef";

/**
 * What the catalogue knows about a thing.
 *
 * @example
 * ```ts
 * import { THINGS, type ThingFacts } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const first: ThingFacts = THINGS[0];
 * console.log(first.id, first.name, first.nameJa);
 * ```
 */
export interface ThingFacts {
  /** What `thing()` takes. */
  id: ThingId;
  /** Its name in English. */
  name: string;
  /** Its name in Japanese. */
  nameJa: string;
  /** The group it belongs to. */
  kind: ThingKind;
}
const THINGS_LIST = [
  ["town-house", "Town house", "町の家", "house"],
  ["stepped-house", "House with a stepped gable", "階段破風の家", "house"],
  ["timber-house", "Timber-framed house", "木組みの家", "house"],
  ["shop", "Corner shop", "街角の店", "house"],
  ["tree", "Tree", "木", "tree"],
  ["fir", "Fir in the snow", "雪のモミの木", "tree"],
  ["palm", "Palm", "ヤシの木", "tree"],
  ["blossom", "Cherry tree", "桜の木", "tree"],
  ["sailboat", "Sailing boat", "ヨット", "boat"],
  ["tugboat", "Tugboat", "タグボート", "boat"],
  ["dhow", "Dhow", "ダウ船", "boat"],
  ["water-taxi", "Water taxi", "水上タクシー", "boat"],
  ["rowing-boat", "Rowing boat", "手こぎボート", "boat"],
  ["reef", "Coral reef", "サンゴ礁", "reef"],
  ["kelp", "Kelp", "ケルプの森", "reef"],
] as const;

/**
 * The id of a thing, such as `town-house` or `tugboat`.
 *
 * @example
 * ```ts
 * import { type ThingId } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * const id: ThingId = "tugboat";
 * console.log(id);
 * ```
 */
export type ThingId = (typeof THINGS_LIST)[number][0];

/**
 * Every house, tree, boat and piece of reef, in the order of its group.
 *
 * @example
 * ```ts
 * import { THINGS } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * for (const one of THINGS) console.log(one.id, one.name, one.nameJa);
 * ```
 */
export const THINGS: readonly ThingFacts[] = THINGS_LIST.map(([id, name, nameJa, kind]) => ({
  id,
  name,
  nameJa,
  kind,
}));

/**
 * The ids of all things, in the order of `THINGS`.
 *
 * @example
 * ```ts
 * import { THING_IDS } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log(THING_IDS.length, THING_IDS[0]);
 * ```
 */
export const THING_IDS: readonly ThingId[] = THINGS_LIST.map(([id]) => id);

/**
 * Whether a text is the id of a thing, for text that comes from an address or a form.
 *
 * @param id - The text to look up.
 * @returns True for a known thing, and TypeScript then takes the text as a `ThingId`.
 * @example
 * ```ts
 * import { isThingId } from "@johnmorrisdotca/tsumiki-bricks";
 *
 * console.log(isThingId("tugboat"), isThingId("manta"));
 * ```
 */
export const isThingId = (id: string): id is ThingId => (THING_IDS as readonly string[]).includes(id);
