import { band } from "./pricing.ts";
import { licensed } from "./game.ts";
import { happy } from "./daily.ts";
import {
  basketSize,
  level,
  goods,
  sells,
  fits,
  reserve,
  type Game,
  type Fixture,
  type Ticket,
} from "./game.ts";
export const names = ["Mika", "Theo", "Luna", "Pia", "Sam", "Emi"];
const profiles = [
  ["Puppy parent", 0, 120],
  ["Bargain hunter", 1, 105],
  ["Snack scout", 2, 115],
  ["Bulk shopper", 3, 135],
  ["Brand loyalist", 4, 145],
  ["Curious neighbor", 5, 125],
] as const;
export type Reason = "sold out" | "not offered" | "over budget" | "locked";
export type Wish = {
  sku: number;
  n: number;
  limit: number;
  alternatives: number[];
  picked: number[];
  reason?: Reason;
};
export type Visit = {
  who: number;
  habit: string;
  favorite: number;
  list: Wish[];
  seen: number[];
  waiting: number;
  done: boolean;
};
export type Review = {
  who: number;
  list: Wish[];
  stars: number;
  positive: string;
  issue: string;
  bought: boolean;
  complete: boolean;
};
export type Summary = {
  day: number;
  reviews: Review[];
  log: Game["log"];
  cash: number;
};
const random = <T>(a: T[]) => a[Math.floor(Math.random() * a.length)];
export function enter(g: Game, who: number) {
  const [habit, favorite, percent] = profiles[who];
  const local = goods.map((_, i) => i).filter((i) => licensed(g, i));
  const shelves = g.fixtures
    .filter(sells)
    .flatMap((f) => f.bins)
    .filter((b) => b.sku >= 0)
    .map((b) => b.sku);
  const common = shelves.length
    ? random([...shelves, ...shelves.filter((i) => band(g, i) === 0)])
    : favorite;
  const primary =
    shelves.includes(favorite) || Math.random() < 0.18 ? favorite : common;
  const amount = basketSize(g);
  const list: Wish[] = [];
  function add(sku: number, n: number) {
    if (list.some((a) => a.sku === sku)) return;
    const a = goods[sku];
    list.push({
      sku,
      n,
      limit: Math.round(
        (g.market[sku] * Math.min(139, Math.max(110, percent))) / 100,
      ),
      alternatives:
        who === 4
          ? []
          : local.filter(
              (i) =>
                i !== sku &&
                goods[i].cat === a.cat &&
                (!["Toys", "Beds"].includes(a.cat) ||
                  goods[i].shape === a.shape),
            ),
      picked: [],
    });
  }
  add(primary, who === 3 ? amount : Math.ceil(amount * 0.65));
  if (amount > list[0].n || Math.random() < 0.6)
    add(random(local), Math.max(1, amount - list[0].n));
  if (Math.random() < 0.22) add(favorite, 1);
  const future = goods.findIndex((a) => a.level === level(g) + 1);
  if (future >= 0 && Math.random() < 0.09) add(future, 1);
  const v: Visit = {
    who,
    habit,
    favorite,
    list,
    seen: [],
    waiting: 0,
    done: false,
  };
  g.trips.push(v);
  g.visits++;
  return v;
}
export function reason(g: Game, w: Wish): Reason {
  if (!licensed(g, w.sku) && goods[w.sku].level > level(g)) return "locked";
  const slots = g.fixtures
    .filter(sells)
    .flatMap((f) => f.bins)
    .filter((b) => b.sku === w.sku);
  if (slots.some((b) => b.n) && g.prices[w.sku] > w.limit) return "over budget";
  return slots.length || g.offered.includes(w.sku) || w.picked.includes(w.sku)
    ? "sold out"
    : "not offered";
}
export function destination(g: Game, v: Visit) {
  const rows = g.fixtures.filter((f, i) => sells(f) && !v.seen.includes(i));
  const wants = v.list.filter(
    (w) => w.n > w.picked.length && w.reason !== "locked",
  );
  for (const exact of [true, false])
    for (const w of wants) {
      const f = rows.find((f) =>
        f.bins.some(
          (b) =>
            b.n && (exact ? b.sku === w.sku : w.alternatives.includes(b.sku)),
        ),
      );
      if (f) return f;
    }
  return (
    rows.find((f) => wants.some((w) => f.bins.some((b) => b.sku === w.sku))) ??
    (v.seen.length < 2
      ? rows.find((f) => wants.some((w) => fits(f, w.sku)))
      : undefined) ??
    (!v.seen.length ? rows[0] : undefined)
  );
}
export function inspect(g: Game, v: Visit, f: Fixture) {
  const j = g.fixtures.indexOf(f);
  if (j < 0 || !sells(f) || v.seen.includes(j) || v.done) return [];
  v.seen.push(j);
  const items: number[] = [];
  for (const exact of [true, false])
    for (const w of v.list) {
      if (w.picked.length >= w.n) continue;
      if (reason(g, w) === "locked") {
        w.reason = "locked";
        continue;
      }
      if (
        !exact &&
        g.fixtures.some(
          (a) =>
            sells(a) &&
            a.bins.some(
              (b) => b.sku === w.sku && b.n && g.prices[b.sku] <= w.limit,
            ),
        )
      )
        continue;
      for (const b of f.bins) {
        if (
          !b.n ||
          band(g, b.sku) === 3 ||
          g.prices[b.sku] > w.limit ||
          (exact ? b.sku !== w.sku : !w.alternatives.includes(b.sku))
        )
          continue;
        if (!exact) w.reason ??= reason(g, w);
        while (b.n && w.picked.length < w.n) {
          b.n--;
          items.push(b.sku);
          w.picked.push(b.sku);
        }
      }
    }
  if (items.length)
    reserve(
      g,
      items,
      v.who,
      g.queue.find((q) => q.who === v.who),
    );
  return items;
}
export function finishSearch(g: Game, v: Visit) {
  for (const w of v.list) if (w.picked.length < w.n) w.reason ??= reason(g, w);
  v.done = true;
}
export function review(g: Game, v: Visit, q?: Ticket) {
  if (!g.trips.includes(v) || !v.done) return;
  const wanted = v.list.filter((w) => w.reason !== "locked");
  const missing = wanted.find((w) => w.picked.length < w.n);
  const complete = !!wanted.length && !missing;
  const issue = missing
    ? goods[missing.sku].name + " was " + missing.reason + "."
    : v.waiting > 60
      ? "Checkout took a while."
      : q && q.errors > 1
        ? "It took a few tries to get my change."
        : !g.clean
          ? "A quick sweep would be lovely."
          : "";
  const positive = q
    ? complete && new Set(q.items).size > 1
      ? "I found everything in one stop!"
      : q.method === "Cash" && q.amount > q.total
        ? "My change was right."
        : q.items.includes(v.favorite)
          ? "I found my favorite " + goods[v.favorite].name + "!"
          : v.waiting < 12
            ? "Quick checkout!"
            : "I found something to take home."
    : "";
  const stars = Math.max(
    1,
    5 -
      (missing ? 1 : 0) -
      (!q && missing ? 1 : 0) -
      Number(g.dirt.length >= 2) -
      Number(v.waiting > 60) -
      Number(!!q && q.errors > 1),
  );
  g.reviews.push({
    who: v.who,
    list: v.list,
    bought: !!q,
    complete,
    stars,
    issue,
    positive:
      happy(g) && v.who % 3 === 0
        ? "Your pup made my day! " + positive
        : positive,
  });
  g.rating = Math.max(1, Math.min(5, g.rating * 0.96 + stars * 0.04));
  g.trips.splice(g.trips.indexOf(v), 1);
}
export function demand(reviews: Review[]) {
  const rows = goods.map((a, sku) => ({
    sku,
    requested: 0,
    sold: 0,
    substituted: 0,
    miss: 0,
    lost: 0,
    "sold out": 0,
    "over budget": 0,
    "not offered": 0,
    locked: 0,
  }));
  for (const v of reviews)
    for (const w of v.list) {
      const r = rows[w.sku];
      r.requested += w.n;
      if (v.bought)
        for (const i of w.picked) {
          rows[i].sold++;
          if (i !== w.sku) r.substituted++;
        }
      const left = w.n - w.picked.length;
      r.miss += left;
      if (w.reason)
        r[w.reason] += left + w.picked.filter((i) => i !== w.sku).length;
      if (w.reason === "sold out" || w.reason === "not offered")
        r.lost += left * goods[w.sku].price;
    }
  return rows
    .filter((r) => r.requested || r.sold)
    .sort((a, b) => b.requested - a.requested);
}
