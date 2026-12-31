// Runs the example page against the package as npm packs it: bundled by Vite and opened in a browser, which must draw its model. `pnpm test:usage` builds first.
import { execFileSync } from "node:child_process";
import { cpSync, createReadStream, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import { SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";
import { chromium } from "@playwright/test";
import { build } from "vite";

const at = (path: string) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const { name } = JSON.parse(readFileSync(at("package.json"), "utf8")) as { name: string };
const installed = at(`.usage/node_modules/${name}`);
const port = Number(process.env.PORT ?? 8577);
rmSync(at(".usage"), { recursive: true, force: true });
mkdirSync(installed, { recursive: true });
const [packed] = JSON.parse(
  execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", at(".usage")], {
    cwd: at(""),
    encoding: "utf8",
  }),
) as { filename: string }[];
execFileSync("tar", ["-xzf", at(`.usage/${packed.filename}`), "-C", installed, "--strip-components=1"]);
writeFileSync(at(".usage/package.json"), '{"private":true,"type":"module"}');
cpSync(at("examples/vite"), at(".usage/vite"), { recursive: true });
await build({
  configFile: false,
  root: at(".usage/vite"),
  base: "./",
  logLevel: "error",
  build: { outDir: at(".usage/out"), chunkSizeWarningLimit: 2000 },
});

const kinds: Record<string, string> = { html: "text/html", js: "text/javascript" };
const server = createServer((request, response) => {
  const file = at(`.usage/out${new URL(request.url ?? "/", "http://x").pathname.replace(/\/$/, "/index.html")}`);
  if (!existsSync(file)) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { "content-type": kinds[file.split(".").pop() ?? ""] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
}).listen(port, "127.0.0.1");
const browser = await chromium.launch({
  args: [...SOFTWARE_GL_ARGS],
  executablePath: process.env.CHROMIUM || undefined,
});
try {
  const page = await browser.newPage({ viewport: { width: 520, height: 400 } });
  const wrong: string[] = [];
  page.on("pageerror", (problem) => wrong.push(problem.message));
  page.on("response", (response) => {
    if (response.status() >= 400 && !response.url().endsWith("favicon.ico"))
      wrong.push(`${response.status()} ${response.url()}`);
  });
  await page.goto(`http://127.0.0.1:${port}/`);
  let size = 0;
  for (let tries = 0; tries < 20 && size < 9000 && !wrong.length; tries++) {
    await page.waitForTimeout(500);
    size = (await page.screenshot({ path: at(".usage/vite.png") })).length;
  }
  if (wrong.length) throw new Error(wrong.join("\n"));
  if (size < 9000) throw new Error("The page stayed empty");
  console.log("ok   the example page, bundled by Vite, draws its animal");
} finally {
  await browser.close();
  server.close();
}
