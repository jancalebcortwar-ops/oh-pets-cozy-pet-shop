import { batch } from "./loading";
import { counters, laneQueue } from "./game";
import { happy } from "./daily";
import { settings } from "./sound";
import { band, reactions } from "./pricing";
import { sound } from "./sound";
import {
  node,
  person,
  box,
  pack,
  paw,
  mint,
  milk,
  wood,
  V,
  type N,
  bag,
} from "./art";
import { X, Z } from "./shop";
import {
  goods,
  front,
  entry,
  kind,
  path,
  sells,
  type Game,
  type Ticket,
  type Point,
  type Fixture,
} from "./game";
import {
  enter,
  inspect,
  review,
  finishSearch,
  destination,
  names,
  type Visit,
} from "./demand";
import { Matrix } from "@babylonjs/core/Maths/math.vector";
import { scene, cam } from "./art";
export { names };
import { thirdSlot } from "./game";
import { appeal } from "./design";
const shopperLimit = 2;
const world = (p: Point) => new V(p.x * X, 0, p.z * Z);
export function walker(n: N, id: number, outfit?: number[]) {
  const model = person(n, id, outfit),
    root = model.root;
  root.scaling.setAll(0.85 + (id % 4) * 0.035);
  let tile: Point = entry,
    route: Point[] = [];
  let foot = 0;
  const delta = new V();
  function routeTo(g: Game, end: Point) {
    const r = path(g.fixtures, tile, end, g.wing);
    if (r) route = r;
    return !!r;
  }
  return {
    root,
    model,
    routeTo,
    reset(p: Point = entry) {
      tile = p;
      root.position.copyFrom(world(p));
      route = [];
    },
    halt() {
      route = [];
      root.position.copyFrom(world(tile));
    },
    uses: (p: Point) =>
      [tile, ...route].some((b) => b.x === p.x && b.z === p.z),
    tile: () => tile,
    busy: () => !!route.length,
    step(dt: number, t: number, speed = 2.6) {
      model.walk(t, !!route.length);
      if (!route.length) return true;
      if ((foot -= dt) < 0 && root.isEnabled()) {
        foot = 0.41;
        sound(102, 0.049, false, 0.085);
      }
      delta
        .set(route[0].x * X, 0, route[0].z * Z)
        .subtractInPlace(root.position);
      const len = delta.length();
      root.rotation.y = Math.atan2(-delta.x, -delta.z);
      if (len <= speed * dt) {
        tile = route.shift()!;
        root.position.set(tile.x * X, 0, tile.z * Z);
      } else root.position.addInPlace(delta.scaleInPlace((speed * dt) / len));
      return false;
    },
  };
}
function guest(p: N, i: number) {
  const w = walker(p, i + 1),
    basket = node(w.root, 0.36, 0.56, -0.36),
    eco = node(w.root, 0.4, 0.44, -0.3);
  box(basket, 0, 0, 0, 0.58, 0.27, 0.36, mint);
  for (const x of [-0.2, 0, 0.2])
    box(basket, x, 0, -0.19, 0.06, 0.17, 0.02, milk);
  for (const side of [-1, 1]) {
    box(basket, side * 0.26, 0.23, 0, 0.04, 0.22, 0.04, wood);
    box(basket, 0, 0.13, side * 0.18, 0.61, 0.05, 0.05, milk);
  }
  box(basket, 0, 0.34, 0, 0.55, 0.05, 0.05, wood);
  box(eco, 0, 0.05, 0, 0.48, 0.51, 0.28, milk);
  paw(eco, 0, 0.06, -0.15, 0.32, mint);
  for (const x of [-0.14, 0.14]) box(eco, x, 0.37, 0, 0.04, 0.23, 0.05, wood);
  pack(basket);
  pack(eco);
  w.root.setEnabled(false);
  return {
    ...w,
    basket,
    eco,
    product: node(basket),
    phase: "off",
    visit: null as Visit | null,

    q: null as Ticket | null,
    wait: 0,
    shelf: null as Fixture | null,
    slot: -1,
    id: i,
  };
}
export function life(p: N, changed: () => void, say: (s: string) => void) {
  // Only materialize shoppers who enter or are present in the restored game.
  // Reuse the same rig on future visits and keep simulation order stable.
  const people: ReturnType<typeof guest>[] = [];
  function shopper(id: number) {
    const existing = people.find((a) => a.id === id);
    if (existing) return existing;
    const added = guest(p, id);
    people.push(added);
    people.sort((a, b) => a.id - b.id);
    return added;
  }
  let delay = 0,
    lastSpeech = -10,
    speaker: (typeof people)[number] | undefined;
  const bubble = document.createElement("div");
  bubble.className = "speech";
  document.body.append(bubble);
  function talk(a: (typeof people)[number], text: string, t: number) {
    if (t - lastSpeech < 3.3 || !p.isEnabled()) return;
    speaker = a;
    lastSpeech = t;
    bubble.textContent =
      bubble.textContent === text
        ? text.startsWith("Looking")
          ? "I’ll check back tomorrow!"
          : "Nice selection!"
        : text;
  }
  function browse(a: (typeof people)[number], g: Game, f?: Fixture) {
    a.shelf = f ?? null;
    if (!f) {
      a.wait = 1.1;
      a.phase = "reach";
      a.routeTo(g, { x: entry.x, z: entry.z - 1 });
      return;
    }
    a.phase = "browse";
    a.routeTo(g, front(f, f.r));
  }
  const desk = (g: Game) => g.fixtures.find((f) => kind(f) === "Till");
  function depart(g: Game, who: number, bought: boolean) {
    const a = shopper(who);
    if (!g.departures.some((d) => d.who === who))
      g.departures.push({ ...a.tile(), who, bought });
  }
  function reset(g: Game) {
    delay = 0.6;
    speaker = undefined;
    bubble.classList.remove("on");
    for (const a of people) {
      a.root.setEnabled(false);
      a.phase = "off";
      a.q = null;
      a.visit = null;
      a.slot = -1;
      a.root.rotation.x = 0;
    }
    for (const d of g.departures) {
      const a = shopper(d.who);
      a.reset(d);
      a.root.setEnabled(true);
      a.basket.setEnabled(!d.bought);
      a.eco.setEnabled(d.bought);
      a.phase = "out";
      a.routeTo(g, entry);
    }
    for (const v of g.trips) {
      const a = shopper(v.who);
      a.visit = v;
      a.q = g.queue.find((q) => q.who === v.who) ?? null;
      if (!v.done) {
        a.root.setEnabled(true);
        a.basket.setEnabled(true);
        a.eco.setEnabled(false);
        a.reset();
        const f = destination(g, v) ?? g.fixtures.find(sells);
        browse(a, g, f);
      }
    }
    g.queue.forEach((q) => {
      const j = laneQueue(g, q.lane).indexOf(q);
      const a = shopper(q.who),
        d = counters(g)[q.lane]!;
      if (a.visit && !a.visit.done) return;
      a.q = q;
      a.phase = "line";
      a.slot = j;
      a.reset(front(d, d.r, j + 1));
      a.root.setEnabled(true);
      a.basket.setEnabled(true);
      a.eco.setEnabled(false);
    });
  }
  function tick(g: Game, dt: number, t: number) {
    const d = desk(g);
    if (!d) return false;

    if (
      g.phase === "Open" &&
      (delay -= dt) <= 0 &&
      people.filter((a) => a.phase !== "off" && a.phase !== "out").length <
        (thirdSlot(g) ? 3 : shopperLimit * counters(g).length)
    ) {
      const a = shopper(g.visits % names.length);
      if (a.phase === "off") {
        a.product.dispose();
        a.product = node(a.basket);
        a.root.setEnabled(true);
        a.basket.setEnabled(true);
        a.eco.setEnabled(false);
        a.visit = enter(g, a.id);

        a.q = null;
        a.reset();
        a.root.position.z = 5.55;
        browse(a, g, destination(g, a.visit));
        changed();
        // Walk through the doorway before turning down an aisle.
        a.phase = "enter";
        delay = (happy(g) ? 7.2 : 8) / (1 + appeal(g) / 100);
        say(
          g.friends[a.id]
            ? names[a.id] + " · Back for more!"
            : names[a.id] +
                (g.minutes < 720 ? " · Good morning!" : " · Hello!"),
        );
      }
    }
    for (const a of people) {
      if (a.phase === "off") continue;
      if (a.phase === "enter" || a.phase === "leave") {
        const entering = a.phase === "enter";
        a.root.rotation.y = entering ? 0 : Math.PI;
        a.model.walk(t, true);
        a.root.position.z += dt * (entering ? -2 : 2);
        if (entering && a.root.position.z <= 2 * Z)
          a.phase = a.shelf ? "browse" : "reach";
        if (!entering && a.root.position.z > 5.6) {
          a.phase = "off";
          g.departures = g.departures.filter((d) => d.who !== a.id);
          a.root.setEnabled(false);
          changed();
        }
        continue;
      }
      if (!a.step(dt, t)) continue;
      if (a.phase === "browse") {
        a.root.rotation.y = (a.shelf!.r * Math.PI) / 2 + Math.PI;
        a.wait = 0.95;
        a.phase = "choose";
      } else if (a.phase === "choose") {
        a.root.rotation.x = 0.2 * Math.sin(Math.PI * a.wait);
        a.root.rotation.y =
          (a.shelf!.r * Math.PI) / 2 + Math.PI + 0.23 * Math.sin(a.wait * 7);
        if ((a.wait -= dt) > 0) continue;
        a.root.rotation.x = 0;
        const v = a.visit!;
        const items = inspect(g, v, a.shelf!);
        a.q = g.queue.find((q) => q.who === a.id) ?? null;
        if (items.length) {
          talk(a, reactions[band(g, items[0])], t);
          for (const sku of new Set(items))
            if (
              !g.fixtures.some(
                (f) => sells(f) && f.bins.some((b) => b.sku === sku && b.n),
              )
            )
              say(goods[sku].name + " sold out");
        } else if (
          v.list.some((w) =>
            a.shelf!.bins.some(
              (b) => b.n && b.sku === w.sku && g.prices[b.sku] > w.limit,
            ),
          )
        )
          talk(a, "Too expensive!", t);
        if (items.length) {
          a.product.dispose();
          a.product = node(a.basket);
          bag(a.product, 0, 0, 0, items[0]);
          a.product.scaling.setAll(0.68);
        }
        a.phase = "reach";
        a.wait = 0.68;
        changed();
      } else if (a.phase === "reach") {
        a.wait -= dt;
        a.model.reach(0.72 + Math.max(0, a.wait) * 1.58);
        if (a.q) {
          a.product.position.set(
            0,
            Math.max(0, a.wait) * 0.68,
            -Math.max(0, a.wait) * 0.52,
          );
        } else a.root.rotation.z = 0.11 * Math.sin(4 * a.wait);
        if (a.wait > 0) continue;
        a.root.rotation.z = 0;
        const v = a.visit!,
          next = destination(g, v);
        if (next) {
          browse(a, g, next);
          continue;
        }
        finishSearch(g, v);
        const miss = v.list.find((w) => w.reason && w.picked.length < w.n);
        talk(
          a,
          miss
            ? (miss.reason === "over budget"
                ? "A little pricey · "
                : "Looking for ") + goods[miss.sku].name
            : v.list.some((w) => w.reason)
              ? "I’ll try another brand!"
              : "Found everything!",
          t,
        );
        if (a.q) {
          a.slot = -1;
          a.phase = "line";
        } else {
          review(g, v);
          depart(g, a.id, false);
          a.phase = "out";
          a.routeTo(g, entry);
        }
        changed();
      } else if (a.phase === "line") {
        if (a.visit) a.visit.waiting += dt;
        const d = counters(g)[a.q!.lane],
          j = laneQueue(g, a.q!.lane).indexOf(a.q!);
        if (j < 0) {
          a.phase = "out";
          a.eco.setEnabled(true);
          a.basket.setEnabled(false);
          a.routeTo(g, entry);
        } else if (j !== a.slot) {
          a.routeTo(g, front(d, d.r, j + 1));
          a.slot = j;
        } else {
          a.root.rotation.y = (d.r * Math.PI) / 2 + Math.PI;
          if (a.wait !== -5) {
            a.wait = -5;
            changed();
          }
        }
      } else if (a.phase === "out") a.phase = "leave";
    }
    if (
      settings.bubbles === "On" &&
      speaker &&
      t - lastSpeech < 2.65 &&
      speaker.root.isEnabled() &&
      p.isEnabled()
    ) {
      const pos = V.Project(
        speaker.root.position.add(new V(0, 2.2, 0)),
        Matrix.Identity(),
        scene.getTransformMatrix(),
        cam.viewport.toGlobal(innerWidth, innerHeight),
      );
      bubble.style.transform =
        "translate(" +
        Math.round(pos.x) +
        "px," +
        Math.round(pos.y) +
        "px) translate(-50%,-100%)";
      bubble.classList.add("on");
    } else bubble.classList.remove("on");
    return people.some(
      (a) =>
        a.phase !== "off" &&
        a.root.position.z > 2.6 &&
        a.root.position.x < -2.6,
    );
  }
  return {
    tick,
    depart,
    async prepare(g: Game) {
      const ids = new Set(
        [...g.queue, ...g.trips, ...g.departures].map((a) => a.who),
      );
      let count = 0;
      for (const id of ids) {
        await batch("Customer " + ++count + "/" + ids.size);
        shopper(id);
      }
    },
    reset,
    waiting: (g: Game, lane: number) =>
      people
        .filter(
          (a) =>
            a.phase === "line" &&
            a.q?.lane === lane &&
            a.slot >= 0 &&
            g.queue.includes(a.q),
        )
        .sort((a, b) => a.slot - b.slot)
        .map((a) => ({ id: a.id, slot: laneQueue(g, lane).indexOf(a.q!) })),
    blocks: (p: Point, f?: Fixture) =>
      people.some(
        (a) =>
          a.phase !== "off" &&
          (a.uses(p) ||
            (!!f &&
              a.shelf === f &&
              ["enter", "choose", "reach", "browse"].includes(a.phase))),
      ),
    count: () => people.filter((a) => a.phase !== "off").length,
    empty: () => people.every((a) => a.phase === "off"),
    ready: (g: Game, lane = 0) =>
      people.some(
        (a) =>
          a.phase === "line" &&
          a.q === laneQueue(g, lane)[0] &&
          a.slot === 0 &&
          !a.busy(),
      ),
  };
}
