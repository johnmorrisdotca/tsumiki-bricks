// The demo must never ask a lot of the machine: nothing is drawn at rest or out of sight, no graphics memory grows, and the canvas keeps within its budget.
import { COUNT_SCRIPT, canvasSize, gpuObjects, readCounts } from "@johnmorrisdotca/kazoku-ui/testing";
import { expect, type Page, test } from "@playwright/test";

const shows = (page: Page, show: string) =>
  expect(page.locator("#stage")).toHaveAttribute("data-shows", new RegExp(`^show=${show}&`), { timeout: 60_000 });
async function drew(page: Page, ms: number) {
  const before = await readCounts(page);
  await page.waitForTimeout(ms);
  const after = await readCounts(page);
  return {
    draws: after.draws - before.draws,
    asked: after.rafRequests - before.rafRequests,
    ran: after.rafCallbacks - before.rafCallbacks,
  };
}
test.beforeEach(async ({ page }) => {
  await page.addInitScript(COUNT_SCRIPT);
});

test("nothing is drawn at rest, and one frame waits at a time while it is turned", async ({ page }) => {
  await page.goto("/?show=rowing-boat");
  await shows(page, "rowing-boat");
  await page.waitForTimeout(1500);
  expect((await drew(page, 1200)).draws).toBe(0);
  const before = await readCounts(page);
  await page.locator("#stage canvas").hover();
  await page.mouse.down();
  for (let i = 1; i < 12; i++) await page.mouse.move(400 + i * 12, 400);
  await page.mouse.up();
  await page.waitForTimeout(1500);
  const after = await readCounts(page);
  expect(after.draws).toBeGreaterThan(before.draws);
  expect(
    Math.abs(after.rafRequests - before.rafRequests - (after.rafCallbacks - before.rafCallbacks)),
  ).toBeLessThanOrEqual(1);
});

test("nothing is drawn out of sight", async ({ page }) => {
  await page.goto("/?show=rowing-boat");
  await shows(page, "rowing-boat");
  await page.evaluate(() => {
    const space = document.createElement("div");
    space.style.height = "6000px";
    document.body.append(space);
    scrollTo(0, 6000);
  });
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector<HTMLElement>("#night")?.click());
  await page.waitForTimeout(800);
  expect((await drew(page, 1200)).draws).toBe(0);
});

test("changing models gives back what they took", async ({ page }) => {
  await page.goto("/?show=rowing-boat");
  await shows(page, "rowing-boat");
  const round = async () => {
    for (const show of ["tugboat", "dhow", "sailboat", "rowing-boat"]) {
      await page.locator(`#models [data-name="${show}"]`).click();
      await shows(page, show);
      await page.waitForTimeout(600);
    }
    const counts = await readCounts(page);
    return { objects: gpuObjects(counts), contexts: counts.contexts };
  };
  await round();
  const first = await round();
  expect(await round()).toEqual(first);
});

test("the canvas keeps to its budget on a 5K screen", async ({ browser }) => {
  const page = await browser.newPage({ viewport: { width: 2560, height: 1440 }, deviceScaleFactor: 2 });
  await page.goto("/?show=rowing-boat");
  await shows(page, "rowing-boat");
  const { pixels, side } = await canvasSize(page);
  expect(pixels).toBeLessThanOrEqual(6_100_000);
  expect(side).toBeLessThanOrEqual(4096);
  await page.close();
});

test("while it moves, one frame waits at a time, and it stops when told to or out of sight", async ({ page }) => {
  await page.goto("/?show=chromis&move=1");
  await shows(page, "chromis");
  await page.waitForTimeout(1500);
  const moving = await drew(page, 1200);
  expect(moving.draws).toBeGreaterThan(0);
  expect(Math.abs(moving.asked - moving.ran)).toBeLessThanOrEqual(1);
  await page.locator("#move").click();
  await page.waitForTimeout(800);
  expect((await drew(page, 1200)).draws).toBe(0);
  await page.locator("#move").click();
  await page.evaluate(() => {
    const space = document.createElement("div");
    space.style.height = "6000px";
    document.body.append(space);
    scrollTo(0, 6000);
  });
  await page.waitForTimeout(1200);
  expect((await drew(page, 1200)).draws).toBe(0);
});
