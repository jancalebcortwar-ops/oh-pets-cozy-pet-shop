import test from "node:test";
import assert from "node:assert/strict";
import {
  legacyShop as fresh,
  goods,
  fixture,
  licensed,
  order,
} from "../src/game.ts";
import {
  practice,
  hire,
  migrateTeam,
  license,
  applicants,
  claim,
} from "../src/team.ts";
test("Level 5 recruitment is explicit, unique and prepaid", () => {
  const g = fresh("Mint");
  g.xp = 399;
  assert.equal(hire(g, 0), false);
  assert.deepEqual(g.staff, []);
  g.xp++;
  const cash = g.cash;
  assert.ok(hire(g, 1));
  assert.equal(g.cash, cash - applicants[1].fee - applicants[1].salary);
  assert.equal(g.staff[0].name, applicants[1].name);
  assert.equal(hire(g, 1), false);
  assert.equal(hire(g, 6), false);
  const w = g.staff[0];
  practice(w, 49);
  assert.equal(w.skill, 1);
  practice(w, 2);
  assert.equal(w.skill, 2);
  assert.equal(w.role, "Cashier");
  assert.equal(w.xp, 1);
  assert.equal(w.salary, applicants[1].salary);
});
test("v4 migration preserves old staff, both floors, delivery, demand and unlocked products", () => {
  const old = fresh("Fern");
  old.staff = [{ name: "Mimi", role: "Cleaner", skill: 3 }];
  old.fixtures.push(fixture(1, 0, 2));
  old.pending.push({ skus: [7, 3], done: 1, remaining: 0 });
  old.boxes.push({ sku: 7, n: 2, basement: true });
  old.history.push({ day: 1, reviews: [] });
  old.phone = { accepted: true, items: [{ sku: 0, state: "packed" }] };
  for (const k of ["licenses", "lamps", "logins", "clothes", "recent"])
    delete old[k];
  const before = structuredClone(old);
  const g = migrateTeam(old);
  assert.deepEqual(old, before);
  for (const k of [
    "boxes",
    "history",
    "phone",
    "pending",
    "fixtures",
    "camera",
    "lowerCamera",
    "cash",
    "xp",
    "day",
  ])
    assert.deepEqual(g[k], old[k]);
  assert.equal(g.staff[0].role, "Cleaner");
  assert.equal(g.staff[0].skill, 3);
  assert.equal(g.staff[0].salary, 19000);
  assert.ok(licensed(g, 9));
  assert.equal(hire(g, 1), false);
  old.xp = 200;
  assert.ok(goods.every((a, i) => licensed(migrateTeam(old), i)));
});
test("paid collections require level, money and one purchase before orders", () => {
  const g = fresh("Pine"),
    cart = goods.map((_, i) => +(i === 5));
  assert.ok(licensed(g, 0) && licensed(g, 1) && licensed(g, 2));
  assert.equal(license(g, 10), false);
  assert.equal(order(g, cart), false);
  assert.equal(g.cash, 1500000);
  assert.equal(license(g, 3), false);
  g.xp = 300;
  assert.ok(license(g, 3));
  assert.equal(license(g, 3), false);
  assert.equal(g.cash, 1440000);
  assert.ok(order(g, cart));
  assert.equal(g.pending[0].remaining, 15);
  assert.equal(g.boxes.length, 0);
});
test("calendar streak survives gaps, reload and repeat claims", () => {
  let g = fresh("Tea");
  assert.ok(claim(g, "Mon Jan 05 2026"));
  g = JSON.parse(JSON.stringify(g));
  g.day++;
  assert.equal(claim(g, "Mon Jan 05 2026"), false);
  for (let i = 10; i < 16; i++) assert.ok(claim(g, "Jan " + i));
  assert.equal(g.cash, 1637500);
  assert.equal(claim(g, "Jan 16"), false);
});
