import {
  type Game,
  type Point,
  earn,
  level,
  sum,
  goods,
  entry,
  front,
  path,
  sells,
  key,
} from "./game.ts";
export type Patch = Game["dirt"][number];
export const styles = ["Footprints", "Dust", "Spill", "Paw prints", "Litter"];
export function dirtStep(g: Game, dt: number) {
  if (g.phase !== "Open" || dt <= 0) return;
  g.dirtIn -= dt;
  if (g.dirtIn <= 0) {
    track(g);
    g.dirtIn = 120 + 120 * Math.random();
  }
}
export function track(g: Game) {
  if (g.dirt.length >= 3 + Math.floor(g.wing / 3)) return;
  const targets = [
    entry,
    ...g.fixtures
      .filter((f) => sells(f) || !f.bins.length)
      .map((f) => front(f, f.r)),
    { x: 0, z: 0 },
    { x: -2, z: 1 },
  ];
  const point = targets.find(
    (p) =>
      !g.dirt.some((d) => key(d) === key(p)) &&
      path(g.fixtures, entry, p, g.wing),
  );
  if (point) {
    g.dirt.push({
      x: point.x,
      z: point.z,
      bits: 65535,
      style: Math.floor(g.visits / 3) % 5,
    });
    g.clean = false;
  }
}
export function wipe(g: Game, p: Patch, mask: number) {
  if (!g.dirt.includes(p)) return false;
  p.bits &= ~mask;
  if (p.bits) return false;
  g.dirt.splice(g.dirt.indexOf(p), 1);
  g.dirtIn = Math.max(120, g.dirtIn);
  g.log.cleaned++;
  g.clean = !g.dirt.length;
  earn(g, 2);
  return true;
}
export const happy = (g: Game) =>
  !!g.dog && Math.min(g.dog.joy, g.dog.food, g.dog.water) >= 60;
export function care(g: Game, id: string) {
  const d = g.dog;
  if (!d) return false;
  if (id === "feed") {
    const b = g.boxes.find((b) => b.n && [0, 3, 26].includes(b.sku));
    if (!b || d.food >= 100) return false;
    g.log.care += goods[b.sku].cost;
    if (d.food <= 65) {
      earn(g, 3);
      g.log.fed++;
    }
    d.food = 100;
    if (b.credits) b.credits--;
    if (!--b.n) g.boxes.splice(g.boxes.indexOf(b), 1);
  } else if (id === "water") {
    if (d.water >= 100) return false;
    d.water = 100;
  } else if (id === "play") {
    if (d.energy < 15) return false;
    d.energy -= 15;
  } else if (id !== "stroke") return false;
  d.joy = Math.min(100, d.joy + 10);
  d.bond++;
  return true;
}
export function missions(g: Game, dirt = true) {
  const l = g.log,
    daily: [string, number, number][] = [
      ["Serve shoppers", l.served, 3],
      ["Stock products", l.stocked, 6],
      ["Sell items", sum(l.sold), 5],
      g.dog
        ? ["Feed your companion", l.fed, 1]
        : level(g) >= 10 && g.day % 2 === 0
          ? ["Ship a parcel", Number(l.orders > 0), 1]
          : dirt && g.day % 2 === 1
            ? ["Mop a patch", l.cleaned, 1]
            : ["Order a box", l.ordered, 1],
    ];
  const long: [string, number, number][] = [
    ["First day", g.day - 1, 1],
    ["Neighborhood favorite", g.lifetime.served + l.served, 100],
    ["Product expert", g.lifetime.sold + sum(l.sold), 500],
    ["Reach level five", level(g), 5],
    ["Fast paws", Math.max(g.lifetime.best, l.best), 20],
    ["Courier club", g.completed.length, 10],
  ];
  return [...daily, ...long].map(([title, value, target], i) => ({
    title,
    value,
    target,
    id: i < 4 ? g.day + "-" + i : "life" + i,
    amount: i < 4 ? 2000 : 10000,
  }));
}
export function bank(g: Game, dirt: boolean) {
  for (const m of missions(g, dirt))
    if (
      m.value >= m.target &&
      !g.claimed.includes(m.id) &&
      !g.savedRewards.includes(m.id)
    )
      g.savedRewards.push(m.id);
}
export const anniversaries = [7, 14, 30, 60];
export function collectReward(g: Game, id: string) {
  if (g.claimed.includes(id) || g.phase === "Report") return false;
  if (id.startsWith("gift")) {
    if (!anniversaries.some((n) => g.day > n && id === "gift" + n))
      return false;
    g.log.gifts += 15000;
    g.cash += 15000;
  } else {
    if (!g.savedRewards.includes(id)) return false;
    const amount = id.startsWith("life") ? 10000 : 2000;
    earn(g, id.startsWith("life") ? 50 : 20);
    g.log.rewards += amount;
    g.cash += amount;
    g.savedRewards.splice(g.savedRewards.indexOf(id), 1);
  }
  g.claimed.push(id);
  return true;
}
