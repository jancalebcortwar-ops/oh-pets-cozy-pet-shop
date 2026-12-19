import { designs, accents, options } from "./design.ts";
import { newMarket, adjust, band } from "./pricing.ts";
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
Packing bench|1800|Pack|0|10
Puppy pantry|150|Dog|3
Express Lane|1000|Till|0|5
Can carousel|420|Wet|4|4
Royal food rack|680|Food|4|5
Hang rail|700|Gear|4|9
Carrier stand|1100|Carrier|3|15
Luxe pavilion|1800|Luxury|3|20
Puppy cushion|90|Pet|0
Food dish|45|Pet|0
Water dish|45|Pet|0`
  .split("\n")
  .map((s) => {
    const [name, p, kind, c, l] = s.split("|");
    return { name, price: +p * 100, kind, cap: +c, level: +l || 1 };
  })
  .concat(accents);
export type Point = { x: number; z: number };
export type Bin = {
  sku: number;
  n: number;
  credits?: number;
  basement?: boolean;
};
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
      g.arrival = true;
      notice("At the door!");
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
    storeBox(g, { sku, credits: goods[sku].size, n: goods[sku].size }, d.lower);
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
  id: Math.random().toString(36).slice(2),
  tier: 1,
  type,
  legacy: false,
  free: false,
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
  !f.legacy && permitFor(f.type) >= 0
    ? collections[permitFor(f.type)].ids.includes(i)
    : ["Any", "Storage", goods[i].cat].includes(kind(f)) ||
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
export const inside = (p: Point, wing = 0) =>
  p.x >= -3 && p.x <= 3 + wing && Math.abs(p.z) <= 2;
export function path(fs: Fixture[], start: Point, end: Point, wing = 0) {
  const seen = new Set([...fs.map(key), key(start)]),
    q = [[start]];
  for (const route of q) {
    const a = route.at(-1)!;
    if (key(a) === key(end)) return route.slice(1);
    for (let r = 0; r < 4; r++) {
      const b = front(a, r);
      if (inside(b, wing) && !seen.has(key(b))) {
        seen.add(key(b));
        q.push([...route, b]);
      }
    }
  }
  return null;
}
export function valid(fs: Fixture[], wing = 0) {
  const occupied = new Set(fs.map(key));
  if (
    occupied.size !== fs.length ||
    occupied.has(key(entry)) ||
    occupied.has("-3,2")
  )
    return false;
  // A counter at the edge uses the perimeter strip behind the last tile.
  const queue = new Set<string>();
  for (const f of fs.filter((f) => kind(f) === "Till")) {
    const rear = front(f, (f.r + 2) % 4);
    if (
      queue.has(key(rear)) ||
      key(rear) === key(entry) ||
      key(rear) === "-3,2"
    )
      return false;
    if (inside(rear, wing)) {
      if (!path(fs, entry, rear, wing)) return false;
    } else if (
      ![1, 3].some((turn) => path(fs, entry, front(f, (f.r + turn) % 4), wing))
    )
      return false;
    queue.add(key(rear));
  }
  for (const f of fs.filter((f) => kind(f) === "Till"))
    for (const n of [1, 2]) {
      const p = front(f, f.r, n);
      if (
        queue.has(key(p)) ||
        key(p) === "-3,2" ||
        !path(fs, entry, p, wing) ||
        key(p) === key(entry)
      )
        return false;
      queue.add(key(p));
    }
  return fs.every(
    (f) =>
      inside(f, wing) &&
      (kind(f) === "Decor" ||
        kind(f) === "Till" ||
        (!queue.has(key(front(f, f.r))) &&
          !!path(fs, entry, front(f, f.r), wing))),
  );
}
function ledger() {
  return {
    movements: [] as import("./cashbook.ts").Movement[],
    borrowed: 0,
    repaid: 0,
    opening: 1500000,
    partial: false,
    electricity: 0,
    lightTime: 0,
    wholesale: 0,
    furniture: 0,
    permits: 0,
    expansion: 0,
    resale: 0,
    gifts: 0,
    rewards: 0,
    care: 0,
    ordered: 0,
    cleaned: 0,
    fed: 0,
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
export function legacyShop(name: string) {
  return {
    name,
    debt: 0,
    departures: [] as (Point & { who: number; bought: boolean })[],
    heritage: true,
    revision: 7,
    wing: 0,
    mailRead: [] as string[],
    claimed: [] as string[],
    savedRewards: [] as string[],
    lifetime: { served: 0, sold: 0, best: 0 },
    dirt: [] as (Point & { bits: number; style: number })[],
    dog: null as null | {
      name: string;
      food: number;
      water: number;
      joy: number;
      energy: number;
      bond: number;
      collar: boolean;
    },
    day: 1,
    cash: 1500000,
    xp: 0,
    rating: 4,
    minutes: 480,
    dirtIn: 180,
    arrival: false,
    phase: "Morning" as "Morning" | "Open" | "Closing" | "Report",
    camera: { x: 0, y: 0, z: 1 },
    design: designs(),
    stored: [] as Fixture[],
    fixtures: [] as Fixture[],
    boxes: [] as Bin[],
    pending: [] as Delivery[],
    racks: 2,
    lowerCamera: { x: 0, y: 0, z: 1 },
    market: goods.map((a) => a.price),
    auto: goods.map(() => false),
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
export type Game = ReturnType<typeof legacyShop>;
export function fresh(name: string): Game {
  const g = legacyShop(name);
  g.log.opening = g.cash = 200000;
  goods.forEach((_, i) => adjust(g, i, 0, 0));
  g.revision = 8;
  g.heritage = false;
  g.licenses = [0];
  g.fixtures.push({ ...fixture(12, 2, -1, 2), free: true });
  return g;
}
export function upgrade7(old: Game | null): Game | null {
  if (!old) return null;
  if (old.revision === 7)
    return {
      ...legacyShop(old.name),
      ...old,
      log: { ...ledger(), ...old.log },
    };
  const g = {
    ...legacyShop(old.name),
    ...structuredClone(old),
    revision: 7,
    log: { ...ledger(), ...old.log, partial: true },
  };
  if (
    !Array.isArray(g.licenses) ||
    !Array.isArray(g.fixtures) ||
    !Array.isArray(g.queue)
  )
    return null;
  for (const f of g.fixtures) f.legacy = true;
  g.clean = true;
  for (const q of g.queue ?? []) q.lane = 0;
  if (g.licenses.includes(9))
    g.licenses = [...new Set([...g.licenses, 11, 12, 13])];
  return g;
}
export function clockStep(g: Game, dt: number) {
  if (g.phase !== "Open") return false;
  const previous = g.minutes;
  g.minutes = Math.min(1260, previous + Math.max(0, dt) * 2);
  if (1260 - g.minutes < 1e-7) g.minutes = 1260;
  // Difference cumulative readings, so frame rate cannot change the power bill.
  const usage = Math.round(g.minutes * 1000) - Math.round(previous * 1000);
  g.log.lightTime +=
    Math.max(0, usage) * (Number(g.lamps[0]) * 2 + Number(g.lamps[1]));
  if (g.minutes === 1260) {
    g.phase = "Closing";
    return true;
  }
  return false;
}
export function totals(l: Game["log"]) {
  const income =
    l.sales + l.services + l.orders + l.bonus + l.tips + (l.rewards || 0);
  const paid = l.wages + l.expenses + (l.electricity || 0);
  return {
    income,
    expenses: paid + l.cost + (l.care || 0),
    received: income + (l.borrowed || 0) + (l.resale || 0) + (l.gifts || 0),
    spent:
      paid +
      (l.repaid || 0) +
      l.wholesale +
      l.furniture +
      l.permits +
      l.expansion,
  };
}

const needs = [100, 150, 225, 325, 450, 600, 800, 1050, 1350, 1700];
export function required(l: number) {
  return needs[l - 1] ?? 1700 + 400 * (l - 10);
}
export function threshold(l: number) {
  const n = Math.max(0, l - 11);
  return sum(needs.slice(0, l - 1)) + n * 1700 + 200 * n * (n + 1);
}
export function level(g: Game) {
  if (g.revision < 8) return 1 + Math.floor(g.xp / 100);
  let low = 1,
    high = 2;
  while (threshold(high) <= g.xp && high < 1e7) {
    low = high;
    high *= 2;
  }
  while (high - low > 1) {
    const m = Math.floor((high + low) / 2);
    if (threshold(m) <= g.xp) low = m;
    else high = m;
  }
  return low;
}
export function upgrade8(old: Game | null) {
  return migrateParsedSave(old && structuredClone(old));
}

// The caller owns this freshly parsed object. Avoid cloning a full career
// history at launch, but retain upgrade8's copy semantics for live games.
export function migrateParsedSave(old: Game | null) {
  if (!old || !Array.isArray(old.fixtures)) return null;
  old.design ??= designs();
  old.dirtIn ??= 180;
  old.arrival ??= false;
  for (const row of [old.design.active, old.design.previous]) {
    if (!Array.isArray(row)) return null;
    for (const [k, choices] of options.entries()) {
      row[k] ??= 0;
      if (!Number.isInteger(row[k]) || !choices[row[k]]) return null;
    }
  }
  if (!Array.isArray(old.design.owned)) return null;
  old.stored ??= [];
  if (!Array.isArray(old.stored)) return null;
  const ids = new Set<string>();
  for (const f of [...old.fixtures, ...old.stored]) {
    if (!f || !catalog[f.type] || !Array.isArray(f.bins)) return null;
    f.id ??= fixture(f.type, 0, 0).id;
    f.tier ??= 1;
    if (
      !Number.isInteger(f.tier) ||
      f.tier < 1 ||
      f.tier > tiers.length ||
      ids.has(f.id)
    )
      return null;
    ids.add(f.id);
  }
  if (
    old.revision === 8 &&
    (!Array.isArray(old.market) ||
      !Array.isArray(old.auto) ||
      old.market.length !== goods.length ||
      old.auto.length !== goods.length ||
      old.market.some((n) => !Number.isSafeInteger(n) || n <= 0))
  )
    return null;
  if (old.revision === 8) return old;
  const g = upgrade7(old);
  if (!g) return null;
  const l = level(g);
  g.xp = threshold(l) + Math.floor(((g.xp % 100) * required(l)) / 100);
  g.revision = 8;
  return g;
}
export function earn(g: Game, n: number) {
  g.xp += n;
  g.log.xp += n;
}
export function place(g: Game, f: Fixture, index = -1) {
  const owned = g.stored.findIndex((s) => s.id === f.id),
    a = catalog[f.type],
    fs = g.fixtures.slice();
  if (
    g.phase === "Report" ||
    (g.phase !== "Morning" &&
      ["Till", "Pack", "Groom", "Pet"].includes(kind(f))) ||
    (index < 0 && owned < 0 && (a.price > g.cash || !canBuy(g, f.type)))
  )
    return false;
  if (g.phone?.sealed && kind(f) === "Pack") return false;
  if ((f.x === -3 && f.z === 2) || g.dirt.some((d) => key(d) === key(f)))
    return false;
  if (index < 0) {
    if (fs.some((s) => s.id === f.id)) return false;
    if (owned >= 0) {
      const stored = g.stored[owned];
      if (stored.type !== f.type) return false;
      fs.push({ ...stored, x: f.x, z: f.z, r: f.r });
    } else fs.push(f);
  } else {
    if (fs[index]?.type !== f.type) return false;
    fs[index] = {
      ...f,
      tier: fs[index].tier,
      id: fs[index].id,
      legacy: fs[index].legacy,
      free: fs[index].free,
      bins: fs[index].bins,
    };
  }
  if (!valid(fs, g.wing)) return false;
  g.fixtures = fs;
  if (index < 0 && owned >= 0) g.stored.splice(owned, 1);
  else if (index < 0) {
    g.cash -= a.price;
    g.log.furniture += a.price;
  }
  return true;
}
export function sell(g: Game, i: number) {
  if (
    g.phone?.sealed ||
    g.phase !== "Morning" ||
    !g.fixtures[i] ||
    g.fixtures[i].free
  )
    return;
  const [f] = g.fixtures.splice(i, 1);
  for (const b of f.bins) if (b.n) storeBox(g, { ...b, credits: 0 });
  g.log.resale += catalog[f.type].price * 0.75;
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
  g.log.wholesale += total;
  g.log.ordered += sum(cart);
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
      dest = { sku: b.sku, n: 0, credits: 0 };
      storeBox(g, dest);
    }
    dest.credits ??= dest.n;
    dest.n++;
    b.n--;
  } else {
    if (
      !a?.n ||
      !fits(f, a.sku) ||
      b.n >= rowCapacity(f, row) ||
      (b.n && b.sku !== a.sku)
    )
      return false;
    b.sku = a.sku;
    if (sells(f) && !g.offered.includes(a.sku)) g.offered.push(a.sku);
    b.n++;
    a.credits ??= a.n;
    a.n--;
    if (!a.n) g.boxes.splice(index, 1);
    if (a.credits && a.credits > a.n) {
      a.credits--;
      g.log.stocked++;
      earn(g, 2);
    }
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
  const g = legacyShop(old.name);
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
  newMarket(
    g,
    goods.map((a) => a.price),
  );
  g.phase = "Morning";
  g.lifetime.served += g.log.served;
  g.lifetime.sold += sum(g.log.sold);
  g.lifetime.best = Math.max(g.lifetime.best, g.log.best);
  g.log = ledger();
  g.log.opening = g.cash;
  g.reviews = [];
  g.trips = [];
  g.recent = [];
  g.minutes = 480;
  g.dirtIn = 120 + Math.random() * 120;
  g.clean = !g.dirt.length;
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
    lane: 0,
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
    q !== laneQueue(g, q.lane)[0] ||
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
  const xp = 5;
  g.queue.splice(g.queue.indexOf(q), 1);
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
export const net = (l: Game["log"]) => totals(l).income - totals(l).expenses;
export function closeDay(g: Game) {
  if (
    g.phase !== "Closing" ||
    g.queue.length ||
    g.trips.length ||
    g.departures.length
  )
    return;
  g.log.expenses += 2500;
  g.log.electricity = Math.round(g.log.lightTime / 1000);
  g.cash -= 2500 + g.log.electricity;
  g.log.repaid = Math.min(g.debt, Math.max(0, g.cash - 69000));
  g.debt -= g.log.repaid;
  g.cash -= g.log.repaid;
  if (g.log.served || g.log.orders || g.log.services) earn(g, 15);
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
    if (band(g, b.sku) === 3 || (band(g, b.sku) === 2 && Math.random() > 0.3))
      continue;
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
  } else if (list.length) {
    const q = ticket(g, list, who);
    const desks = counters(g),
      staffed = stations(g);
    q.lane =
      desks
        .map((_, i) => i)
        .sort(
          (a, b) =>
            laneQueue(g, a).length - laneQueue(g, b).length ||
            Number(!!staffed[b]) - Number(!!staffed[a]) ||
            Number(desks[b].type === 20) - Number(desks[a].type === 20),
        )[0] ?? 0;
    g.queue.push(q);
  }
}

export const counters = (g: Game) =>
  g.fixtures.filter((f) => kind(f) === "Till");
export const laneQueue = (g: Game, lane: number) =>
  g.queue.filter((q) => q.lane === lane);
function collection(
  name: string,
  ids: number[],
  level: number,
  price: number,
  shelf: number,
) {
  for (const i of ids) goods[i].level = level;
  return { name, ids, level, fee: price * 100, shelf };
}
// Array indices are persistent license IDs. Preserve the original starter treats.
export const collections = [
  collection("Dog food", [0, 3], 1, 0, 19),
  collection("Cat food", [1, 4], 2, 300, 4),
  collection("Bunny treats", [2], 3, 120, 5),
  collection("Wet food", [5, 6], 4, 600, 21),
  collection("Pet treats", [7, 8, 9], 3, 450, 5),
  collection("Vitamins", [10, 11], 10, 2200, 6),
  collection("Hygiene", [12, 13], 7, 1250, 7),
  collection("Cat litter", [14], 6, 1000, 9),
  collection("Toys", [15, 16, 17, 18, 19], 8, 1500, 8),
  collection("Accessories", [20, 21, 24], 9, 1800, 23),
  collection("Premium food", [26, 27], 5, 850, 22),
  collection("Beds", [22], 12, 3000, 10),
  collection("Carriers", [23], 15, 4500, 24),
  collection("Luxury", [25], 20, 7500, 25),
];
export function permitFor(type: number) {
  return type === 3
    ? 0
    : type === 5
      ? -1
      : collections.findIndex((c) => c.shelf === type);
}
export function canBuy(g: Game, type: number) {
  if (type >= 26 && type <= 28) return !!g.dog;
  const id = permitFor(type);
  if ([0, 1, 2].includes(type) && !g.heritage) return false;
  if (type === 5) return g.licenses.includes(2) || g.licenses.includes(4);
  return level(g) >= catalog[type].level && (id < 0 || g.licenses.includes(id));
}
export const expansions = [
  { level: 5, price: 250000 },
  { level: 10, price: 600000 },
  { level: 15, price: 1200000 },
  { level: 20, price: 2500000 },
];
export function expand(g: Game, index: number) {
  const a = expansions[index];
  if (
    !a ||
    g.phase !== "Morning" ||
    index * 2 !== g.wing ||
    level(g) < a.level ||
    g.cash < a.price
  )
    return false;
  g.wing += 2;
  g.log.expansion += a.price;
  g.cash -= a.price;
  return true;
}
export function licensed(g: Game, i: number) {
  return g.licenses.some((k) => collections[k]?.ids.includes(i));
}

// Operating float is financing, never sales. Keep the next shelf and box affordable.
export function bridge(g: Game) {
  if (
    g.cash >= 69000 ||
    g.phase !== "Morning" ||
    g.debt ||
    g.pending.length ||
    g.boxes.length ||
    g.fixtures.some((f) => f.bins.some((b) => b.n))
  )
    return 0;
  return 69000 - g.cash;
}
export function borrow(g: Game) {
  const amount = bridge(g);
  if (!amount) return false;
  g.log.borrowed += amount;
  g.debt = amount;
  g.cash += amount;
  return true;
}
// Cashier zones are one-based preferences. Fill vacant stations in roster order.
export function stations(g: Game) {
  const desks = counters(g);
  const workers = g.staff.filter((w) => w.role === "Cashier");
  const slots = desks.map((_, i) => workers.find((w) => w.zone === i + 1));
  const waiting = workers.filter((w) => !slots.includes(w));
  return slots.map((w) => w ?? waiting.shift());
}
export function rotateStation(g: Game, w: Worker) {
  const slots = stations(g);
  if (w.role !== "Cashier" || !slots.length || !g.staff.includes(w)) return;
  const index = slots.indexOf(w),
    next = (index + 1) % slots.length;
  const other = slots[next];
  if (other) other.zone = index + 1;
  w.zone = next + 1;
}

export const tiers = [
  [6, 1, 0],
  [12, 3, 25000],
  [20, 7, 50000],
  [30, 12, 100000],
  [40, 18, 200000],
];
export function capacity(f: Fixture, t = f.tier ?? 1) {
  return f.bins.length
    ? Math.max(tiers[t - 1][0], catalog[f.type].cap * 3 + (t - 1) * 3)
    : 0;
}
export const rowCapacity = (f: Fixture, i: number) =>
  Math.floor((capacity(f) + 2 - i) / 3);
export function improve(g: Game, f: Fixture) {
  const next = tiers[f.tier];
  if (
    !next ||
    !f.bins.length ||
    !g.fixtures.includes(f) ||
    level(g) < next[1] ||
    g.cash < next[2]
  )
    return false;
  g.cash -= next[2];
  g.log.furniture += next[2];
  f.tier++;
  return true;
}
export function checkoutAnchor(f: Fixture) {
  const p = front(f, (f.r + 2) % 4);
  return {
    x: f.x * 1.59 + (p.x - f.x) * 1.04,
    z: f.z * 1.46 + (p.z - f.z) * 1.04,
  };
}
export function thirdSlot(g: Game, p?: Point) {
  const ds = counters(g);
  if (ds.length !== 1) return false;
  const slot = front(ds[0], ds[0].r, 3);
  return (
    (!p || key(p) === key(slot)) &&
    inside(slot, g.wing) &&
    key(slot) !== key(entry) &&
    key(slot) !== "-3,2" &&
    !g.fixtures.some(
      (f) => key(slot) === key(f) || key(slot) === key(front(f, f.r)),
    )
  );
}
export function stow(g: Game, i: number) {
  const f = g.fixtures[i];
  if (
    !f ||
    g.phase === "Report" ||
    (!f.bins.length && kind(f) !== "Decor") ||
    f.bins.some((b) => b.n)
  )
    return false;
  g.stored.push(...g.fixtures.splice(i, 1));
  for (const v of g.trips)
    v.seen = v.seen.filter((n) => n !== i).map((n) => (n > i ? n - 1 : n));
  return true;
}

// Remember the one placement, never a snapshot of the running shop.
// The returned action is valid only in this session and for this exact fixture.
export function editPlacement(
  g: Game,
  draft: Fixture,
  index: number,
  store = false,
) {
  const prior = g.fixtures[index];
  const wasStored = g.stored.some((f) => f.id === draft.id);
  if (store) {
    if (!prior || !stow(g, index)) return;
    return {
      target: prior,
      run: () => g.stored.includes(prior) && place(g, prior),
    };
  }
  if (!place(g, draft, index)) return;
  const placed = g.fixtures[index < 0 ? g.fixtures.length - 1 : index];
  const tier = placed.tier;
  return {
    target: prior ?? placed,
    run: () => {
      const i = g.fixtures.indexOf(placed);
      if (i === -1 || placed.tier !== tier || g.phase === "Report")
        return false;
      if (prior) return place(g, prior, i);
      if (wasStored) return stow(g, i);
      if (
        placed.bins.some((b) => b.n) ||
        placed.free ||
        (g.phone?.sealed && kind(placed) === "Pack")
      )
        return false;
      const price = catalog[placed.type].price;
      if (g.log.furniture < price) return false;
      if (kind(placed) === "Till" && g.phase !== "Morning") return false;
      if (placed.bins.length || kind(placed) === "Decor") {
        if (!stow(g, i)) return false;
        g.stored.pop();
      } else g.fixtures.splice(i, 1);
      g.log.furniture -= price;
      g.cash += price;
      return true;
    },
  };
}
