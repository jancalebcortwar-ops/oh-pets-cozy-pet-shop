import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { fixture, fresh } from "../../src/game.ts";

// Wall-clock verification. Allow the complete shift, and additional time for
// the last shopper to leave. The empty shelf avoids unattended payments.
const server = await preview({ preview: { port: 4298, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 873, height: 393 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e));
  const g = fresh("Willow");
  g.fixtures.push(fixture(19, 0, 2));
  await p.addInitScript((g) => {
    localStorage.setItem("ohpets.v9", JSON.stringify(g));
    localStorage.setItem(
      "ohpets.options9",
      JSON.stringify({ quality: "Low", battery: "On" }),
    );
  }, g);
  await p.goto("http://localhost:4298/oh-pets-cozy-pet-shop/");
  const click = async (id) => {
    await p.waitForSelector("#" + id, { timeout: 90000 });
    await p.evaluate((id) => document.getElementById(id).click(), id);
  };
  await click("continue");
  await click("back");
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v9")));
  await p.evaluate(() => {
    const start = performance.now();
    window.steps = [];
    const observer = new MutationObserver(() => {
      const text = document.querySelector("#clock")?.textContent;
      if (text && steps.at(-1)?.[0] !== text)
        steps.push([text, (performance.now() - start) / 1000]);
      if (text === "21:00") observer.disconnect();
    });
    observer.observe(document.querySelector("main"), {
      childList: true,
      subtree: true,
    });
    document.getElementById("toggle").click();
  });
  await p.waitForFunction(() => steps.length > 1, null, { timeout: 30000 });
  console.log("First ticks", await p.evaluate(() => steps));
  await p.waitForFunction(() => steps.at(-1)?.[0] === "21:00", null, {
    timeout: 430000,
    polling: 1000,
  });
  const steps = await p.evaluate(() => steps);
  console.log("Clock observations", steps.length, steps.at(-1));
  assert.ok(steps.at(-1)[1] > 385 && steps.at(-1)[1] < 400);
  assert.ok(steps.every(([time]) => time.endsWith("0")));
  await p.waitForSelector("#next", { timeout: 120000 });
  const s = await state();
  console.log(
    "Day",
    s.day,
    s.phase,
    "visits",
    s.visits,
    "reviews",
    s.reviews.length,
    "dirt",
    s.dirt.length,
    "electricity",
    s.log.electricity,
  );
  assert.equal(s.phase, "Report");
  assert.ok(s.visits > 0);
  assert.equal(s.trips.length + s.queue.length + s.departures.length, 0);
  assert.equal(s.log.electricity, 2340);
  assert.ok(s.dirt.length >= 1 && s.dirt.length <= 3);
  await click("next");
  assert.equal((await state()).day, 2);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
