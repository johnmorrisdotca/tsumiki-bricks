// Every example in examples/, run against the package as npm packs it from this checkout. Pages are served to one headless browser from memory, so no
// port is opened and nothing is asked of the network. `pnpm test:usage`.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { extname, join, resolve } from "node:path";
import { acquireBrowserLock, SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing";
import { chromium, type Page } from "@playwright/test";
import { build } from "vite";

const root = resolve(import.meta.dirname, "..");
const usage = join(root, ".usage");
const examples = join(usage, "examples");
const modules = join(usage, "node_modules");
const installed = join(modules, "@johnmorrisdotca", "tsumiki-bricks");
const must = (ok: unknown, say: string): void => {
  if (!ok) throw new Error(say);
};

// The package, packed from this checkout and unpacked beside a copy of the examples.
rmSync(usage, { recursive: true, force: true });
mkdirSync(installed, { recursive: true });
execFileSync("npm", ["pack", "--ignore-scripts", "--pack-destination", usage], { cwd: root, stdio: "pipe" });
const tarball = readdirSync(usage).find((name) => name.endsWith(".tgz")) as string;
execFileSync("tar", ["-xzf", join(usage, tarball), "--strip-components=1", "-C", installed]);
for (const name of ["three", "@types/three"])
  cpSync(join(root, "node_modules", name), join(modules, name), { recursive: true, dereference: true });
cpSync(join(root, "examples"), examples, { recursive: true });

const run = execFileSync(process.execPath, [join(examples, "node", "clock.mjs"), "12:34"], { encoding: "utf8" });
must(run.startsWith("<svg ") && run.includes("<rect "), "the node example drew nothing");
console.log("ok   node");

const flags =
  "--noEmit --strict --target es2022 --module esnext --moduleResolution bundler --skipLibCheck --lib es2022,dom";
execFileSync(
  join(root, "node_modules", ".bin", "tsc"),
  [...flags.split(" "), join(examples, "typescript", "index.ts")],
  { cwd: usage, stdio: "inherit" },
);
console.log("ok   typescript");

for (const name of ["vite", "three"])
  await build({
    configFile: false,
    root: join(examples, name),
    base: "./",
    logLevel: "silent",
    build: { outDir: join(usage, "built", name), emptyOutDir: true },
  });

const TYPES: Record<string, string> = { ".html": "text/html", ".css": "text/css", ".svg": "image/svg+xml" };
const lock = await acquireBrowserLock();
const browser = await chromium.launch({
  args: [...SOFTWARE_GL_ARGS],
  executablePath: process.env.CHROMIUM || undefined,
});

/** One example page, served from a folder, with the CDN and the demo site answered from here. */
async function open(name: string, folder: string, ready: (page: Page) => Promise<unknown>): Promise<void> {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", async (route) => {
    const { host, pathname } = new URL(route.request().url());
    let file: string;
    if (host === "example.test") file = join(folder, pathname === "/" ? "index.html" : pathname);
    else if (host === "cdn.jsdelivr.net")
      file = join(modules, pathname.replace(/^\/npm\//, "").replace(/(.)@[^/]+/, "$1"));
    else if (host === "johnmorrisdotca.github.io") file = join(root, "site", pathname.replace("/tsumiki-bricks/", ""));
    else return route.abort();
    try {
      await route.fulfill({ body: readFileSync(file), contentType: TYPES[extname(file)] ?? "text/javascript" });
    } catch {
      await route.fulfill({ status: 404, body: "not found" });
    }
  });
  await page.goto("http://example.test/");
  try {
    await ready(page);
  } catch {
    throw new Error(`the ${name} example drew nothing. ${errors.join("; ")}`);
  }
  must(!errors.length, `the ${name} example failed: ${errors.join("; ")}`);
  await page.close();
  console.log(`ok   ${name}`);
}

const drawn = (page: Page) =>
  page.waitForFunction(() => (document.querySelector("canvas")?.toDataURL().length ?? 0) > 9000);
try {
  await open("vite", join(usage, "built", "vite"), drawn);
  await open("three", join(usage, "built", "three"), drawn);
  await open("cdn", join(examples, "cdn"), drawn);
  await open("iframe", join(examples, "iframe"), (page) =>
    page.frameLocator("iframe").locator('#scene[data-shows="tugboat"]').waitFor({ timeout: 60_000 }),
  );
} finally {
  await browser.close();
  lock.release();
}
rmSync(usage, { recursive: true, force: true });
