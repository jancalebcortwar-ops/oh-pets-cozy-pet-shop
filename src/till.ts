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
    { desk, laser } = counter(p);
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
  const eco = node(desk, 1.48, 1.19, -0.36);
  for (const k of [-1, 1]) {
    box(eco, k * 0.265, 0.21, 0, 0.025, 0.44, 0.38, mint);
    box(eco, 0, 0.21, k * 0.18, 0.55, 0.44, 0.027, milk);
  }
  paw(eco, 0, 0.22, -0.21, 0.31, pine);
  pack(eco);
  const cash = node(p, 0.4, 1.21, -0.31);
  box(cash, 0, 0, 0, 0.46, 0.05, 0.25, mint);
  paw(cash, 0, 0.03, 0, 0.14, milk);
  cash.setEnabled(false);
  const receipt = node(p, 0.89, 1.31, -0.22);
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
  const bagGlow = node(desk, 1.48, 1.34, -0.36);
  box(bagGlow, 0, 0, 0, 0.39, 0.32, 0.22, pink);
  let q: Ticket | undefined,
    flash = 0,
    thank = 0,
    hand = 0,
    full = 0,
    depart = -1;
  const slots = new Map<number, N>(),
    flights: { n: N; age: number; start: V }[] = [];
  function refresh(next?: Ticket) {
    if (q !== next) {
      slots.forEach((n) => n.dispose());
      slots.clear();
      actors.forEach((a) => a.root.setEnabled(false));
      q = next;
      if (q) {
        actors[q.who].root.setEnabled(true);
        actors[q.who].root.position.set(0, 0, 1);
        actors[q.who].root.rotation.y = 0;
        depart = -1;
        hand = 0;
      }
    }
    cash.setEnabled(!!q && q.scan.every(Boolean) && q.method === "Cash");
    if (!q) return;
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
    paid() {
      const id = q?.who;
      thank = 1.3;
      refresh();
      if (id !== undefined) {
        depart = id;
        actors[id].root.setEnabled(true);
      }
    },
    tick(dt: number, t: number) {
      if (q) actors[q.who].walk(t, false);
      if (depart >= 0) {
        const a = actors[depart];
        a.walk(t, true);
        a.root.rotation.y = -1.45;
        a.root.position.x += dt * 3.8;
        if (a.root.position.x > 3.5) {
          a.root.setEnabled(false);
          depart = -1;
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
      eco.position.x = 1.48 + (full > 0 ? 0.32 * Math.sin(full * 3.83) : 0);
      laser.setEnabled((flash -= dt) > 0);
      receipt.setEnabled((thank -= dt) > 0);
      receipt.position.y = 1.3 + Math.min(0.4, 1.3 - thank);
      eco.scaling.y = 1 + 0.1 * Math.sin(t * 15) * Number(flights.length > 0);
      for (let j = flights.length - 1; j >= 0; j--) {
        const a = flights[j],
          u = Math.min(1, (a.age += dt) / 0.46);
        a.n.position.copyFrom(V.Lerp(a.start, eco.position, u));
        a.n.position.y += 0.67 * Math.sin(Math.PI * u);
        a.n.scaling.setAll(1 - 0.72 * u);
        if (u >= 1) {
          a.n.dispose();
          flights.splice(j, 1);
        }
      }
    },
  };
}
