import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
import { fresh } from "../../src/game.ts";
const server = await preview({ preview: { port: 4198, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 812, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  const legacy = fresh("Keep me");
  legacy.staff = [{ role: "Cleaner", name: "Mori", skill: 3 }];
  for (const k of ["lamps", "logins", "licenses", "clothes", "recent"])
    delete legacy[k];
  await p.addInitScript((g) => {
    localStorage.setItem("ohpets.v4", JSON.stringify(g));
    window.stages = [];
    new MutationObserver(() => {
      const label = document.getElementById("stage")?.textContent;
      if (label && window.stages.at(-1) !== label) window.stages.push(label);
    }).observe(document, { subtree: true, childList: true });
  }, legacy);
  await p.route("**/main-*.js", (route) => route.abort());
  await p.goto("http://localhost:4198/oh-pets-cozy-pet-shop/");
  await p.waitForSelector("#retry");
  assert.equal(await p.locator("#new").count(), 0);
  assert.deepEqual(
    await p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v4"))),
    legacy,
  );
  await p.unroute("**/main-*.js");
  await p.tap("#retry");
  await p.waitForSelector("#continue", { timeout: 60000 });
  const stages = await p.evaluate(() => window.stages);
  console.log(stages);
  assert.ok(stages[0].endsWith("0%") && stages.at(-1).endsWith("100%"));
  assert.equal(await p.evaluate(() => localStorage.getItem("ohpets.v7")), null);
  await p.tap("#continue");
  const migrated = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("ohpets.v7")),
  );
  assert.equal(migrated.staff[0].name, "Mori");
  assert.equal(migrated.cash, legacy.cash);
  assert.equal(migrated.name, legacy.name);
  assert.deepEqual(
    await p.evaluate(() => JSON.parse(localStorage.getItem("ohpets.v4"))),
    legacy,
  );
  console.log("Failure, retry, progress and save migration passed");
} finally {
  await browser.close();
  await server.close();
}
