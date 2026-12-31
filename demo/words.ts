import { ANIMALS, type AnimalKind, THINGS, type ThingKind } from "../src/index.ts";
import type { Show } from "./choice.ts";

export type Language = "en" | "ja";
type Pair = readonly [string, string];

const WORDS = {
  title: ["Choose what to build", "作るものを選ぶ"],
  move: ["Move", "動かす"],
  still: ["Hold still", "止める"],
  build: ["Build it again", "もう一度組み立てる"],
  night: ["Night", "夜にする"],
  day: ["Day", "昼にする"],
  own: ["Use your own picture", "自分の画像を使う"],
  turn: ["Drag to look round.", "ドラッグすると、見る向きが変わります。"],
  kept: ["Your picture stays on this device.", "画像はこの端末の外には送られません。"],
  use: ["Put it in your page", "ページに置く"],
} as const satisfies Record<string, Pair>;
export type Word = keyof typeof WORDS;

export type Kind = AnimalKind | ThingKind | "picture" | "clock";
export const KINDS: Record<Kind, Pair> = {
  sea: ["Sea fish", "海の魚"],
  shark: ["Sharks", "サメ"],
  river: ["River fish", "川や池の魚"],
  other: ["Other animals", "ほかの生き物"],
  house: ["Houses", "家"],
  tree: ["Trees", "木"],
  boat: ["Boats", "船"],
  reef: ["Under water", "水の中"],
  picture: ["Picture in bricks", "ブロックの画面"],
  clock: ["Clock", "時計"],
};
const ABOUT: Record<Kind, Pair> = {
  sea: [
    "Stiff bricks on hinges: the fish bends only where a real toy could.",
    "硬いブロックを関節でつないであるので、本物のおもちゃと同じ場所だけが曲がります。",
  ],
  shark: [
    "Stiff bricks on hinges: the shark bends only where a real toy could.",
    "硬いブロックを関節でつないであるので、本物のおもちゃと同じ場所だけが曲がります。",
  ],
  river: [
    "Stiff bricks on hinges: the fish bends only where a real toy could.",
    "硬いブロックを関節でつないであるので、本物のおもちゃと同じ場所だけが曲がります。",
  ],
  other: ["Legs, wings, arms and tails turn on hinges.", "足、ひれ、腕、しっぽが関節で動きます。"],
  house: [
    "Walls in bond, brick by brick, with windows that are lit at night.",
    "ブロックを互い違いに積んだ壁。夜は窓に明かりがつきます。",
  ],
  tree: [
    "Crowns and trunks of single bricks. Another seed gives another tree.",
    "幹も葉も一つひとつがブロックです。シードを変えると別の木になります。",
  ],
  boat: [
    "The hull is built in layers, and the sea is made of clear plates.",
    "船体は一段ずつ積み、海は透明な板でできています。",
  ],
  reef: ["Corals, rocks and plants that sway with the water.", "水にゆれるサンゴ、岩、海藻です。"],
  picture: [
    "Any image, video or scene as a wall of bricks, live. Each brick takes the nearest colour there is in plastic.",
    "画像、動画、3Dシーンをそのままブロックの壁で見せます。一つひとつが、いちばん近いプラスチックの色になります。",
  ],
  clock: [
    "Digits of bricks. In a change, only the bricks that differ are taken off and pressed on.",
    "ブロックの数字です。変わるときは、違う部分のブロックだけを付け替えます。",
  ],
};

const pick = (language: Language, pair: Pair): string => pair[language === "ja" ? 1 : 0];
export const say = (language: Language, word: Word): string => pick(language, WORDS[word]);
export const both = pick;
const ALL = [...ANIMALS, ...THINGS];
export const kindOf = (show: Show): Kind => ALL.find(({ id }) => id === show)?.kind ?? (show as "picture" | "clock");
export const showsOf = (kind: Kind): Show[] =>
  kind === "picture" || kind === "clock" ? [kind] : ALL.filter((one) => one.kind === kind).map(({ id }) => id);
export function nameOf(language: Language, show: Show): string {
  const one = ALL.find(({ id }) => id === show);
  return one ? (language === "ja" ? one.nameJa : one.name) : pick(language, KINDS[kindOf(show)]);
}
export const aboutOf = (language: Language, show: Show): string => pick(language, ABOUT[kindOf(show)]);
