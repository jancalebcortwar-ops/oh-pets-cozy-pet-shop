import assert from "node:assert/strict";
import {
  fresh,
  fixture,
  rowCapacity,
  place,
  expand,
  ticket,
  threshold,
} from "../../src/game.ts";
import { license } from "../../src/team.ts";
export function savedShop(scenario) {
  if (scenario === "empty") return fresh("Early morning");
  const game = fresh("Busy Paws");
  game.xp = threshold(20);
  game.log.opening = game.cash = 2000000;
  for (const id of [1, 3, 4, 7, 8]) assert.ok(license(game, id));
  for (const [i, type] of [19, 4, 21, 5, 8].entries()) {
    const f = fixture(type, [-1, 0, 1, 3, -3][i], i === 4 ? 0 : 2);
    assert.ok(place(game, f));
    f.tier = 5;
    f.bins.forEach((b, j) =>
      Object.assign(b, { sku: [0, 1, 5, 7, 15][i], n: rowCapacity(f, j) }),
    );
  }
  if (scenario === "expanded") {
    assert.ok(expand(game, 0));
    assert.ok(expand(game, 1));
    for (const [type, x, z, r = 0] of [
      [16, 4, 1],
      [17, 5, 0],
      [18, 6, 2],
      [20, -1, -2, 2],
    ])
      assert.ok(place(game, fixture(type, x, z, r)));
    game.queue = [0, 1, 2, 3].map((who) => ({
      ...ticket(game, [0], who, 0.9),
      lane: who >> 1,
    }));
    game.visits = 4;
    game.camera.x = 2.5;
  }
  game.phase = "Open";
  return game;
}
