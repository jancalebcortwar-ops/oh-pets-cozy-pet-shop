import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  hasTouch: true,
  isMobile: true,
  viewport: { width: 960, height: 540 },
});
const errors = [];
p.on("pageerror", (e) => errors.push(e));
await p.goto("http://localhost:4173/oh-pets-cozy-pet-shop/");
const shot = async (name) => {
  await p.waitForTimeout(800);
  await p.screenshot({ path: "test-results/" + name + ".jpg" });
};
await p.waitForSelector("#new", { timeout: 20000 });
await shot("menu");
await p.click("#new");
await p.click("#start");
await shot("shop");
const tap = async (x, y) => p.touchscreen.tap(x, y);
const click = async (id) => p.click("#" + id);
const wait = async (text) =>
  p.getByText(text, { exact: false }).first().waitFor({ timeout: 60000 });
await tap(125, 375);
await click("unpack");
await tap(637, 123);
await wait("Stocked 6");
await click("toggle");
await wait("Tap the checkout");
await shot("open");
await tap(778, 369);
await wait("Tap the bag");
await shot("till");
await tap(245, 277);
await wait("Tap PAY");
await tap(734, 281);
await wait("₱14,770");
await click("toggle");
await click("finish");
await wait("₱45");
await shot("report");
await click("next");
await wait("Day 2");
await p.reload();
await click("continue");
await wait("Day 2");
await wait("₱14,770");
if (errors.length) throw errors[0];
console.log("Passed full day and reload");
await b.close();
