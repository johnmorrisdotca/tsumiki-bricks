// Every word of the page's own, in both languages. The build writes the English into the page and the page switches it.
import { ANIMALS, type AnimalKind, THINGS, type ThingKind } from "../src/index.ts";
import type { Show } from "./choice.ts";

export const SITE = "https://johnmorrisdotca.github.io/tsumiki-bricks/";
export const REPO = "https://github.com/johnmorrisdotca/tsumiki-bricks";
export type Language = "en" | "ja";

export const TEXTS = {
  en: {
    name: "Tsumiki Bricks",
    what: "Toy bricks for three.js",
    description:
      "Animals with joints, houses, trees and boats brick by brick, any picture as a wall of bricks, and clock digits, for your own three.js scene.",
  },
  ja: {
    name: "積み木 Tsumiki Bricks",
    what: "three.js用のおもちゃのブロック",
    description:
      "関節で動く生き物、家、木、船をブロックで組み立てます。画像を映すブロックの壁や時計の数字もあり、自分の three.js のシーンに置けます。",
  },
};
export const CREDITS = {
  en: "Every brick, animal and house is our own design, made in code. Not affiliated with any maker of toy bricks.",
  ja: "ブロック、生き物、家はすべて独自のデザインで、コードで作っています。ブロック玩具のメーカーとは関係ありません。",
};

export const WORDS = {
  en: {
    pitch: "Animals, houses, trees and boats brick by brick, any picture as a wall of bricks, and clock digits.",
    name: "“積み木” (tsumiki) are the wooden building blocks that Japanese children play with.",
    nameLink: "About the name",
    coloursTab: "Colours",
    choose: "Choose a model",
    find: "Search the models",
    searchExample: "Name or kind, e.g. shark",
    clear: "Clear",
    count: "{shown} of {total} models",
    kind: "Kind",
    all: "All",
    sea: "Sea fish",
    shark: "Sharks",
    river: "River fish",
    other: "Other animals",
    house: "Houses",
    tree: "Trees",
    boat: "Boats",
    reef: "Under water",
    wall: "Picture and clock",
    no3d: "This browser cannot show 3D.",
    turnHint: "Drag to turn it. Pinch or scroll to zoom.",
    kept: "Your picture stays on this device.",
    light: "Light",
    day: "Day",
    night: "Night",
    move: "Move",
    build: "Build it again",
    own: "Use your own picture",
    details: "Details",
    size: "Size",
    studs: "{w} × {d} studs, {h} high",
    studsFlat: "{w} × {h} studs",
    call: "Call",
    code: "Use it in your code",
    copy: "Copy",
    coloursLede: "The colours of the plastic, by the names that the code takes. Any other hex colour works too.",
    useLede: "Put a model in your own page.",
    guides: "Guides",
  },
  ja: {
    pitch: "生き物、家、木、船をブロックで一つずつ組み立てます。画像を映すブロックの壁や、時計の数字もあります。",
    name: "「積み木」は、積み重ねて遊ぶ木のおもちゃのことです。",
    nameLink: "名前について",
    coloursTab: "色",
    choose: "モデルを選ぶ",
    find: "モデルを検索",
    searchExample: "名前や種類（例：サメ）",
    clear: "クリア",
    count: "{total}個中{shown}個",
    kind: "種類",
    all: "すべて",
    sea: "海の魚",
    shark: "サメ",
    river: "川や池の魚",
    other: "ほかの生き物",
    house: "家",
    tree: "木",
    boat: "船",
    reef: "水の中",
    wall: "画像と時計",
    no3d: "このブラウザーでは3Dを表示できません。",
    turnHint: "ドラッグで回せます。ピンチやスクロールで拡大・縮小できます。",
    kept: "画像はこの端末の外には送られません。",
    light: "明るさ",
    day: "昼",
    night: "夜",
    move: "動かす",
    build: "もう一度組み立てる",
    own: "自分の画像を使う",
    details: "詳細",
    size: "大きさ",
    studs: "幅{w}×奥行き{d}×高さ{h}スタッド",
    studsFlat: "幅{w}×高さ{h}スタッド",
    call: "呼び出し方",
    code: "コードで使う",
    copy: "コピー",
    coloursLede: "プラスチックの色と、コードで使う名前です。ほかの16進数の色も使えます。",
    useLede: "モデルを自分のページに置けます。",
    guides: "ガイド",
  },
} as const satisfies Record<Language, Record<string, string>>;
export type Word = keyof (typeof WORDS)["en"];

export type Kind = AnimalKind | ThingKind | "wall";
export const KINDS: readonly Kind[] = ["sea", "shark", "river", "other", "house", "tree", "boat", "reef", "wall"];
/** The model that stands for a kind on its button. */
export const FACES: Record<Kind | "all", Show> = {
  all: "town-house",
  sea: "clownfish",
  shark: "great-white",
  river: "koi",
  other: "sea-turtle",
  house: "stepped-house",
  tree: "tree",
  boat: "sailboat",
  reef: "reef",
  wall: "clock",
};

export interface Model {
  id: Show;
  name: Record<Language, string>;
  kind: Kind;
}
export const MODELS: readonly Model[] = [
  ...[...ANIMALS, ...THINGS].map(({ id, name, nameJa, kind }) => ({ id, name: { en: name, ja: nameJa }, kind })),
  { id: "picture", name: { en: "Picture in bricks", ja: "ブロックの画面" }, kind: "wall" },
  { id: "clock", name: { en: "Clock", ja: "時計" }, kind: "wall" },
];
export const modelNamed = (id: Show): Model => MODELS.find((one) => one.id === id) as Model;
/** The models that have every word asked for in a name or a kind, in either language. */
export function matching(text: string, kind: Kind | ""): Model[] {
  const asked = text.toLowerCase().split(/\s+/).filter(Boolean);
  return MODELS.filter((one) => {
    const said = `${one.id} ${one.name.en} ${one.name.ja} ${WORDS.en[one.kind]} ${WORDS.ja[one.kind]}`.toLowerCase();
    return (!kind || one.kind === kind) && asked.every((word) => said.includes(word));
  });
}

type About = Kind | "picture" | "clock";
const STIFF = {
  en: "Stiff bricks on hinges: it bends only where a real toy could.",
  ja: "硬いブロックを関節でつないであるので、本物のおもちゃと同じ場所だけが曲がります。",
};
const ABOUT: Record<Exclude<About, "wall">, Record<Language, string>> = {
  sea: STIFF,
  shark: STIFF,
  river: STIFF,
  other: { en: "Legs, wings, arms and tails turn on hinges.", ja: "足、ひれ、腕、しっぽが関節で動きます。" },
  house: {
    en: "Walls in bond, brick by brick, with windows that are lit at night.",
    ja: "ブロックを互い違いに積んだ壁です。夜は窓に明かりがつきます。",
  },
  tree: {
    en: "Crowns and trunks of single bricks. Another seed gives another tree.",
    ja: "幹も葉も一つひとつがブロックです。シードを変えると別の木になります。",
  },
  boat: {
    en: "The hull is built in layers, and the sea is made of clear plates.",
    ja: "船体は一段ずつ積み、海は透明な板でできています。",
  },
  reef: { en: "Corals, rocks and plants that sway with the water.", ja: "水にゆれるサンゴ、岩、海藻です。" },
  picture: {
    en: "Any image, video or scene as a wall of bricks, live. Each brick takes the nearest colour there is in plastic.",
    ja: "画像、動画、3Dシーンをそのままブロックの壁で見せます。一つひとつが、いちばん近いプラスチックの色になります。",
  },
  clock: {
    en: "Digits of bricks. In a change, only the bricks that differ are taken off and pressed on.",
    ja: "ブロックの数字です。変わるときは、違う部分のブロックだけを付け替えます。",
  },
};
export const aboutOf = ({ id, kind }: Model): Record<Language, string> =>
  ABOUT[(kind === "wall" ? id : kind) as keyof typeof ABOUT];
