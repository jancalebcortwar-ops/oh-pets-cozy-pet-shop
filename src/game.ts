import type { Visit, Review, Summary } from "./demand";
// All prices and rewards are integer centavos.
const colors = [
  "#ff9554",
  "#ee859c",
  "#71cbaa",
  "#97abe9",
  "#edbe56",
  "#c08bd9",
];
export const goods = `Pup Crunch|Dog|90|160|bag
Kitty Bites|Cat|70|130|bag
Bunny Mix|Treat|55|100|bag
Bark Bistro|Dog|110|190|bag
Purr Pantry|Cat|80|145|bag
Puddle Stew|Dog|42|75|can
Tuna Moon|Cat|46|85|can
Wag Wafers|Treat|35|70|pouch
Nibble Stars|Treat|40|75|pouch
Mew Mints|Treat|38|65|pouch
Sun Pup vitamins|Care|90|170|bottle
Moon Cat vitamins|Care|95|175|bottle
Bark Bath|Wash|70|140|bottle
Purr Foam|Wash|80|150|bottle
Cloud litter|Litter|120|230|box
Wag Ball|Toys|50|95|ball
Catnip Ball|Toys|45|90|ball
Pup collar|Toys|80|150|box
Kitty collar|Toys|65|125|box
Loop leash|Toys|115|195|box
Dine bowl|Toys|80|160|bowl
Sip bowl|Toys|85|170|bowl
Nap Nest|Beds|330|520|bowl
Cozy Carrier|Beds|490|780|box
Bloom brush|Toys|100|170|box
Claw tower|Toys|195|360|box
Royal Pup|Dog|240|410|bag
Royal Cat|Cat|250|420|bag`
  .split("\n")
  .map((s, i) => {
    const [name, cat, c, p, shape] = s.split("|");
    return {
      name,
      cat,
      cost: +c * 100,
      price: +p * 100,
      shape,
      color: colors[i % 6],
      level: 1 + Math.floor(i / 10),
      size: 6,
    };
  });
export const catalog = `Oak shelf|950|Any|3
Small food shelf|600|Food|2
Wide food shelf|1300|Food|5|2
Dog display|850|Dog|4
Cat display|850|Cat|4
Treat stand|750|Treat|4
Vitamins|900|Care|4|2
Shampoo|900|Wash|4|2
Accessories|900|Toys|4|2
Litter stand|950|Litter|4|2
Bed display|1200|Beds|4|3
Storage rack|800|Storage|5
Basic till|1700|Till|0
Large till|2600|Till|0|2
Conveyor till|3800|Till|0|3
Grooming station|4500|Groom|0|4
Fern|250|Decor|0
Peach rug|300|Decor|0
Packing bench|1800|Pack|0|10`
  .split("\n")
  .map((s) => {
    const [name, p, kind, c, l] = s.split("|");
    return { name, price: +p * 100, kind, cap: +c, level: +l || 1 };
  });
export type Point = { x: number; z: number };
export type Bin = { sku: number; n: number; basement?: boolean };
export type Delivery = {
  remaining: number;
  skus: number[];
  done: number;
  travel: number;
  lower: boolean | null;
};
export const groundLimit = 2;
export const groundCount = (g: Game) =>
  g.boxes.filter((b) => !b.basement).length;
export function storeBox(g: Game, b: Bin, lower = false) {
  b.basement = lower || groundCount(g) >= groundLimit;
  g.boxes.push(b);
}
export function relocate(g: Game, index: number) {
  const b = g.boxes[index];
  if (!b || (b.basement && groundCount(g) >= groundLimit)) return false;
  b.basement = !b.basement;
  return true;
}
export function deliveryStep(
  g: Game,
  dt: number,
  notice: (msg: string) => void,
) {
  let changed = false;
  for (const d of g.pending) {
    const before = d.remaining;
    d.remaining = Math.max(0, before - dt);
    if (before > 5 && d.remaining <= 5 && d.remaining > 0)
      notice("Delivery in 5 seconds");
    if (before > 0 && !d.remaining) {
      notice("Delivery at the door");
      changed = true;
    }
  }
  const d = g.pending[0];
  if (!d || d.remaining) return changed;
  if (d.lower === null) {
    d.lower = groundCount(g) >= groundLimit;
    changed = true;
  }
  const time = d.lower ? 4 : 2.5;
  const before = d.travel;
  d.travel += Math.min(0.15, dt);
  if (before < time && d.travel >= time) {
    const sku = d.skus[d.done++];
    storeBox(g, { sku, n: goods[sku].size }, d.lower);
    notice(
      "Delivered " + d.done + " / " + d.skus.length + " · " + goods[sku].name,
    );
    changed = true;
  }
  if (d.travel >= time * 2) {
    if (d.done === d.skus.length) g.pending.shift();
    else {
      d.travel = 0;
      d.lower = null;
    }
    changed = true;
  }
  return changed;
}
export const fixture = (type: number, x: number, z: number, r = 0) => ({
  type,
  x,
  z,
  r,
  bins: Array.from({ length: catalog[type].cap ? 3 : 0 }, () => ({
    sku: -1,
    n: 0,
  })),
});
export type Fixture = ReturnType<typeof fixture>;
export const kind = (f: Fixture) => catalog[f.type].kind;
export const sells = (f: Fixture) => !!f.bins.length && kind(f) !== "Storage";
export const fits = (f: Fixture, i: number) =>
  ["Any", "Storage", goods[i].cat].includes(kind(f)) ||
  (kind(f) === "Food" && ["Dog", "Cat", "Treat"].includes(goods[i].cat));
const directions = [
  [0, -1],
  [-1, 0],
  [0, 1],
  [1, 0],
];
export const entry = { x: -2, z: 2 };
export const key = (p: Point) => p.x + "," + p.z;
export function front(p: Point, r: number, n = 1) {
  const [x, z] = directions[r];
  return { x: p.x + x * n, z: p.z + z * n };
}
export const inside = (p: Point) => Math.abs(p.x) <= 3 && Math.abs(p.z) <= 2;
export function path(fs: Fixture[], start: Point, end: Point) {
  const seen = new Set([...fs.map(key), key(start)]),
    q = [[start]];
  for (const route of q) {
    const a = route.at(-1)!;
    if (key(a) === key(end)) return route.slice(1);
    for (let r = 0; r < 4; r++) {
      const b = front(a, r);
      if (inside(b) && !seen.has(key(b))) {
        seen.add(key(b));
        q.push([...route, b]);
      }
    }
  }
  return null;
}
export function valid(fs: Fixture[]) {
  const occupied = new Set(fs.map(key));
  if (
    occupied.size !== fs.length ||
    occupied.has(key(entry)) ||
    fs.filter((f) => kind(f) === "Till").length > 1
  )
    return false;
  // Preserve a reachable work position behind or beside the register.
  for (const f of fs.filter((f) => kind(f) === "Till"))
    if (![2, 1, 3].some((turn) => path(fs, entry, front(f, (f.r + turn) % 4))))
      return false;
  const queue = new Set<string>();
  for (const f of fs.filter((f) => kind(f) === "Till"))
    for (const n of [1, 2]) {
      const p = front(f, f.r, n);
      if (!path(fs, entry, p) || key(p) === key(entry)) return false;
      queue.add(key(p));
    }
  return fs.every(
    (f) =>
      inside(f) &&
      (kind(f) === "Decor" ||
        kind(f) === "Till" ||
        (!queue.has(key(front(f, f.r))) && !!path(fs, entry, front(f, f.r)))),
  );
}
function ledger() {
  return {
    sales: 0,
    cost: 0,
    sold: goods.map(() => 0),
    tips: 0,
    bonus: 0,
    orders: 0,
    wages: 0,
    expenses: 0,
    xp: 0,
    served: 0,
    stocked: 0,
    correct: 0,
    appointments: 0,
    services: 0,
    best: 0,
    claims: [] as string[],
  };
}
export type Phone = {
  customer: string;
  accepted: boolean;
  items: { sku: number; state: "wanted" | "held" | "packed" }[];
  value: number;
  tip: number;
  sealed: boolean;
  route: Point[];
  progress: number;
};
export type Worker = {
  name: string;
  readonly role: string;
  skill: number;
  xp: number;
  speed: number;
  focus: number;
  charm: number;
  salary: number;
  look: number;
  trait: string;
  outfit: number[];
  zone: number;
};
export function fresh(name: string) {
  return {
    name,
    day: 1,
    cash: 1500000,
    xp: 0,
    rating: 4,
    minutes: 480,
    phase: "Morning" as "Morning" | "Open" | "Closing" | "Report",
    camera: { x: 0, y: 0, z: 1 },
    fixtures: [] as Fixture[],
    boxes: [] as Bin[],
    pending: [] as Delivery[],
    racks: 2,
    lowerCamera: { x: 0, y: 0, z: 1 },
    prices: goods.map((a) => a.price),
    log: ledger(),
    recent: [] as number[],
    lamps: [true, true],
    licenses: [0, 1, 2],
    logins: [] as string[],
    clothes: [0, 1],
    staff: [] as Worker[],
    friends: [0, 0, 0, 0, 0, 0],
    awards: [] as string[],
    phone: null as Phone | null,
    callDelay: 12,
    completed: [] as { day: number; customer: string; value: number }[],
    queue: [] as Ticket[],
    clean: true,
    visits: 0,
    trips: [] as Visit[],
    reviews: [] as Review[],
    history: [] as Summary[],
    offered: [] as number[],
  };
}
export type Game = ReturnType<typeof fresh>;
export const level = (g: Game) => 1 + Math.floor(g.xp / 100);
export function earn(g: Game, n: number) {
  g.xp += n;
  g.log.xp += n;
}
export function place(g: Game, f: Fixture, index = -1) {
  const a = catalog[f.type],
    fs = g.fixtures.slice();
  if (
    g.phase !== "Morning" ||
    (index < 0 && (a.price > g.cash || level(g) < a.level))
  )
    return false;
  if (g.phone?.sealed) return false;
  if (f.x === -3 && f.z === 2) return false;
  if (index < 0) fs.push(f);
  else {
    if (fs[index]?.type !== f.type) return false;
    fs[index] = { ...f, bins: fs[index].bins };
  }
  if (!valid(fs)) return false;
  g.fixtures = fs;
  if (index < 0) g.cash -= a.price;
  return true;
}
export function sell(g: Game, i: number) {
  if (g.phone?.sealed || g.phase !== "Morning" || !g.fixtures[i]) return;
  const [f] = g.fixtures.splice(i, 1);
  for (const b of f.bins) if (b.n) storeBox(g, { ...b });
  g.cash += catalog[f.type].price * 0.75;
}
export const available = (g: Game, i: number) =>
  [...g.boxes, ...g.fixtures.flatMap((f) => f.bins)].reduce(
    (n, b) => n + (b.sku === i ? b.n : 0),
    0,
  );
export function order(g: Game, cart: number[]) {
  if (
    cart.length !== goods.length ||
    cart.some(
      (n, i) =>
        !Number.isInteger(n) || n < 0 || n > 99 || (n && !licensed(g, i)),
    )
  )
    return false;
  const total = cart.reduce(
    (s, n, i) => s + n * goods[i].cost * goods[i].size,
    0,
  );
  if (!total || total > g.cash) return false;
  g.cash -= total;
  g.pending.push({
    remaining: 15,
    travel: 0,
    lower: null,
    done: 0,
    skus: cart.flatMap((n, i) => Array<number>(n).fill(i)),
  });
  return true;
}
export function transfer(
  g: Game,
  f: Fixture,
  row: number,
  index: number,
  reverse = false,
) {
  const b = f.bins[row],
    a = g.boxes[index];
  if (!b || !g.fixtures.includes(f)) return false;
  if (reverse) {
    if (!b.n) return false;
    let dest = g.boxes.find((d) => d.sku === b.sku && d.n < goods[b.sku].size);
    if (!dest) {
      dest = { sku: b.sku, n: 0 };
      storeBox(g, dest);
    }
    dest.n++;
    b.n--;
  } else {
    if (
      !a?.n ||
      !fits(f, a.sku) ||
      b.n >= catalog[f.type].cap ||
      (b.n && b.sku !== a.sku)
    )
      return false;
    b.sku = a.sku;
    if (sells(f) && !g.offered.includes(a.sku)) g.offered.push(a.sku);
    b.n++;
    a.n--;
    if (!a.n) g.boxes.splice(index, 1);
    if (g.log.stocked++ < 18) earn(g, 1);
  }
  return true;
}
export function migrate(old: {
  name: string;
  day: number;
  cash: number;
  xp: number;
  phase: Game["phase"];
  stock: number[];
  hand: number;
  sold: number[];
}) {
  const g = fresh(old.name);
  g.cash = old.cash * 100;
  g.xp = old.xp;
  g.day = old.day;
  g.phase = old.phase;
  old.stock.forEach((n, i) => {
    const f = fixture(0, i, 2);
    g.fixtures.push(f);
    for (const b of f.bins) {
      b.sku = i;
      b.n = Math.min(n, 3);
      n -= b.n;
    }
    while (n > 0) {
      g.boxes.push({ sku: i, n: Math.min(6, n) });
      n -= 6;
    }
    g.log.sold[i] = old.sold[i];
    g.log.sales += old.sold[i] * goods[i].price;
    g.log.cost += old.sold[i] * goods[i].cost;
    g.log.served += old.sold[i];
    g.log.xp += old.sold[i] * 20;
  });
  if (old.hand >= 0) g.boxes.push({ sku: old.hand, n: 6 });
  g.fixtures.push(fixture(12, 2, -2, 2));
  return g;
}
export function tomorrow(g: Game) {
  if (g.phase !== "Report") return;
  g.day++;
  g.phase = "Morning";
  g.log = ledger();
  g.reviews = [];
  g.trips = [];
  g.recent = [];
  g.minutes = 480;
  g.clean = false;
}

export const denominations = [
  1, 5, 10, 25, 100, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000,
];
export const sum = (a: number[]) => a.reduce((s, n) => s + n, 0);
export function tender(total: number, r = Math.random()) {
  const method =
    r < 0.8 ? "Cash" : r < 0.87 ? "Card" : r < 0.94 ? "Paw QR" : "Wallet";
  const amount =
    r < 0.2 || r >= 0.8
      ? total
      : (denominations.find((n) => n >= 5000 && n > total) ??
        (Math.floor(total / 100000) + 1) * 100000);
  return { method, amount };
}
export function ticket(
  g: { prices: number[] },
  items: number[],
  who: number,
  r = Math.random(),
) {
  const prices = items.map((i) => g.prices[i]),
    total = sum(prices);
  return {
    items,
    who,
    prices,
    total,
    ...tender(total, r),
    scan: items.map(() => false),
    last: -10,
    streak: 0,
    best: 0,
    change: [] as number[],
    errors: 0,
    started: -1,
    drawer: false,
  };
}
export type Ticket = ReturnType<typeof ticket>;
export function scan(q: Ticket, i: number, now: number, seconds = 1.5) {
  if (q.scan[i] !== false) return false;
  q.scan[i] = true;
  if (q.started < 0) q.started = now;
  q.streak = now >= q.last && now - q.last <= seconds ? q.streak + 1 : 1;
  q.last = now;
  q.best = Math.max(q.best, q.streak);
  return true;
}
export const reward = (n: number) =>
  100 *
  (n >= 30
    ? 100
    : n >= 20
      ? 60
      : n >= 15
        ? 40
        : n >= 10
          ? 25
          : n >= 5
            ? 10
            : 0);
export function pay(
  g: Game,
  q: Ticket,
  challenge = false,
  auto = false,
  r = Math.random(),
) {
  if (
    !q ||
    q !== g.queue[0] ||
    !q.items.length ||
    !q.scan.every(Boolean) ||
    !["Open", "Closing"].includes(g.phase)
  )
    return;
  if (!auto && sum(q.change) !== q.amount - q.total) {
    q.errors++;
    return;
  }
  const l = g.log,
    bonus = auto ? 0 : reward(q.best) + (challenge && !q.errors ? 500 : 0);
  const tip =
    r < 0.08 + g.rating * 0.02 + Math.min(0.1, g.friends[q.who] * 0.02)
      ? Math.round(q.total * 0.05)
      : 0;
  const xp =
    8 + 2 * q.items.length + (q.errors ? 0 : 3) + Math.floor(bonus / 500);
  g.queue.shift();
  l.sales += q.total;
  l.bonus += bonus;
  l.tips += tip;
  l.served++;
  l.best = Math.max(l.best, q.best);
  if (q.method === "Cash" && !auto) l.correct++;
  for (const i of q.items) {
    l.sold[i]++;
    l.cost += goods[i].cost;
  }
  g.friends[q.who]++;
  g.rating = Math.min(5, g.rating + (g.clean ? 0.04 : 0.01));
  g.cash += q.total + tip + bonus;
  earn(g, xp);
  return { sale: q.total, tip, bonus, xp };
}
export const net = (l: Game["log"]) =>
  l.sales +
  l.services +
  l.orders +
  l.bonus +
  l.tips -
  l.cost -
  l.wages -
  l.expenses;
export function closeDay(g: Game) {
  if (g.phase !== "Closing" || g.queue.length) return;
  g.log.expenses += 2500;
  g.cash -= 2500;
  g.phase = "Report";
}
export function basketSize(g: Game) {
  const lv = level(g);
  const max =
    lv >= 6 && Math.random() < 0.12 ? 30 : lv >= 5 ? 20 : lv >= 3 ? 10 : 5;
  const min = lv >= 5 ? 5 : lv >= 3 ? 3 : 1;
  return Math.min(
    max,
    min + Math.floor((Math.random() * (max - min + 1) * g.rating) / 4),
  );
}
// A shopping ticket holds reserved units between shelf visits. Prices are locked on pickup.
export function pick(
  g: Game,
  f: Fixture,
  who: number,
  count = basketSize(g),
  prior?: Ticket,
) {
  const list: number[] = [];
  if (
    !sells(f) ||
    !g.fixtures.includes(f) ||
    (prior &&
      (!g.queue.includes(prior) ||
        prior.scan.some(Boolean) ||
        prior.who !== who))
  )
    return list;
  const bins = f.bins
    .slice()
    .sort((a, b) => Number(b.sku === who) - Number(a.sku === who));
  for (const b of bins) {
    if (!b.n) continue;
    const ratio = g.prices[b.sku] / goods[b.sku].price;
    if (ratio > 1.15 + Math.random() * 0.75) continue;
    while (b.n && list.length < count) {
      list.push(b.sku);
      b.n--;
    }
  }
  reserve(g, list, who, prior);
  return list;
}
export function reserve(g: Game, list: number[], who: number, prior?: Ticket) {
  if (list.length && prior) {
    for (const sku of list) {
      prior.items.push(sku);
      prior.scan.push(false);
      prior.prices.push(g.prices[sku]);
      prior.total += g.prices[sku];
    }
    Object.assign(prior, tender(prior.total));
  } else if (list.length) g.queue.push(ticket(g, list, who));
}

export const collections = [
  { name: "Dog food", ids: [0, 3], fee: 0 },
  { name: "Cat food", ids: [1, 4], fee: 0 },
  { name: "Starter treats", ids: [2], fee: 0 },
  { name: "Wet food", ids: [5, 6], fee: 25000 },
  { name: "Pet treats", ids: [7, 8, 9], fee: 30000 },
  { name: "Vitamins", ids: [10, 11], fee: 45000 },
  { name: "Grooming", ids: [12, 13], fee: 40000 },
  { name: "Cat litter", ids: [14], fee: 30000 },
  { name: "Toys & accessories", ids: [15, 16, 17, 18, 19], fee: 65000 },
  { name: "Premium accessories", ids: [20, 21, 22, 23, 24, 25], fee: 85000 },
  { name: "Premium food", ids: [26, 27], fee: 90000 },
].map((a) => ({ ...a, level: goods[a.ids[0]].level }));
export function licensed(g: Game, i: number) {
  return g.licenses.some((k) => collections[k]?.ids.includes(i));
}
