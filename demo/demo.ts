import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import "@johnmorrisdotca/kazoku-ui/language-picker/define";
import "@johnmorrisdotca/kazoku-ui/theme-switch/define";
import "@johnmorrisdotca/kazoku-ui/embed-panel/define";
import type { EmbedPanelElement } from "@johnmorrisdotca/kazoku-ui/embed-panel/element";
import type { Texture } from "three";
import { address, choiceFrom } from "./choice.ts";
import { minutes } from "./minutes.ts";
import { textureOf } from "./models.ts";
import { snippet } from "./snippets.ts";
import { Stage } from "./stage.ts";
import { aboutOf, both, KINDS, type Kind, kindOf, type Language, nameOf, say, showsOf } from "./words.ts";

const find = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const language = (): Language => (document.documentElement.lang.startsWith("ja") ? "ja" : "en");
const box = find("stage");
const stage = new Stage(box);
const panel = find<EmbedPanelElement>("use");
const choice = choiceFrom(location.search, matchMedia("(prefers-reduced-motion: reduce)").matches);

/** A row of buttons of which one is pressed. */
function row<Name extends string>(
  id: string,
  names: readonly Name[],
  now: Name,
  label: (name: Name) => string,
  choose: (name: Name) => void,
) {
  const held = find(id).querySelector(":focus") !== null;
  find(id).replaceChildren(
    ...names.map((name) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "fam-button";
      button.dataset.name = name;
      button.textContent = label(name);
      button.setAttribute("aria-pressed", String(name === now));
      button.addEventListener("click", () => {
        choose(name);
        show();
      });
      return button;
    }),
  );
  if (held) find(id).querySelector<HTMLElement>(`[data-name="${now}"]`)?.focus();
}

function write() {
  const now = language();
  const kind = kindOf(choice.show);
  row(
    "kinds",
    Object.keys(KINDS) as Kind[],
    kind,
    (name) => both(now, KINDS[name]),
    (name) => {
      if (name !== kind) choice.show = showsOf(name)[0];
    },
  );
  row(
    "models",
    showsOf(kind),
    choice.show,
    (name) => nameOf(now, name),
    (name) => {
      choice.show = name;
    },
  );
  find("models").hidden = showsOf(kind).length < 2;
  for (const word of ["title", "use", "own"] as const) find(`${word}-word`).textContent = say(now, word);
  find("kinds").setAttribute("aria-label", say(now, "title"));
  find("models").setAttribute("aria-label", both(now, KINDS[kind]));
  find("move").textContent = say(now, choice.move ? "still" : "move");
  find("move").hidden = kind === "clock";
  find("build").textContent = say(now, "build");
  find("build").hidden = ["sea", "shark", "river", "other"].includes(kind);
  find("night").textContent = say(now, choice.night ? "day" : "night");
  find("own").hidden = kind !== "picture";
  find("state").textContent = say(now, kind === "picture" ? "kept" : "turn");
  find("name").textContent = nameOf(now, choice.show);
  find("about").textContent = aboutOf(now, choice.show);
  box.setAttribute("aria-label", nameOf(now, choice.show));
  panel.update();
}

function show(own?: Texture) {
  const url = new URL(location.href);
  const now = new URLSearchParams(address(choice));
  for (const name of ["show", "move", "night"]) {
    const value = now.get(name);
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  history.replaceState(null, "", url);
  write();
  stage.set(choice, own);
  box.dataset.shows = address(choice);
}

panel.generate = ({ kind, size }) => snippet(kind, choice, size, language());
panel.preview = () => {
  const picture = document.createElement("img");
  picture.src = stage.picture();
  picture.alt = nameOf(language(), choice.show);
  picture.style.maxWidth = "100%";
  return picture;
};
find("night").addEventListener("click", () => {
  choice.night = !choice.night;
  show();
});
find("move").addEventListener("click", () => {
  choice.move = !choice.move;
  show();
});
find("build").addEventListener("click", () => stage.build());
find<HTMLInputElement>("file").addEventListener("change", async ({ target }) => {
  const [file] = (target as HTMLInputElement).files ?? [];
  if (file && choice.show === "picture") show(await textureOf(file));
});
new MutationObserver(write).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
minutes(() => {
  if (choice.show === "clock") stage.wake();
});
show();
