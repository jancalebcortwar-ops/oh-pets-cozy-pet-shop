import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import {
  fresh,
  fixture,
  ticket,
  place,
  expand,
  goods,
  clockStep,
} from "../../src/game.ts";
import { license } from "../../src/team.ts";
const server = await preview({
  preview: { port: 4207, strictPort: true },
  build: { outDir: process.env.PETS_DIST || "dist" },
});
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
let page;
const click = async (id) => {
  console.log(id);
  await page.locator("#" + id).tap({ timeout: 60000 });
};
const shot = async (name) => {
  await page.waitForTimeout(1300);
  await page.screenshot({
    path: "test-results/operations/" + name + ".jpg",
    quality: 90,
  });
};
const state = () =>
  page.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
async function load(g) {
  if (page) await page.close();
  page = await browser.newPage({
    viewport: { width: 960, height: 540 },
    isMobile: true,
    hasTouch: true,
  });
  page.on("pageerror", (err) => {
    console.log(err);
    errors.push(err);
  });
  page.on("dialog", (d) =>
    d.accept(d.type() === "prompt" ? "Maple" : undefined),
  );
  await page.addInitScript((g) => {
    if (!localStorage.getItem("ohpets.v9"))
      localStorage.setItem("ohpets.v9", JSON.stringify(g));
  }, g);
  await page.goto("http://localhost:4207/oh-pets-cozy-pet-shop/");
  await click("continue");
  await page.waitForSelector("#boot", { state: "detached" });
}
try {
  if (!process.env.SKIP_PET) {
    const g = fresh("Maple & Co.");
    g.boxes = [{ sku: 0, n: 6 }];
    g.dirt = [{ x: -1, z: 0, bits: 65535, style: 2 }];
    g.clean = false;
    await load(g);
    await click("back");
    await shot("spill");
    await page.touchscreen.tap(383, 317);
    await page.waitForSelector("#coverage", { timeout: 6000 });
    await shot("mop");
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, x, y) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: x ? [{ x, y }] : [],
      });
    for (const y of [328, 237, 194]) {
      await touch("touchStart", 330, y);
      for (let x = 355; x < 640; x += 34) await touch("touchMove", x, y);
      await touch("touchEnd");
      if (y === 328) {
        const d = (await state()).dirt[0];
        assert.ok(d.bits > 0 && d.bits < 65535);
        await shot("partial");
      }
      if (!(await state()).dirt.length) break;
    }
    assert.equal((await state()).dirt.length, 0);
    await click("fold");
    await click("pet");
    await click("adopt");
    await click("pet");
    await click("stroke");
    await shot("dog");
    await click("back");
    await click("pet");
    await click("feed");
    await shot("feeding");
    assert.equal((await state()).boxes[0].n, 5);
    await click("back");
    for (const id of ["missions", "mail", "settings"]) {
      await click(id);
      await shot(id);
      await click("resume");
    }
  }
  const shop = fresh("Maple & Co.");
  shop.xp = 5050;
  shop.log.opening = shop.cash = 2000000;
  for (const i of [1, 3, 4, 7, 8]) assert.ok(license(shop, i));
  for (const [index, type] of [19, 4, 21, 5, 8].entries()) {
    const f = fixture(type, [-1, 0, 1, 3, -3][index], index === 4 ? 0 : 2);
    assert.ok(place(shop, f));
    f.bins.forEach((b, k) =>
      Object.assign(b, { sku: [0, 1, 5, 7, 15][index], n: k + 1 }),
    );
  }
  assert.ok(place(shop, fixture(20, -1, -2, 2)));
  await load(shop);
  await click("back");
  await shot("shelves");
  await click("order");
  await click("licenses");
  await shot("licenses");
  await click("catalogBack");
  await click("resume");
  await click("edit");
  await click("expand");
  await shot("preview");
  await click("wing0");
  assert.equal((await state()).wing, 2);
  await click("back");
  await click("fold");
  await click("plan");
  await click("locate4");
  await shot("expanded");
  const end = structuredClone(shop);
  end.minutes = 1259.8;
  end.phase = "Open";
  const q = ticket(end, [0, 0], 0, 0.9);
  q.lane = 1;
  end.queue = [q];
  end.fixtures[1].bins[1].n = 0;
  await load(end);
  await shot("closing");
  assert.equal((await state()).phase, "Closing");
  await page.reload();
  await click("continue");
  await page.waitForSelector("#boot", { state: "detached" });
  await click("till");
  await page.waitForTimeout(1600);
  await shot("express");
  for (const x of [219, 308]) await page.touchscreen.tap(x, 232);
  await click("pay");
  assert.equal((await state()).log.served, 1);
  await click("back");
  await page.waitForSelector("#next", { timeout: 90000 });
  await shot("receipt");
  await page.locator("#next").scrollIntoViewIfNeeded();
  await shot("profit");
  await click("next");
  assert.equal((await state()).day, 2);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
