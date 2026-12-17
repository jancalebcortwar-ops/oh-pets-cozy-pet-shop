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
  basketSize,
  front,
  entry,
  kind,
  path,
  pick,
  sells,
  type Game,
  type Ticket,
  type Point,
  type Fixture,
} from "./game";
export const names = ["Mika", "Theo", "Luna", "Pia", "Sam", "Emi"];
const world = (p: Point) => new V(p.x * X, 0, p.z * Z);
export function walker(n: N, id: number) {
  const model = person(n, id),
    root = model.root;
  root.scaling.setAll(0.85 + (id % 4) * 0.035);
  let tile: Point = entry,
    route: Point[] = [];
  function routeTo(g: Game, end: Point) {
    const r = path(g.fixtures, tile, end);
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
    busy: () => !!route.length,
    step(dt: number, t: number, speed = 2.6) {
      model.walk(t, !!route.length);
      if (!route.length) return true;
      const delta = world(route[0]).subtract(root.position),
        len = delta.length();
      root.rotation.y = Math.atan2(-delta.x, -delta.z);
      if (len <= speed * dt) {
        tile = route.shift()!;
        root.position.copyFrom(world(tile));
      } else root.position.addInPlace(delta.scale((speed * dt) / len));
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
    goal: 0,
    visited: new Set<Fixture>(),
    q: null as Ticket | null,
    wait: 0,
    shelf: null as Fixture | null,
    slot: -1,
    id: i,
  };
}
export function life(p: N, changed: () => void, say: (s: string) => void) {
  const people = names.map((_, i) => guest(p, i));
  let delay = 0;
  const desk = (g: Game) => g.fixtures.find((f) => kind(f) === "Till");
  function reset(g: Game) {
    delay = 0.6;
    for (const a of people) {
      a.root.setEnabled(false);
      a.phase = "off";
      a.q = null;
      a.slot = -1;
      a.root.rotation.x = 0;
    }
    g.queue.forEach((q, j) => {
      const a = people[q.who],
        d = desk(g)!;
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
    const displays = g.fixtures.filter(
      (f) => sells(f) && f.bins.some((b) => b.n),
    );
    if (
      g.phase === "Open" &&
      (delay -= dt) <= 0 &&
      displays.length &&
      people.filter((a) => a.phase !== "off" && a.phase !== "out").length < 2
    ) {
      const a = people[g.visits++ % people.length];
      if (a.phase === "off") {
        a.product.dispose();
        a.product = node(a.basket);
        a.root.setEnabled(true);
        a.basket.setEnabled(true);
        a.eco.setEnabled(false);
        a.goal = basketSize(g);
        a.visited.clear();
        a.q = null;
        a.phase = "browse";
        a.shelf =
          displays.find((f) => f.bins.some((b) => b.n && b.sku === a.id)) ??
          displays[Math.floor(Math.random() * displays.length)];
        a.reset();
        a.root.position.z = 5.55;
        a.routeTo(g, front(a.shelf, a.shelf.r));
        // Walk through the doorway before turning down an aisle.
        a.phase = "enter";
        delay = 4;
        say(
          g.friends[a.id]
            ? names[a.id] + " · Back for more!"
            : names[a.id] + " · Good morning!",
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
        if (entering && a.root.position.z <= 2 * Z) a.phase = "browse";
        if (!entering && a.root.position.z > 5.6) {
          a.phase = "off";
          a.root.setEnabled(false);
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
        if ((a.wait -= dt) > 0) continue;
        a.root.rotation.x = 0;
        a.visited.add(a.shelf!);
        const items = pick(
          g,
          a.shelf!,
          a.id,
          a.goal - (a.q?.items.length ?? 0),
          a.q ?? undefined,
        );
        if (items.length && !a.q) a.q = g.queue.at(-1)!;
        const next = displays.find(
          (f) => !a.visited.has(f) && f.bins.some((b) => b.n),
        );
        if (next && (a.q?.items.length ?? 0) < a.goal) {
          a.shelf = next;
          a.routeTo(g, front(next, next.r));
          a.phase = "browse";
          changed();
          continue;
        }
        if (a.q) {
          a.slot = -1;
          a.phase = "line";
          bag(a.product, 0, 0, 0, a.q.items[0]);
          a.product.scaling.setAll(0.68);
        } else {
          say(
            a.shelf!.bins.some((b) => b.n)
              ? "A little pricey for me today…"
              : "Maybe next time…",
          );
          a.phase = "out";
          a.routeTo(g, entry);
        }
        changed();
      } else if (a.phase === "line") {
        const j = g.queue.indexOf(a.q!);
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
    return people.some(
      (a) =>
        a.phase !== "off" &&
        a.root.position.z > 2.6 &&
        a.root.position.x < -2.6,
    );
  }
  return {
    tick,
    reset,
    empty: () => people.every((a) => a.phase === "off"),
    ready: (g: Game) =>
      people.some(
        (a) =>
          a.phase === "line" && a.q === g.queue[0] && a.slot === 0 && !a.busy(),
      ),
  };
}
