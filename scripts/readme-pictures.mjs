// The README's pictures and the family's thumbnails, taken from the built demo: pnpm pictures.
import { takePictures } from "./readme-pictures-lib.mjs";

const drawn = async (page) => {
  await page.waitForTimeout(200);
  await page.waitForSelector("#scene[data-still]", { timeout: 90_000 });
};
// from the top of the page down to the buttons under the model
const whole = async (page) => {
  await drawn(page);
  const low = await page.locator(".stage").evaluate((one) => one.getBoundingClientRect().bottom + scrollY);
  await page.setViewportSize({ width: 390, height: Math.ceil(low) });
  await drawn(page);
};
const model = (subject, id, view = "") => ({
  subject,
  views: ["desk"],
  url: `/${id}/?lang=en${view}`,
  target: "#scene",
  prepare: drawn,
});

// The card shows several models side by side, so each is taken from the embed page without its ground, cut to what is drawn, and laid in one row.
const ROW = [
  ["clownfish", 330],
  ["town-house", 430],
  ["tugboat", 390],
];
const bare =
  "html, body { background: none !important } #scene { position: fixed; inset: 0; height: 100% } #name, kazoku-page-credits { visibility: hidden }";
const row = async (page, { icon }) => {
  const host = new URL(page.url()).origin;
  const taken = [];
  for (const [id, width] of icon ? [["town-house", 480]] : ROW) {
    await page.setViewportSize({ width: 640, height: 640 });
    await page.goto(`${host}/embed.html?show=${id}&lang=en&move=0`);
    await page.addStyleTag({ content: bare });
    await drawn(page);
    taken.push({ width, png: (await page.screenshot({ omitBackground: true })).toString("base64") });
  }
  await page.setViewportSize({ width: 1400, height: 800 });
  await page.evaluate(async (pictures) => {
    const row = document.createElement("div");
    row.id = "row";
    row.style.cssText = "display: inline-flex; align-items: flex-end; gap: 14px";
    for (const { width, png } of pictures) {
      const image = new Image();
      image.src = `data:image/png;base64,${png}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width, canvas.height] = [image.width, image.height];
      const brush = canvas.getContext("2d", { willReadFrequently: true });
      brush.drawImage(image, 0, 0);
      const { data } = brush.getImageData(0, 0, canvas.width, canvas.height);
      let [left, top, right, low] = [canvas.width, canvas.height, 0, 0];
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 8) continue;
        const [x, y] = [((i - 3) / 4) % canvas.width, Math.floor((i - 3) / 4 / canvas.width)];
        [left, top, right, low] = [Math.min(left, x), Math.min(top, y), Math.max(right, x + 1), Math.max(low, y + 1)];
      }
      [canvas.width, canvas.height] = [right - left, low - top];
      canvas.getContext("2d").drawImage(image, -left, -top);
      canvas.style.width = `${width}px`;
      row.append(canvas);
    }
    document.body.style.cssText = "display: block; height: auto; margin: 0";
    document.body.replaceChildren(row);
  }, taken);
};

await takePictures({
  only: process.argv.length > 2 ? process.argv.slice(2) : undefined,
  shots: [
    { subject: "hero", views: ["desk"], url: "/town-house/?lang=en", height: 1270, prepare: drawn },
    { subject: "hero", views: ["phone"], url: "/clownfish/?lang=en", prepare: whole },
    model("night", "town-house", "&night=1"),
    model("reef", "reef"),
    model("dhow", "dhow"),
    model("dragon", "dragon"),
    model("picture", "picture"),
    { ...model("clock", "clock"), init: () => (Date.prototype.toTimeString = () => "10:45:00") },
    { subject: "embed", views: ["desk"], url: "/use/?lang=en", target: "kazoku-embed-panel" },
  ],
  thumbnail: { url: "/embed.html?lang=en", target: "#row", label: "Tsumiki Bricks 積み木", prepare: row },
});
