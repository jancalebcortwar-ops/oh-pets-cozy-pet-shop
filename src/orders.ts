import {
  entry,
  path,
  front,
  kind,
  earn,
  level,
  sells,
  storeBox,
  goods,
  available,
  groundLimit,
  legacyShop as fresh,
  sum,
  type Phone,
  type Game,
  type Fixture,
} from "./game.ts";
export function upgrade(old: Game | null) {
  if (!old) return null;
  const state = Object.assign(fresh(old.name), structuredClone(old));
  state.boxes.forEach((b, i) => (b.basement = i >= groundLimit));
  const prior = old.phone as unknown as {
    sku: number;
    n: number;
    packed: number;
    value: number;
    accepted: boolean;
  } | null;
  if (prior) {
    state.phone = prior.accepted
      ? {
          customer: "Mika",
          accepted: true,
          value: prior.value,
          tip: 3000,
          sealed: false,
          route: [],
          progress: 0,
          items: Array.from({ length: prior.n }, (_, i) => ({
            sku: prior.sku,
            state: i < prior.packed ? "packed" : "wanted",
          })),
        }
      : null;
  }
  return state;
}
export function incoming(g: Game, dt: number) {
  if (level(g) < 10 || g.phone || g.phase !== "Open" || (g.callDelay -= dt) > 0)
    return false;
  g.callDelay = 85;
  const ids = goods.map((_, i) => i).filter((i) => available(g, i));
  if (!ids.length) return false;
  const first = ids[Math.floor(Math.random() * ids.length)];
  const skus = [
    first,
    first,
    ids.find((i) => i !== first) ?? (first === 0 ? 1 : 0),
  ];
  g.phone = {
    customer: ["Pia", "Mika", "Theo"][g.day % 3],
    accepted: false,
    value: sum(skus.map((i) => g.prices[i])),
    tip: 3000,
    items: skus.map((sku) => ({ sku, state: "wanted" })),
    sealed: false,
    route: [],
    progress: 0,
  };
  return true;
}
export function collect(g: Game, f: Fixture, row: number) {
  const o = g.phone,
    b = f.bins[row];
  if (
    !o?.accepted ||
    o.sealed ||
    level(g) < 10 ||
    !g.fixtures.includes(f) ||
    !sells(f) ||
    !b?.n
  )
    return false;
  const item = o.items.find((i) => i.sku === b.sku && i.state === "wanted");
  if (!item) return false;
  b.n--;
  item.state = "held";
  return true;
}
export function packItem(g: Game, index: number) {
  const o = g.phone,
    item = o?.items[index];
  if (
    !o?.accepted ||
    o.sealed ||
    item?.state !== "held" ||
    level(g) < 10 ||
    !g.fixtures.some((f) => kind(f) === "Pack")
  )
    return false;
  item.state = "packed";
  return true;
}
export function cancel(g: Game) {
  if (!g.phone || g.phone.sealed) return false;
  for (const item of g.phone.items)
    if (item.state !== "wanted")
      storeBox(g, { sku: item.sku, n: 1, credits: 0 });
  g.phone = null;
  return true;
}
export function seal(g: Game, f: Fixture) {
  const o = g.phone;
  if (
    level(g) < 10 ||
    !o?.accepted ||
    o.sealed ||
    !o.items.length ||
    o.items.some((a) => a.state !== "packed") ||
    !g.fixtures.includes(f) ||
    kind(f) !== "Pack"
  )
    return false;
  const route = path(g.fixtures, entry, front(f, f.r), g.wing);
  if (!route) return false;
  o.route = [{ x: entry.x, z: 3.85 }, entry, ...route];
  o.sealed = true;
  o.progress = 0;
  return true;
}
export function courierStep(g: Game, dt: number) {
  const o = g.phone;
  if (!o?.sealed) return false;
  o.progress += dt * 1.45;
  if (o.progress < 2 * (o.route.length - 1)) return false;
  g.phone = null;
  g.completed.push({ day: g.day, customer: o.customer, value: o.value });
  g.cash += o.value + o.tip;
  g.log.orders += o.value;
  g.log.tips += o.tip;
  for (const item of o.items) {
    g.log.cost += goods[item.sku].cost;
    g.log.sold[item.sku]++;
  }
  earn(g, 25);
  return true;
}
export function list(o: Phone) {
  return [...new Set(o.items.map((a) => a.sku))]
    .map((i) => {
      const units = o.items.filter((a) => a.sku === i);
      return (
        goods[i].name +
        " " +
        (o.accepted
          ? units.filter((a) => a.state !== "wanted").length + "/"
          : "×") +
        units.length
      );
    })
    .join(" · ");
}
