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
  // A browser with no usable GL must still reach settings and expose Retry.
  const blocked = await browser.newPage({
    viewport: { width: 873, height: 393 },
    isMobile: true,
    hasTouch: true,
  });
  await blocked.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes("webgl")) return null;
      return get.call(this, type, ...args);
    };
  });
  await blocked.goto("http://localhost:4198/oh-pets-cozy-pet-shop/");
  await blocked.tap("#settings");
  await blocked.tap("#resume");
  await blocked.tap("#new");
  await blocked.tap("#start");
  await blocked.waitForSelector("#retry");
  assert.equal(
    await blocked.evaluate(() => localStorage.getItem("ohpets.v9")),
    null,
  );
  await blocked.close();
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
  assert.equal(await p.evaluate(() => localStorage.getItem("ohpets.v9")), null);
  await p.tap("#settings");
  assert.equal(await p.innerText("#opt-quality"), "Low");
  await p.tap("#opt-quality");
  assert.equal(await p.innerText("#opt-quality"), "Medium");
  await p.tap("#resume");
  await p.route("**/runtime-*.js", (route) => route.abort());
  await p.tap("#continue");
  await p.waitForSelector("#retry");
  assert.equal(await p.evaluate(() => localStorage.getItem("ohpets.v9")), null);
  await p.unroute("**/runtime-*.js");
  await p.tap("#retry");
  await p.tap("#settings");
  assert.equal(await p.innerText("#opt-quality"), "Medium");
  await p.tap("#resume");
  await p.tap("#continue");
  await p.waitForSelector("#boot", { state: "detached" });
  const stages = await p.evaluate(() => window.stages);
  console.log(stages);
  assert.ok(stages[0].endsWith("0%") && stages.at(-1).endsWith("100%"));
  const migrated = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("ohpets.v9")),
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
