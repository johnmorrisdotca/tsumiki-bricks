// The picture of each model on its card: demo/cards/<id>.webp, taken from the embed page. `pnpm cards`, after a change to a model.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";
import { chromium } from "@playwright/test";
import { MODELS } from "../demo/words.ts";

const root = resolve(import.meta.dirname, "..");
const only = process.argv.slice(2);
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
mkdirSync(join(root, "demo", "cards"), { recursive: true });
const browser = await chromium.launch({
  args: [...SOFTWARE_GL_ARGS],
  executablePath: process.env.CHROMIUM || undefined,
});
const page = await browser.newPage({ viewport: { width: 384, height: 384 }, reducedMotion: "reduce" });
await page.clock.setFixedTime("2026-01-01T10:45:00");
await page.route("http://cards.test/**", (route) => {
  const file = join(root, "site", new URL(route.request().url()).pathname);
  return route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? "image/svg+xml" });
});
for (const { id } of MODELS) {
  if (only.length && !only.includes(id)) continue;
  await page.goto(`http://cards.test/embed.html?show=${id}&lang=en`);
  await page.addStyleTag({
    content:
      "html, body { background: none !important } #scene { position: fixed; inset: 0; height: 100% } #name, kazoku-page-credits { visibility: hidden }",
  });
  await page.waitForTimeout(150);
  await page.waitForSelector("#scene[data-still]", { timeout: 60_000 });
  const png = await page.locator("#scene").screenshot({ omitBackground: true });
  const webp = await page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 192;
    const brush = canvas.getContext("2d") as CanvasRenderingContext2D;
    brush.imageSmoothingQuality = "high";
    brush.drawImage(image, 0, 0, 192, 192);
    return canvas.toDataURL("image/webp", 0.82).split(",")[1];
  }, png.toString("base64"));
  writeFileSync(join(root, "demo", "cards", `${id}.webp`), Buffer.from(webp, "base64"));
}
await browser.close();
console.log("cards made");
