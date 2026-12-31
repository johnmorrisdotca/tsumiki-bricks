// Packs the package the way it is published, installs it into an empty project and uses it there. `pnpm build` comes first.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const scratch = mkdtempSync(join(tmpdir(), "tsumiki-"));
const project = join(scratch, "project");
const run = (command: string, args: string[], cwd: string) =>
  execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    shell: process.platform === "win32" && command === "npm",
    stdio: ["ignore", "pipe", "inherit"],
  });
function need(ok: unknown, say: string) {
  if (!ok) throw new Error(say);
}

try {
  const about = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
    name: string;
    files: string[];
    exports: Record<string, string | Record<string, string>>;
    devDependencies: Record<string, string>;
  };
  const [packed] = JSON.parse(
    run("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", scratch], root),
  ) as { filename: string; size: number; files: { path: string }[] }[];
  const inside = packed.files.map(({ path }) => path);
  const strays = inside.filter(
    (file) =>
      !/^(dist\/|(README|NOTICE|CHANGELOG)\.md$|LICENSE$|package\.json$)/.test(file) ||
      /\.(?:test|map)\.|(?<!\.d)\.ts$/.test(file),
  );
  need(!strays.length, `The package holds what should not ship: ${strays.slice(0, 9).join(", ")}`);
  for (const entry of Object.values(about.exports)
    .flatMap((one) => (typeof one === "string" ? [one] : Object.values(one)))
    .filter((one) => !one.includes("*")))
    need(inside.includes(entry.slice(2)), `package.json points at ${entry}, which is not in the package`);
  for (const name of about.files)
    need(
      inside.some((file) => file === name || file.startsWith(`${name}/`)),
      `package.json's files names ${name}, which is not in the package`,
    );

  mkdirSync(project);
  writeFileSync(join(project, "package.json"), '{"name":"scratch","private":true,"type":"module"}');
  run(
    "npm",
    [
      "install",
      "--no-audit",
      "--no-fund",
      "--silent",
      join(scratch, packed.filename),
      `three@${about.devDependencies.three}`,
    ],
    project,
  );
  writeFileSync(
    join(project, "use.js"),
    `import { ANIMAL_IDS, glyph, THING_IDS } from ${JSON.stringify(about.name)};
import { animal, digits, thing } from ${JSON.stringify(`${about.name}/three`)};
for (const id of ANIMAL_IDS) if (!(animal(id).long > 0)) throw new Error(id);
for (const id of THING_IDS) if (!thing(id).root.children.length) throw new Error(id);
if (!glyph("4").bricks.length || digits("12:34").wide !== 36) throw new Error("the digits");
`,
  );
  run(process.execPath, ["use.js"], project);
  console.log(
    `ok   ${packed.filename}: ${packed.files.length} files, ${(packed.size / 1024).toFixed(0)} kB, installs and works`,
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
