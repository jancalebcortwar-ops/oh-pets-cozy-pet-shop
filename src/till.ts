import { registerDrawer } from "./drawer";
import {
  ball,
  trim,
  parquet,
  blossoms,
  print,
  mascot,
  plant,
  pot,
  gold,
} from "./art";
import { sum } from "./game";
import { sound, settings, rustle } from "./sound";
import type { DynamicTexture } from "@babylonjs/core/Materials/Textures/dynamicTexture";
import type { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import {
  node,
  person,
  box,
  bag,
  pack,
  paw,
  label,
  mint,
  pine,
  wood,
  milk,
  ink,
  pink,
  V,
  N,
} from "./art";
import { counter } from "./shop";
import type { Ticket } from "./game";
export function checkout() {
  const p = node(null),
    { desk, laser, register } = counter(p);
  register.dispose();
  const drawer = registerDrawer(p);
  const lcd = print(desk, 0.97, 1.522, -0.159, 0.78, 0.425, "screen", () => {});
  lcd.rotation.x = 0.15;
  const display = (lcd.material as StandardMaterial)
    .diffuseTexture as DynamicTexture;
  let last = "";
  function updateMonitor(q?: Ticket) {
    const total = q ? sum(q.prices.filter((_, i) => q.scan[i])) : 0;
    const caption = q?.drawer
      ? "CHANGE SELECTED"
      : q
        ? "PURCHASE TOTAL"
        : "OH! PETS";
    const amount = q
      ? "₱" + ((q.drawer ? sum(q.change) : total) / 100).toFixed(2)
      : "Welcome!";
    if (last === caption + amount) return;
    last = caption + amount;
    const c = display.getContext() as CanvasRenderingContext2D;
    c.fillStyle = "#d7fae2";
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = pine;
    c.textAlign = "center";
    c.font = "700 31px Fredoka";
    c.fillText(caption, 128, 68, 231);
    c.fillStyle = ink;
    c.font = "700 78px Fredoka";
    c.fillText(amount, 128, 173, 229);
    c.fillStyle = pine;
    c.fillRect(20, 213, 216, 6);
    display.update();
  }
  parquet(p);
  const belt = Array.from({ length: 8 }, () =>
    box(desk, 0, 1.235, 0, 0.018, 0.009, 1.07, "#819e98"),
  );
  trim(desk, -1, 1.197, 0, 1.49, 0.055, 1.126, "#3e515b");
  for (const k of [-1, 1])
    trim(desk, -1, 1.201, 0.591 * k, 1.59, 0.057, 0.049, gold);
  trim(p, -1.225, 1.266, -0.912, 0.69, 0.197, 0.414, ink);
  trim(p, -1.225, 1.371, -0.912, 0.58, 0.021, 0.052, wood);
  trim(p, -0.53, 1.195, -0.935, 0.551, 0.049, 0.372, pine);
  plant(p, 2.44, -0.625, 1.15);
  const pole = node(p, -1.23, 1.12, 0.57);
  pot(pole, 0, 0.35, 0, 0.058, 0.73, ink);
  trim(pole, 0, 0.836, 0, 0.813, 0.412, 0.101, ink);
  trim(pole, 0, 0.836, -0.06, 0.74, 0.34, 0.027, mint);
  label(pole, 0, 0.85, -0.084, 0.654, 0.185, "Tap & go", ink);
  const leaving = new Map<number, N>();
  const bagPool: N[] = [];
  function exitBag() {
    const pooled = bagPool.pop();
    if (pooled) {
      pooled.setEnabled(true);
      return pooled;
    }
    const bag = node(p);
    trim(bag, 0, 0, 0, 0.464, 0.475, 0.29, milk);
    paw(bag, 0, 0, -0.155, 0.28, pine);
    return bag;
  }
  for (let j = -12; j <= 12; j++)
    box(
      p,
      j * 0.38,
      0.649,
      2.789,
      0.358,
      1.282,
      0.092,
      j % 2 ? mint : "#91d8b7",
    );
  box(p, 0, 1.346, 2.73, 12, 0.098, 0.151, wood);
  trim(p, 0, 2.451, 2.787, 1.484, 1.574, 0.113, wood);
  trim(p, 0, 2.451, 2.711, 1.386, 1.47, 0.071, milk);
  print(p, 0, 2.571, 2.654, 1.454, 1.454, "tillposter", (c) => mascot(c, true));
  label(p, 0, 1.979, 2.649, 1.14, 0.246, "OH! PETS", pine);
  for (const k of [-1, 1]) {
    blossoms(p, k * 2.3, 0.85, 2.289);
    for (let j = -3; j <= 3; j++)
      ball(
        p,
        k * 2.3 + j * 0.28,
        2.565,
        2.464,
        0.329,
        0.54,
        0.2,
        j % 2 ? milk : pink,
      );
    plant(p, k * 3.66, 1.922);
  }

  box(p, 0, -0.08, 0, 14, 0.16, 12, "#efbe87");
  box(p, 0, 0.85, -0.92, 6, 0.48, 0.55, wood);
  box(p, 0, 1.12, -0.92, 6, 0.1, 0.56, "#ffdda4");
  const actors = Array.from({ length: 6 }, (_, i) => person(p, i + 1));
  actors.forEach((a) => {
    a.root.position.z = 1;
    a.root.scaling.setAll(1.08);
    a.root.setEnabled(false);
  });
  box(p, 0, 2.1, 3, 12, 6, 0.12, "#f8ddba");
  box(p, 0, 0.7, 2.92, 12, 1.5, 0.1, mint);
  for (const k of [-1, 1]) {
    const n = node(p, k * 2.3, 1.7, 2.78);
    box(n, 0, 0, 0, 2, 2.1, 0.2, wood);
    box(n, 0, 0, -0.14, 1.87, 1.95, 0.14, "#9bd6dd");
    box(n, 0, 0, -0.23, 0.09, 2, 0.1, milk);
    box(n, 0, 0, -0.23, 1.85, 0.1, 0.09, milk);
  }
  const eco = node(desk, 1.68, 1.19, -0.36);
  for (const k of [-1, 1]) {
    box(eco, k * 0.265, 0.21, 0, 0.025, 0.44, 0.38, mint);
    box(eco, 0, 0.21, k * 0.18, 0.55, 0.44, 0.027, milk);
  }
  paw(eco, 0, 0.22, -0.21, 0.31, pine);
  pack(eco);
  for (const k of [-1, 1])
    trim(eco, k * 0.121, 0.49, 0, 0.035, 0.2, 0.033, wood);
  trim(eco, 0, 0.58, 0, 0.271, 0.034, 0.035, wood);
  label(eco, 0, 0.064, -0.203, 0.32, 0.077, "Oh! Pets", ink);
  const cash = node(p, 0.4, 1.21, -0.31);
  box(cash, 0, 0, 0, 0.46, 0.05, 0.25, mint);
  paw(cash, 0, 0.03, 0, 0.14, milk);
  cash.setEnabled(false);
  const receipt = node(p, -1.225, 1.31, -0.912);
  box(receipt, 0, 0, 0, 0.27, 0.4, 0.015, milk);
  const terminal = node(p, 0.53, 1.24, -0.46);
  box(terminal, 0, 0, 0, 0.29, 0.1, 0.38, ink);
  box(terminal, 0, 0.06, 0.05, 0.24, 0.02, 0.18, mint);
  for (const k of [-1, 0, 1])
    box(terminal, k * 0.07, 0.06, -0.1, 0.055, 0.015, 0.065, milk);
  const payment = node(desk, 0.5, 1.58, 0.38);
  box(payment, 0, 0, 0, 0.48, 0.25, 0.03, mint);
  paw(payment, 0, 0, -0.025, 0.21, milk);
  const scanner = node(desk, 0.01, 1.29, -0.08);
  box(scanner, 0, 0, 0, 0.58, 0.018, 0.08, pink);
  const bagGlow = node(desk, 1.68, 1.34, -0.36);
  box(bagGlow, 0, 0, 0, 0.39, 0.32, 0.22, pink);
  let q: Ticket | undefined,
    flash = 0,
    thank = 0,
    hand = 0,
    full = 0;
  const slots = new Map<number, N>(),
    flights: { n: N; age: number; start: V }[] = [];
  function refresh(next?: Ticket) {
    if (q !== next) {
      slots.forEach((n) => n.dispose());
      slots.clear();

      q = next;
      if (q) {
        hand = 0;
      }
    }
    cash.setEnabled(!!q && q.scan.every(Boolean) && q.method === "Cash");
    if (!q) return;
    // The employee may have scanned more of this same ticket while Till was closed.
    for (const [index, product] of slots)
      if (q.scan[index]) {
        product.dispose();
        slots.delete(index);
      }
    for (let i = 0; i < q.items.length && slots.size < 3; i++) {
      if (q.scan[i] || slots.has(i)) continue;
      const x = [-1.39, -0.91, -0.43].find(
        (x) => ![...slots.values()].some((n) => n.position.x === x),
      )!;
      const n = node(p, x, 1.24, -0.23, "item" + i);
      bag(n, 0, 0, 0, q.items[i]);
      pack(n);
      slots.set(i, n);
    }
  }
  return {
    p,
    drawer,
    refresh,
    fly(i: number) {
      const n = slots.get(i);
      if (!n) return;
      n.name = "flying";
      n.getChildMeshes().forEach((m) => (m.isPickable = false));
      if (q && q.scan.filter(Boolean).length % 5 === 0) full = 0.82;
      slots.delete(i);
      flights.push({ n, age: 0, start: n.position.clone() });
      flash = 0.19;
      refresh(q);
    },
    leaveView() {
      for (const bag of leaving.values()) {
        bag.setEnabled(false);
        bagPool.push(bag);
      }
      leaving.clear();
      for (const actor of actors) actor.root.setEnabled(false);
      for (const flight of flights) flight.n.dispose();
      flights.length = 0;
      refresh();
    },
    paid() {
      const id = q?.who;
      thank = 1.3;
      if (q?.drawer) sound(157, 0.21);
      refresh();
      if (id !== undefined) {
        leaving.set(id, exitBag());
        actors[id].root.setEnabled(true);
      }
    },
    tick(dt: number, t: number, waiting: { id: number; slot: number }[]) {
      actors.forEach((a, id) => {
        if (leaving.has(id)) return;
        const slot = id === q?.who ? 0 : waiting.find((w) => w.id === id)?.slot;
        const root = a.root;
        if (slot === undefined || slot < 0) {
          if (root.isEnabled()) root.setEnabled(false);
          return;
        }
        const x = slot ? 1.48 + (slot - 1) * 1.35 : 0,
          z = slot ? 1.68 + (slot - 1) * 0.58 : 1;
        const size = slot === 0 ? 1.08 : slot === 1 ? 1.26 : 1.15;
        if (!root.isEnabled()) {
          root.position.set(x, 0, z);
          root.scaling.setAll(size);
          root.setEnabled(true);
        }
        const d = Math.hypot(x - root.position.x, z - root.position.z),
          u = Math.min(1, (dt * 2.6) / Math.max(0.001, d));
        root.position.x += (x - root.position.x) * u;
        root.position.z += (z - root.position.z) * u;
        root.scaling.setAll(root.scaling.x + (size - root.scaling.x) * u);
        root.rotation.y = slot ? 0.32 : 0;
        a.walk(t + id, d > 0.03);
        a.reach(id === q?.who ? (q.scan.every(Boolean) ? 1.42 : 0.55) : 0.18);
      });
      drawer.tick(q, dt);
      updateMonitor(q);
      if (q && slots.size && Math.floor(t * 2) !== Math.floor((t - dt) * 2))
        rustle(195, 0.46, 0.103);

      belt.forEach(
        (m, j) =>
          (m.position.x =
            -1.717 +
            ((j * 0.184 + (settings.reducedEffects === "On" ? 0 : t * 0.25)) %
              1.472)),
      );
      for (const [depart, bag] of leaving) {
        const a = actors[depart];
        a.walk(t, true);
        a.reach(0.82);
        bag.position.set(a.root.position.x + 0.5, 0.98, 0.65);
        a.root.rotation.y = 1.45;
        a.root.position.x -= dt * 3.8;
        if (a.root.position.x < -4.5) {
          a.root.setEnabled(false);
          leaving.delete(depart);
          bag.setEnabled(false);
          bagPool.push(bag);
        }
      }
      const finished = q?.scan.every(Boolean);
      payment.setEnabled(!!finished);
      if (finished) {
        hand = Math.min(1, hand + dt * 3);
        payment.position.set(0.49, 1.6 - 0.25 * hand, 0.48 - 0.79 * hand);
        payment.rotation.x = hand;
      }
      terminal.scaling.y =
        finished && q?.method !== "Cash" ? 1.35 + 0.2 * Math.sin(t * 10) : 1;
      scanner.setEnabled(flash > 0);
      full -= dt;
      bagGlow.setEnabled(full > 0);
      eco.position.x = 1.68 + (full > 0 ? 0.32 * Math.sin(full * 3.83) : 0);
      laser.setEnabled((flash -= dt) > 0);
      receipt.setEnabled((thank -= dt) > 0);
      receipt.position.y = 1.24 + Math.min(0.32, 1.3 - thank);
      eco.scaling.y = 1 + 0.1 * Math.sin(t * 15) * Number(flights.length > 0);
      for (let j = flights.length - 1; j >= 0; j--) {
        const a = flights[j],
          u = Math.min(1, (a.age += dt) / 0.46);
        a.n.position.copyFrom(
          u < 0.38
            ? V.Lerp(a.start, new V(0, 1.26, 0), u / 0.38)
            : V.Lerp(new V(0, 1.26, 0), eco.position, (u - 0.38) / 0.62),
        );
        a.n.position.y +=
          0.71 * Math.sin(Math.PI * Math.max(0, (u - 0.38) / 0.62));
        a.n.scaling.setAll(1 - 0.72 * u);
        if (u >= 1) {
          rustle(1870, 0.223);
          a.n.dispose();
          flights.splice(j, 1);
        }
      }
    },
  };
}
