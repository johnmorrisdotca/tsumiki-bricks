// Builds the demo for GitHub Pages into ./site: the page inside the family's header, tabs and footer, a page for each model, the embed page, and the guides.
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildDocsSite } from "@johnmorrisdotca/kazoku-ui/docs-site";
import { buildFamilyParts, copyFamilyCss } from "@johnmorrisdotca/kazoku-ui/family-style";
import {
  FAMILY_SCRIPT,
  familyFooter,
  familyHead,
  familyHeader,
  familyMore,
  familyTabPages,
  familyUnreviewed,
  withFamilyTabs,
} from "@johnmorrisdotca/kazoku-ui/family-template";
import { pageCreditsHtml } from "@johnmorrisdotca/kazoku-ui/page-frame";
import { build } from "esbuild";
import { CREDITS, FACES, KINDS, MODELS, REPO, TEXTS, WORDS } from "../demo/words.ts";
import { COLORS } from "../dist/index.js";
import { publishThumbnails, thumbnailHead } from "./family-thumbnail.mjs";

const ID = "tsumiki-bricks";
const root = resolve(import.meta.dirname, "..");
const at = (...parts: string[]): string => join(root, ...parts);
const read = (path: string): string => readFileSync(at(path), "utf8");
const pkg = JSON.parse(read("package.json"));

rmSync(at("site"), { recursive: true, force: true });
mkdirSync(at("site"), { recursive: true });
for (const file of ["demo.css", "embed.css", "favicon.svg", "cards"])
  if (existsSync(at("demo", file))) cpSync(at("demo", file), at("site", file), { recursive: true });
if (existsSync(at("docs/images/thumbnail.png"))) publishThumbnails(root, at("site"));

const picture = (id: string): string => `<img src="cards/${id}.webp" alt="" width="96" height="96" loading="lazy" />`;
const cards = MODELS.map(
  ({ id, name }) =>
    `<button type="button" data-value="${id}" aria-pressed="false">${picture(id)}<span class="card-name">${name.en}</span></button>`,
).join("");
const kinds = (["all", ...KINDS] as const)
  .map(
    (kind) =>
      `<button type="button" class="fam-button" data-value="${kind === "all" ? "" : kind}" aria-pressed="${kind === "all"}">${picture(FACES[kind])}<span data-say="${kind}">${WORDS.en[kind]}</span><span class="choice-count"></span></button>`,
  )
  .join("");
const colours = Object.entries(COLORS)
  .map(([name, hex]) => `<li><i style="background: ${hex}"></i><strong>${name}</strong><span>${hex}</span></li>`)
  .join("");

const head = familyHead({
  id: ID,
  title: `${TEXTS.en.name}: ${TEXTS.en.what}`,
  description: TEXTS.en.description,
});
const page = withFamilyTabs(
  read("demo/index.html").replace("<!--tab:use-->", () => `<!--tab:more-->\n${familyMore({ id: ID })}\n<!--tab:use-->`),
  {
    id: ID,
    own: [{ id: "colours", en: WORDS.en.coloursTab, ja: WORDS.ja.coloursTab }],
    docs: "docs/index.html",
    paths: true,
  },
)
  .replace("<!--family:head-->", () => `${head}\n    ${thumbnailHead(pkg)}`)
  .replace("<!--family:header-->", () =>
    familyHeader({ id: ID, links: [{ href: "docs/", say: "guides", group: "resources" }], current: "index.html" }),
  )
  .replace("<!--frame:credits-->", () => pageCreditsHtml(CREDITS, { href: `${REPO}/blob/main/NOTICE.md` }))
  .replace("<!--family:unreviewed-->", () => familyUnreviewed({ id: ID }))
  .replace("<!--family:footer-->", () => familyFooter({ id: ID, credits: CREDITS.en, creditsJa: CREDITS.ja }))
  .replace("<!--family:script-->", () => `<script>${FAMILY_SCRIPT}</script>`)
  .replace("{{CARDS}}", () => cards)
  .replace("{{KINDS}}", () => kinds)
  .replace("{{COLOURS}}", () => colours);
const publish = (path: string, html: string): void => {
  mkdirSync(at("site", path), { recursive: true });
  writeFileSync(at("site", path, "index.html"), html);
};
publish("", page);
for (const { path, html } of familyTabPages(page)) publish(path, html);
for (const { id, name } of MODELS)
  publish(
    id,
    page
      .replace('<base href="./" />', '<base href="../" />')
      .replace("<title>", () => `<title>${name.en} · `)
      .replace(/<meta property="og:title" content="/, (start) => `${start}${name.en} · `),
  );
writeFileSync(
  at("site/embed.html"),
  read("demo/embed.html").replace("<!--frame:credits-->", () => pageCreditsHtml(CREDITS, { embed: true, href: REPO })),
);

await build({
  entryPoints: [at("demo/demo.ts"), at("demo/embed.ts")],
  bundle: true,
  format: "esm",
  minify: true,
  outdir: at("site"),
  define: { __VERSION__: JSON.stringify(pkg.version) },
  logLevel: "silent",
});
await buildFamilyParts(at("site"), root);
copyFamilyCss(at("site"));
await buildDocsSite({ root, out: at("site"), log: () => undefined });
console.log("site built");
