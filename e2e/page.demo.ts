import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const shows = (page: Page, show: string) =>
  expect(page.locator("#scene")).toHaveAttribute("data-shows", show, { timeout: 60_000 });
const drawn = async (page: Page, show: string) => {
  await shows(page, show);
  await expect(page.locator("#scene[data-still]")).toBeVisible({ timeout: 60_000 });
};
let wrong: string[] = [];
test.beforeEach(({ page }) => {
  wrong = [];
  page.on("pageerror", (problem) => wrong.push(problem.message));
  page.on("console", (message) => {
    if (message.type() === "error") wrong.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) wrong.push(`${response.status()} ${response.url()}`);
  });
});
test.afterEach(() => {
  expect(wrong).toEqual([]);
});

test("a kind narrows the cards, and a card changes the model and the address", async ({ page }) => {
  await page.goto("/");
  await shows(page, "clownfish");
  await page.locator('#kinds [data-value="boat"]').click();
  await expect(page.locator("#cards button:visible")).toHaveCount(5);
  await page.locator('#cards [data-value="tugboat"]').click();
  await shows(page, "tugboat");
  await page.locator('#light [data-value="night"]').click();
  await page.locator("#move").click();
  await expect(page).toHaveURL(/\/tugboat\/\?.*night=1/);
  await expect(page).toHaveURL(/move=1/);
  await expect(page.locator("#move")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await shows(page, "tugboat");
  await expect(page.locator('#light [data-value="night"]')).toHaveAttribute("aria-pressed", "true");
});

test("the search finds by name in either language, and clears", async ({ page }) => {
  await page.goto("/");
  await page.locator("#find").fill("サメ");
  await expect(page.locator("#cards button:visible")).toHaveCount(4);
  await page.locator("#find").fill("no such thing");
  await expect(page.locator("#cards button:visible")).toHaveCount(0);
  await page.locator("#clear").click();
  await expect(page.locator("#result-count")).toHaveText("54 of 54 models");
});

for (const show of ["town-house", "jellyfish", "dragon", "picture", "clock"]) {
  test(`${show} is drawn in a frame, and it is not one flat colour`, async ({ page }) => {
    await page.goto(`/embed.html?show=${show}`);
    await drawn(page, show);
    expect((await page.locator("#scene").screenshot()).length).toBeGreaterThan(12_000);
  });
}

test("a picture of one's own becomes a wall of bricks", async ({ page }) => {
  await page.goto("/picture/");
  await drawn(page, "picture");
  const before = await page.locator("#scene").screenshot();
  const red = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = [64, 64];
    const brush = canvas.getContext("2d");
    if (brush) {
      brush.fillStyle = "#c4190f";
      brush.fillRect(0, 0, 64, 64);
    }
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await page
    .locator("#file")
    .setInputFiles({ name: "red.png", mimeType: "image/png", buffer: Buffer.from(red, "base64") });
  await expect
    .poll(async () => (await page.locator("#scene").screenshot()).equals(before), { timeout: 20_000 })
    .toBe(false);
});

test("reads in Japanese", async ({ page }) => {
  await page.goto("/octopus/?lang=ja");
  await shows(page, "octopus");
  await expect(page.locator("#name")).toHaveText("タコ");
  await expect(page.locator("#move")).toHaveText("動かす");
  await expect(page.locator('#cards [data-value="koi"] .card-name')).toHaveText("錦鯉（紅白）");
});

test("the panel writes the code for the model on show", async ({ page }) => {
  await page.goto("/tugboat/");
  await shows(page, "tugboat");
  await page.getByRole("tab", { name: "Use it" }).click();
  await expect(page.locator("kazoku-embed-panel")).toContainText('thing("tugboat")');
});

for (const theme of ["light", "dark"] as const)
  for (const path of ["picture/", "colours/", "use/"]) {
    test(`${path} has no accessibility faults, and no sideways scroll, in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/${path}`);
      await shows(page, path === "picture/" ? "picture" : "clownfish");
      const found = await new AxeBuilder({ page }).analyze();
      expect(
        found.violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(" | ")}`),
      ).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
