import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const shows = (page: Page, address: string) =>
  expect(page.locator("#stage")).toHaveAttribute("data-shows", address, { timeout: 60_000 });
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

test("shows a model of every kind and keeps the choice in the address", async ({ page }) => {
  await page.goto("/");
  await shows(page, "show=clownfish&move=0");
  for (const [kind, first] of [
    ["shark", "leopard-shark"],
    ["house", "town-house"],
    ["boat", "sailboat"],
    ["reef", "reef"],
    ["clock", "clock"],
    ["picture", "picture"],
  ]) {
    await page.locator(`#kinds [data-name="${kind}"]`).click();
    await shows(page, `show=${first}&move=0`);
    expect(page.url()).toContain(`show=${first}`);
  }
  await expect(page.locator("#own")).toBeVisible();
  await page.locator('#kinds [data-name="boat"]').click();
  await page.locator('#models [data-name="tugboat"]').click();
  await page.locator("#night").click();
  await page.locator("#move").click();
  await shows(page, "show=tugboat&move=1&night=1");
  await expect(page.locator("#night")).toHaveText("Day");
  await expect(page.locator("#move")).toHaveText("Hold still");
});

for (const show of ["town-house", "jellyfish", "dragon", "picture", "clock"]) {
  test(`${show} is drawn, and it is not one flat colour`, async ({ page }) => {
    await page.goto(`/embed.html?show=${show}`);
    await shows(page, show);
    await page.waitForTimeout(1500);
    expect((await page.locator("#stage canvas").screenshot()).length).toBeGreaterThan(12_000);
  });
}

test("a picture of one's own becomes a wall of bricks", async ({ page }) => {
  await page.goto("/?show=picture");
  await shows(page, "show=picture&move=0");
  await page.waitForTimeout(1200);
  const before = await page.locator("#stage canvas").screenshot();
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
  await page.waitForTimeout(1200);
  expect((await page.locator("#stage canvas").screenshot()).equals(before)).toBe(false);
});

test("reads in Japanese", async ({ page }) => {
  await page.goto("/?show=octopus&lang=ja");
  await shows(page, "show=octopus&move=0");
  await expect(page.locator("#title-word")).toHaveText("作るものを選ぶ");
  await expect(page.locator("#name")).toHaveText("タコ");
  await expect(page.locator("#move")).toHaveText("動かす");
});

for (const theme of ["light", "dark"]) {
  test(`has no accessibility faults, and no sideways scroll, in ${theme}`, async ({ page }) => {
    await page.goto(`/?theme=${theme}&show=picture`);
    await shows(page, "show=picture&move=0");
    const found = await new AxeBuilder({ page }).analyze();
    expect(found.violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target).join(" | ")}`)).toEqual(
      [],
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
