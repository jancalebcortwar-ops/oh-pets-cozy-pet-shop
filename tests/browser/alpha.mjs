import { preview } from "vite";
import { chromium } from "playwright";
import { fresh, fixture, ticket } from "../../src/game.ts";
import { hire } from "../../src/team.ts";
import assert from "node:assert/strict";
const before = process.argv.includes("--before"),
  dir = "docs/v08/";
const server = await preview({build:{outDir:process.env.PETS_DIST||"dist"}, preview: { port: 4218, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 960, height: 540 },
    isMobile: true,
    hasTouch: true,
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.error(e);
    errors.push(e);
  });
const g=fresh("Honey Lane")
g.cash=g.log.opening=2000000;g.xp=7000
hire(g,0)
g.phase="Closing"
g.queue=[ticket(g,[0,1,0,1,0,1,0,1],1,.5),ticket(g,[0],2,.5),ticket(g,[1],3,.5)]
  const url = "http://localhost:4218/oh-pets-cozy-pet-shop/";
  await page.addInitScript((g) => {
    if (!localStorage.getItem("ohpets.v8"))
      localStorage.setItem("ohpets.v8", JSON.stringify(g));
  }, g);
  const click = async (id) => {
    await page.waitForSelector("#" + id);
    await page.evaluate((id) => document.getElementById(id).click(), id);
  };
  const shot = async (id) => {
    await page.waitForTimeout(1450);
    await page.screenshot({ path: dir + id + ".jpg", quality: 92 });
    console.log(id);
  };
  await page.goto(url, { waitUntil: "commit" });
  if (!before) {
    await page.waitForSelector("#boot");
    assert.equal(await page.locator("#new").count(), 0);
    await page.screenshot({ path: dir + "loading.jpg", quality: 95 });
  }
  await page.waitForSelector("#continue", { timeout: 60000 });
await click("continue")
await page.waitForFunction(()=>JSON.parse(localStorage.getItem("ohpets.v8")).queue[0].scan.some(Boolean),null,{timeout:90000})
await shot("employee")
await click("till")
await shot("queue")
await click("back")
await click("prices")
await click("raise0")
await shot("prices")
const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("ohpets.v8")))
assert.equal((await state()).auto[0],false)
await click("resume")
await click("edit")
await click("decor")
await shot("decor")
await click("section2")
await click("sample21")
const cash=(await state()).cash
await shot("preview")
await click("applyFinish")
assert.equal((await state()).cash,cash-7500)
await click("section1")
await click("sample31")
await shot("shopfront")
await click("applyFinish")
await click("section0")
await click("buy30")
await click("place")
assert.equal((await state()).fixtures.at(-1).type,30)
await click("back")
await shot("custom")
await page.reload()
await click("continue")
assert.deepEqual((await state()).design.active,[0,0,1,1])
assert.deepEqual(errors,[])
} finally{await browser.close();await server.httpServer.close()}
