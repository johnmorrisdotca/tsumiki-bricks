import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import type { EmbedPanelElement } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
import type { Texture } from "three";
import { choiceFrom, isShow, type Show } from "./choice.ts";
import { callOf, embedCode, importLine } from "./code.ts";
import { minutes } from "./minutes.ts";
import { textureOf } from "./models.ts";
import { Stage, type View } from "./stage.ts";
import { aboutOf, KINDS, type Kind, type Language, MODELS, matching, modelNamed, WORDS, type Word } from "./words.ts";

declare const __VERSION__: string;
declare const familyLanguage: (options: { id: string; words: typeof WORDS; onChange: (lang: Language) => void }) => {
  lang: Language;
};

const byId = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
// A model has an address of its own, tugboat/, and every page of the site can be opened under one.
const choice = choiceFrom(location.search, still, location.pathname);
let lang: Language = "en";
const word = (key: Word): string => WORDS[lang][key];

const canvas = byId<HTMLCanvasElement>("scene");
const controls = byId("turn");
let stage: Stage | undefined;
try {
  stage = new Stage(canvas);
} catch {
  canvas.hidden = controls.hidden = true;
  byId("no3d").hidden = false;
}
controls.addEventListener("kazoku-viewchange", (event) => stage?.look((event as CustomEvent<View>).detail));

// The chooser: its cards scroll inside their own block, and the page stays where it is.
const grid = byId("cards");
const cards = [...grid.querySelectorAll<HTMLButtonElement>("button")];
const kinds = [...byId("kinds").querySelectorAll<HTMLButtonElement>("button")];
const find = byId<HTMLInputElement>("find");
let kind: Kind | "" = "";
let found = 0;
function bringIntoView() {
  const card = cards.find((one) => one.dataset.value === choice.show && !one.hidden);
  if (!card || !grid.clientHeight) return;
  const [top, low] = [card.offsetTop - grid.scrollTop, card.offsetTop + card.offsetHeight - grid.scrollTop];
  if (top < 0 || low > grid.clientHeight) grid.scrollTop = card.offsetTop - 3;
}
new ResizeObserver(bringIntoView).observe(grid);

function readFilters() {
  const asked = new URLSearchParams(location.search);
  find.value = asked.get("q") ?? "";
  kind = KINDS.find((one) => one === asked.get("kind")) ?? "";
}
function keep(values: Record<string, string>, path?: string) {
  const url = new URL(path ?? location.href, document.baseURI);
  if (path) url.search = location.search;
  for (const [key, value] of Object.entries(values))
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  history.replaceState(history.state, "", url);
}
function filter() {
  const names = new Set<string>(matching(find.value, kind).map((one) => one.id));
  found = names.size;
  for (const card of cards) card.hidden = !names.has(card.dataset.value as string);
  for (const button of kinds) {
    const own = button.dataset.value as Kind | "";
    const count = matching(find.value, own).length;
    button.setAttribute("aria-pressed", String(own === kind));
    button.disabled = !count && own !== kind;
    (button.querySelector(".choice-count") as HTMLElement).textContent = String(count);
  }
  byId("clear").hidden = !find.value && !kind;
  count();
  bringIntoView();
}
function count() {
  byId("result-count").textContent = word("count")
    .replace("{shown}", String(found))
    .replace("{total}", String(MODELS.length));
}
find.addEventListener("input", () => {
  keep({ q: find.value });
  filter();
});
for (const button of kinds)
  button.addEventListener("click", () => {
    kind = button.dataset.value as Kind | "";
    keep({ kind });
    filter();
  });
byId("clear").addEventListener("click", () => {
  find.value = kind = "";
  keep({ q: "", kind: "" });
  filter();
  find.focus();
});

// What stands in the window, and what is said about it.
const panel = byId<EmbedPanelElement & { items: { id: string; label: string }[]; value: string }>("panel");
function write() {
  const one = modelNamed(choice.show);
  const line = importLine(choice);
  const [w, h, d] = stage?.size() ?? [0, 0, 0];
  const size = word(one.kind === "wall" ? "studsFlat" : "studs")
    .replace("{w}", String(w))
    .replace("{h}", String(h))
    .replace("{d}", String(d));
  byId("name").textContent = one.name[lang];
  byId("about").textContent = aboutOf(one)[lang];
  byId("hint").textContent = word(one.id === "picture" ? "kept" : "turnHint");
  byId("import").textContent = line;
  byId("copy").setAttribute("data-family-copy", line);
  canvas.setAttribute("aria-label", one.name[lang]);
  const rows: [Word, string][] = [["kind", word(one.kind)]];
  if (stage) rows.push(["size", size]);
  rows.push(["call", callOf(choice)]);
  byId("facts").replaceChildren(
    ...rows.map(([key, value]) => {
      const row = document.createElement("div");
      const [name, text] = [document.createElement("dt"), document.createElement("dd")];
      name.textContent = word(key);
      text.textContent = value;
      row.append(name, text);
      return row;
    }),
  );
}
function show(own?: Texture) {
  for (const card of cards) card.setAttribute("aria-pressed", String(card.dataset.value === choice.show));
  for (const button of byId("light").querySelectorAll<HTMLButtonElement>("button"))
    button.setAttribute("aria-pressed", String((button.dataset.value === "night") === choice.night));
  const { kind: now } = modelNamed(choice.show);
  byId("move").setAttribute("aria-pressed", String(choice.move));
  byId("move").hidden = choice.show === "clock";
  byId("build").hidden = ["sea", "shark", "river", "other"].includes(now);
  byId("own").hidden = choice.show !== "picture";
  stage?.set(choice, own);
  canvas.dataset.shows = choice.show;
  write();
}
function keepChoice() {
  keep(
    { move: choice.move === still ? String(Number(choice.move)) : "", night: choice.night ? "1" : "" },
    `${choice.show}/`,
  );
}
function choose(next: Show) {
  choice.show = next;
  show();
  bringIntoView();
}
for (const card of cards)
  card.addEventListener("click", () => {
    choose(card.dataset.value as Show);
    keepChoice();
  });
for (const button of byId("light").querySelectorAll<HTMLButtonElement>("button"))
  button.addEventListener("click", () => {
    choice.night = button.dataset.value === "night";
    show();
    keepChoice();
  });
byId("move").addEventListener("click", () => {
  choice.move = !choice.move;
  show();
  keepChoice();
});
byId("build").addEventListener("click", () => stage?.build());
byId("own").addEventListener("click", () => byId("file").click());
byId<HTMLInputElement>("file").addEventListener("change", async ({ target }) => {
  const [file] = (target as HTMLInputElement).files ?? [];
  if (file && choice.show === "picture") show(await textureOf(file));
});
minutes(() => {
  if (choice.show === "clock") stage?.wake();
});
document.addEventListener("family-tab", (event) => {
  const named = location.pathname.split("/").some(isShow);
  if ((event as CustomEvent<{ tab: string }>).detail.tab === "browse" && !named) keepChoice();
});
addEventListener("popstate", () => {
  Object.assign(choice, choiceFrom(location.search, still, location.pathname));
  readFilters();
  filter();
  choose(choice.show);
});

// The embed panel on the "use" tab has a choice of its own, which starts with the model on show.
const chosen = () => ({ ...choice, show: isShow(panel.value) ? panel.value : choice.show });
panel.generate = ({ kind: tab, size }) => embedCode(tab, chosen(), size, __VERSION__, lang);
panel.preview = () => {
  const { show: id } = chosen();
  const picture = document.createElement("img");
  picture.src = new URL(`cards/${id}.webp`, document.baseURI).href;
  picture.alt = modelNamed(id).name[lang];
  picture.width = picture.height = 240;
  return picture;
};
panel.addEventListener("kazoku-embedchange", () => panel.update());

function words(next: Language) {
  lang = next;
  for (const card of cards)
    (card.querySelector(".card-name") as HTMLElement).textContent = modelNamed(card.dataset.value as Show).name[lang];
  panel.items = MODELS.map((one) => ({ id: one.id, label: one.name[lang] }));
  count();
  write();
}
const language = familyLanguage({ id: "tsumiki-bricks", words: WORDS, onChange: words });
readFilters();
filter();
show();
words(language.lang);
panel.value = choice.show;
