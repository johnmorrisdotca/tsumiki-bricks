// One model for an iframe: embed.html?show=tugboat&move=1&night=1&lang=ja. Drag to look round.
import "@johnmorrisdotca/kazoku-ui/page-frame/define";
import { choiceFrom } from "./choice.ts";
import { Stage } from "./stage.ts";
import { minutes } from "./minutes.ts";
import { nameOf } from "./words.ts";

const box = document.getElementById("stage") as HTMLElement;
const language = new URLSearchParams(location.search).get("lang") === "ja" ? "ja" : "en";
document.documentElement.lang = language;
const choice = choiceFrom(location.search, matchMedia("(prefers-reduced-motion: reduce)").matches);
box.setAttribute("aria-label", nameOf(language, choice.show));
const stage = new Stage(box);
stage.set(choice);
if (choice.show === "clock") minutes(() => stage.wake());
box.dataset.shows = choice.show;
