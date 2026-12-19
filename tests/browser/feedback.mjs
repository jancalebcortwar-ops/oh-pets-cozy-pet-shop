import assert from "node:assert/strict";
import { preview } from "vite";
import { chromium } from "playwright";
import { legacyShop as fresh, closeDay } from "../../src/game.ts";
import { enter, finishSearch, review } from "../../src/demand.ts";

const game = fresh("Apple");
const visit = enter(game, 0);
visit.list = [{ sku: 1, n: 2, limit: 13000, picked: [], alternatives: [] }];
finishSearch(game, visit);
review(game, visit);
game.phase = "Closing";
closeDay(game);
game.history.push({
  day: 1,
  log: game.log,
  reviews: game.reviews,
  cash: game.cash,
});
const server = await preview({ preview: { port: 4195, strictPort: true } });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 800, height: 450 },
    hasTouch: true,
    isMobile: true,
  });
  await p.addInitScript((game) => {
    if (!localStorage.getItem("ohpets.v9"))
      localStorage.setItem("ohpets.v9", JSON.stringify(game));
  }, game);
  await p.goto("http://localhost:4195/oh-pets-cozy-pet-shop/");
  await p.tap("#continue");
  await p.tap("#openNotes");
  await p.tap("#page4");
  await p.tap("#suggest1");
  assert.ok(await p.locator("#plus1").isVisible());
  assert.equal(await p.locator("#qty1").innerText(), "0");
  assert.equal(await p.locator("#checkout").isDisabled(), true);
  const saved = await p.evaluate(() =>
    JSON.parse(localStorage.getItem("ohpets.v9")),
  );
  assert.equal(saved.cash, game.cash);
  assert.deepEqual(saved.pending, []);
  await p.tap("#resume");
  await p.tap("#next");
  await p.tap("#back");
  await p.reload();
  await p.tap("#continue");
  await p.tap("#back");
  await p.tap("#book");
  await p.tap("#page5");
  await p.tap("#history");
  await p.tap("summary");
  await p
    .getByText("Kitty Bites was not offered.", { exact: false })
    .first()
    .waitFor();
  console.log("Recommendation and archived review passed");
} finally {
  await browser.close();
  await server.close();
}
