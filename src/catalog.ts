/** What there is to choose from, as plain data without three.js. */
export type AnimalKind = "sea" | "river" | "shark" | "other";
export interface AnimalFacts {
  id: AnimalId;
  name: string;
  nameJa: string;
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
export type AnimalId = (typeof LIST)[number][0];
export const ANIMALS: readonly AnimalFacts[] = LIST.map(([id, name, nameJa, kind]) => ({ id, name, nameJa, kind }));
export const ANIMAL_IDS: readonly AnimalId[] = LIST.map(([id]) => id);
export const isAnimalId = (id: string): id is AnimalId => (ANIMAL_IDS as readonly string[]).includes(id);

export type ThingKind = "house" | "tree" | "boat" | "reef";
export interface ThingFacts {
  id: ThingId;
  name: string;
  nameJa: string;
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
export type ThingId = (typeof THINGS_LIST)[number][0];
export const THINGS: readonly ThingFacts[] = THINGS_LIST.map(([id, name, nameJa, kind]) => ({
  id,
  name,
  nameJa,
  kind,
}));
export const THING_IDS: readonly ThingId[] = THINGS_LIST.map(([id]) => id);
export const isThingId = (id: string): id is ThingId => (THING_IDS as readonly string[]).includes(id);
