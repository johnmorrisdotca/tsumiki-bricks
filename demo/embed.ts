// One model for an iframe: embed.html?show=tugboat&move=1&night=1&lang=ja. Drag to turn it.
import "@johnmorrisdotca/kazoku-ui/view-controls/define";
import { choiceFrom } from "./choice.ts";
import { minutes } from "./minutes.ts";
import { Stage, type View } from "./stage.ts";
import { modelNamed } from "./words.ts";

const canvas = document.getElementById("scene") as HTMLCanvasElement;
const asked = new URLSearchParams(location.search).get("lang") ?? navigator.language;
const language = asked.toLowerCase().startsWith("ja") ? "ja" : "en";
document.documentElement.lang = language;
const choice = choiceFrom(location.search, matchMedia("(prefers-reduced-motion: reduce)").matches);
const name = modelNamed(choice.show).name[language];
canvas.setAttribute("aria-label", name);
(document.getElementById("name") as HTMLElement).textContent = name;
const stage = new Stage(canvas);
stage.set(choice);
document
  .getElementById("turn")
  ?.addEventListener("kazoku-viewchange", (event) => stage.look((event as CustomEvent<View>).detail));
if (choice.show === "clock") minutes(() => stage.wake());
canvas.dataset.shows = choice.show;
