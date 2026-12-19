import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
import { legacyShop as fresh, fixture, ticket } from "../../src/game.ts";
const server = await preview({ preview: { port: 4196, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
  p.on("dialog", (d) => d.accept());
  const read = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  const click = async (id) => {
    console.log(id);
    await p.locator("#" + id).waitFor();
    await p.evaluate((id) => document.getElementById(id).click(), id);
  };
  const shot = async (name) => {
    await p.waitForTimeout(1400);
    await p.screenshot({ path: "test-results/" + name + ".jpg" });
  };
  const g = fresh("Lagoon");
  g.xp = 400;
  g.camera = { x: 1, y: 0.4, z: 1.2 };
  g.fixtures = [fixture(0, -1, 2), fixture(12, 2, -1, 2)];
  g.boxes = [{ sku: 0, n: 6, basement: false }];
  await p.addInitScript((g) => {
    localStorage.setItem("ohpets.v9", JSON.stringify(g));
  }, g);
  await p.goto("http://localhost:4196/oh-pets-cozy-pet-shop/");
  await click("continue");
  await click("daily");
  await click("claim");
  await click("resume");
  assert.equal((await read()).cash, g.cash + 5000);
  await click("back");
  await click("fold");
  await click("lights");
  assert.deepEqual((await read()).lamps, [false, true]);
  await click("edit");
  await click("buy0");
  await click("place");
  assert.equal((await read()).fixtures.length, 3);
  assert.deepEqual((await read()).camera, g.camera);
  await click("plan");
  await shot("plan");
  await click("locate0");
  assert.equal((await read()).camera.x, -1.59);
  assert.ok((await read()).camera.y > 1);
  await shot("focused");
  await click("back");
  await click("order");
  await p.selectOption("#category", "3");
  assert.equal(await p.locator(".ware:visible").count(), 2);
  await click("licenses");
  await click("permit3");
  await click("catalogBack");
  assert.equal(await p.locator("#plus5").isEnabled(), true);
  const balance = (await read()).cash;
  await click("fill");
  assert.equal((await read()).cash, balance);
  await shot("supply");
  await click("resume");
  await click("staff");
  await shot("applicants");
  await click("recruit0");
  await click("dress0");
  await click("wear2");
  await shot("wardrobe");
  assert.deepEqual((await read()).staff[0].outfit, [2, 2, 2, 2, 2]);
  await click("staff");
  await click("career1");
  await click("recruit2");
  await click("resume");
  await shot("workers");
  await p.waitForFunction(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).log.stocked > 0,
    null,
    { timeout: 60000 },
  );
  const state = await read();
  assert.equal(state.staff[1].xp > 0, true);
  assert.equal(state.cash, balance - 20000 - 13000 - 25000 - 14000 - 20000);
  state.queue = [ticket(state, [0, 0, 0, 0, 0], 0, 0.55)];
  state.phase = "Closing";
  state.minutes = 1200;
  state.camera = { x: 2.7, y: 0.45, z: 1.22 };
  await p.evaluate(
    (state) => localStorage.setItem("ohpets.v9", JSON.stringify(state)),
    state,
  );
  await p.close();
  const second = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
  });
  second.on("pageerror", (e) => errors.push(e));
  await second.addInitScript((state) => {
    if (!localStorage.getItem("ohpets.v9"))
      localStorage.setItem("ohpets.v9", JSON.stringify(state));
  }, state);
  await second.goto("http://localhost:4196/oh-pets-cozy-pet-shop/");
  await second.tap("#continue");
  await second.waitForFunction(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).staff[0].xp > 0,
    null,
    { timeout: 60000 },
  );
  await second.screenshot({ path: "test-results/night.jpg" });
  await second.tap("#fold");
  await second.evaluate(() => document.getElementById("lights").click());
  await second.waitForTimeout(500);
  await second.screenshot({ path: "test-results/cashier.jpg" });
  await second.waitForFunction(
    () => JSON.parse(localStorage.getItem("ohpets.v9")).log.served === 1,
    null,
    { timeout: 60000 },
  );
  const end = await second.evaluate(() =>
    JSON.parse(localStorage.getItem("ohpets.v9")),
  );
  assert.equal(end.log.sales, state.queue[0].total);
  assert.equal(end.staff[0].xp, 17);
  assert.deepEqual(errors, []);
  console.log("Staff and management passed");
} finally {
  await browser.close();
  await server.close();
}
