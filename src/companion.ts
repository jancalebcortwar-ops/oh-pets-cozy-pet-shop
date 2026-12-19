import {
  node,
  ball,
  box,
  pot,
  type N,
  ink,
  milk,
  pink,
  mint,
  wood,
  shadow,
  scene,
  pack,
} from "./art";
import { type Game, type Point, path, entry, key, front } from "./game";
import { X, Z } from "./shop";
import { wipe, type Patch, happy } from "./daily";
import { rustle } from "./sound";
export function janitorial(room: N) {
  const patches = new Map<Patch, N[]>(),
    mop = node(room);
  box(mop, 0, 0.11, 0, 0.49, 0.09, 0.21, mint);
  for (let i = -5; i <= 5; i++)
    ball(mop, i * 0.042, 0.064, 0, 0.07, 0.07, 0.31, milk);
  pot(mop, 0.19, 0.69, 0, 0.06, 1.25, wood).rotation.z = -0.31;
  pack(mop);
  mop.setEnabled(false);
  let active: Patch | undefined,
    last = 0;
  function sync(g: Game) {
    for (const [d, cells] of patches)
      if (!g.dirt.includes(d)) {
        cells.forEach((n) => n.dispose());
        patches.delete(d);
      }
    g.dirt.forEach((d, index) => {
      if (!patches.has(d))
        patches.set(
          d,
          Array.from({ length: 16 }, (_, i) => {
            const x = ((i % 4) - 1.5) * 0.235 + 0.045 * Math.sin(i * 13),
              z = (Math.floor(i / 4) - 1.5) * 0.235 + 0.043 * Math.cos(i * 19);
            const n = node(room, d.x * X + x, 0.037 + i * 0.0005, d.z * Z + z);
            const c = ["#8b5435", "#ae885f", "#50bbcd", "#934f32", "#eb735e"][
              d.style
            ];
            const b =
              d.style === 4
                ? box(n, 0, 0, 0, 0.16, 0.01, 0.12, i % 2 ? milk : c)
                : ball(
                    n,
                    0,
                    0,
                    0,
                    d.style === 2 ? 0.4 : 0.19,
                    0.015,
                    d.style === 2 ? 0.36 : 0.23,
                    c,
                  );
            b.rotation.y = Math.sin(i) * 0.7;
            b.visibility = d.style === 2 ? 1 : 0.81;
            if (d.style === 2 && i % 5 === 0)
              ball(n, 0.031, 0.012, 0.048, 0.126, 0.005, 0.045, "#baf3ed");
            if (d.style === 3 || d.style === 0)
              for (let j = -1; j <= 1; j++)
                ball(
                  n,
                  j * 0.06,
                  0,
                  0.113 - Math.abs(j) * 0.025,
                  0.05,
                  0.01,
                  0.052,
                  c,
                );
            return n;
          }),
        );
      patches.get(d)!.forEach((n, i) => {
        n.name = "spot" + index;
        n.setEnabled(!!(d.bits & (1 << i)));
      });
    });
  }
  function begin(d?: Patch) {
    active = d;
    mop.setEnabled(!!d);
    if (d) mop.position.set(d.x * X - 0.6, 0, d.z * Z - 0.5);
  }
  let prev: { x: number; z: number } | undefined;
  function sweep(g: Game, x: number, y: number, seed = false) {
    const p = scene.pick(x, y, (m) => m.parent?.name === "floor")?.pickedPoint;
    const a = prev ?? p;
    prev = p ?? undefined;
    if (!a || !p || seed) return false;
    const dx = p.x - a.x,
      dz = p.z - a.z;
    let hit = false;
    for (const d of [...g.dirt]) {
      let mask = 0;
      patches.get(d)?.forEach((n, i) => {
        const x = n.position.x - a.x,
          z = n.position.z - a.z;
        const u = Math.max(
          0,
          Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz || 1)),
        );
        if (Math.hypot(x - dx * u, z - dz * u) < 0.44) mask |= 1 << i;
      });
      if (mask & d.bits) {
        hit = true;
        begin(d);
        wipe(g, d, mask);
      }
    }
    if (active) mop.position.set(p.x, 0, p.z);
    return hit;
  }
  function scrub(g: Game, x: number, y: number, t: number) {
    if (!active) return false;
    const p = scene.pick(x, y, (m) => m.parent?.name === "floor")?.pickedPoint;
    if (!p) return false;
    mop.position.set(p.x, 0, p.z);
    let mask = 0;
    patches.get(active)?.forEach((n, i) => {
      if (Math.hypot(p.x - n.position.x, p.z - n.position.z) < 0.27)
        mask |= 1 << i;
    });
    if (mask & active.bits && t - last > 0.15) {
      rustle(1300, 0.16);
      last = t;
    }
    return wipe(g, active, mask);
  }
  return {
    begin,
    sync,
    scrub,
    sweep,
    get active() {
      return active;
    },
  };
}

export function puppy(room: N) {
  const root = node(room, 0, 0, 0, "pup0"),
    body = node(root, 0, 0.4, 0),
    head = node(body, 0, 0.33, -0.32),
    fur = "#edaa57",
    dark = "#a85432";
  shadow(root, 0, 0, 1.3, 1.5);
  ball(body, 0, 0, 0, 0.65, 0.6, 0.95, fur);
  ball(head, 0, 0, 0, 0.87, 0.79, 0.74, fur);
  ball(head, 0, -0.115, -0.287, 0.56, 0.37, 0.25, milk);
  ball(head, 0, -0.06, -0.414, 0.14, 0.096, 0.075, ink);
  ball(head, 0, -0.201, -0.399, 0.104, 0.123, 0.054, pink);
  const ears = [-1, 1].map((s) => {
    ball(head, 0.173 * s, 0.031, -0.341, 0.115, 0.147, 0.064, ink);
    ball(head, 0.173 * s - 0.017, 0.063, -0.373, 0.04, 0.04, 0.02, milk);
    ball(head, 0.28 * s, -0.07, -0.285, 0.112, 0.05, 0.04, pink);
    return ball(head, 0.406 * s, 0.03, 0, 0.23, 0.53, 0.34, dark);
  });
  const collar = pot(body, 0, 0.136, -0.24, 0.66, 0.089, "#36aa98");
  const tail = node(body, 0, 0.066, 0.374);
  ball(tail, 0, 0.166, 0.139, 0.18, 0.45, 0.2, fur).rotation.x = 0.64;
  ball(tail, 0, 0.33, 0.247, 0.166, 0.17, 0.16, milk);
  const paws = Array.from({ length: 4 }, (_, i) =>
    ball(
      root,
      i % 2 ? 0.2 : -0.2,
      0.18,
      i < 2 ? 0.24 : -0.24,
      0.19,
      0.34,
      0.24,
      milk,
    ),
  );
  const dish = node(root, 0, 0, -0.95);
  pot(dish, 0, 0.09, 0, 0.43, 0.15, pink, 1.25);
  const water = pot(dish, 0, 0.167, 0, 0.36, 0.016, "#70cbed");
  const kibble = node(dish);
  for (let i = -2; i <= 2; i++)
    ball(kibble, i * 0.056, 0.17, Math.sin(i) * 0.09, 0.095, 0.083, 0.09, dark);
  let tile: Point = { x: 0, z: 0 },
    route: Point[] = [],
    delay = 0,
    action = "",
    timer = 0;
  function reset(g: Game) {
    station = undefined;
    tile = [{ x: 0, z: 0 }, { x: -1, z: 0 }, entry].find((p) =>
      path(g.fixtures, entry, p, g.wing),
    )!;
    root.position.set(tile.x * X, 0, tile.z * Z);
    route = [];
    timer = 0;
    delay = 3;
    root.rotation.y = 0;
    root.setEnabled(!!g.dog);
  }
  let station: Game["fixtures"][number] | undefined;
  function react(id: string, g: Game) {
    action = id;
    timer = 3;
    root.rotation.y = 0;
    station = g.fixtures.find(
      (f) => f.type === (id === "feed" ? 27 : id === "water" ? 28 : -1),
    );
    if (station) {
      route = path(g.fixtures, tile, front(station, station.r), g.wing) ?? [];
      if (route.length) timer = 0;
      else root.rotation.y = (station.r * Math.PI) / 2 + Math.PI;
    }
  }
  function tick(g: Game, dt: number, t: number) {
    const d = g.dog;
    root.setEnabled(!!d);
    if (!d) return;
    if (
      g.fixtures.some(
        (f) => key(tile) === key(f) || route.some((n) => key(n) === key(f)),
      )
    )
      reset(g);
    timer = Math.max(0, timer - dt);
    const eating = timer > 0 && (action === "feed" || action === "water");
    dish.setEnabled(eating && !station);
    water.setEnabled(action === "water");
    kibble.setEnabled(action === "feed");
    collar.setEnabled(d.collar);
    const asleep = d.energy < 24 || (delay > 4 && !timer);
    d.energy = Math.min(100, d.energy + dt * (asleep ? 3 : 0.07));
    if (g.phase === "Open") {
      d.food = Math.max(0, d.food - dt * 0.065);
      d.water = Math.max(0, d.water - dt * 0.08);
      d.joy = Math.max(0, d.joy - dt * 0.03);
    }
    if (!timer && !route.length && (delay -= dt) <= 0) {
      station = undefined;
      const bed = g.fixtures.find((f) => f.type === 26);
      if (bed && (d.energy < 25 || Math.random() < 0.33)) {
        station = bed;
        route = path(g.fixtures, tile, front(bed, bed.r), g.wing) ?? [];
        action = "sleep";
        delay = 7;
      } else {
        const target = {
          x: Math.floor(Math.random() * (7 + g.wing)) - 3,
          z: Math.floor(Math.random() * 5) - 2,
        };
        if (target.z !== 2 || target.x > -2)
          route = path(g.fixtures, tile, target, g.wing) ?? [];
        delay = 3 + Math.random() * 5;
      }
    }
    const walk = !!route.length && !timer;
    const bedRest = station?.type === 26 && !!timer;
    if (bedRest && station) {
      root.position.x +=
        (station.x * X - root.position.x) * Math.min(1, dt * 5);
      root.position.z +=
        (station.z * Z - root.position.z) * Math.min(1, dt * 5);
    }
    if (walk) {
      const n = route[0],
        dx = n.x * X - root.position.x,
        dz = n.z * Z - root.position.z;
      const u = Math.min(1, (dt * 1.55) / (Math.hypot(dx, dz) || 0.001));
      root.rotation.y = Math.atan2(-dx, -dz);
      root.position.x += dx * u;
      root.position.z += dz * u;
      if (u === 1) {
        tile = route.shift()!;
        if (!route.length && station) {
          timer = 3;
          root.rotation.y = (station.r * Math.PI) / 2 + Math.PI;
        }
      }
    }
    const bounce = Math.sin(t * 12);
    body.position.y = bedRest
      ? 0.51
      : eating
        ? 0.32
        : walk
          ? 0.41 + 0.04 * bounce
          : timer
            ? 0.44 + 0.07 * bounce
            : asleep
              ? 0.28
              : 0.39;
    head.rotation.x = bedRest
      ? -0.45
      : eating
        ? -0.87 + 0.12 * bounce
        : !timer && !walk && asleep
          ? -0.48
          : 0;
    head.rotation.z = timer && !eating ? 0.22 : 0;
    paws.forEach(
      (n, i) =>
        (n.position.y = bedRest
          ? 0.39
          : walk
            ? 0.2 + 0.05 * bounce * (i === 1 || i === 2 ? 1 : -1)
            : 0.17),
    );
    tail.rotation.z = Math.sin(t * (happy(g) || timer ? 11 : 4)) * 0.76;
    ears.forEach(
      (n, i) => (n.rotation.z = (i ? -1 : 1) * (0.29 + 0.11 * bounce)),
    );
  }
  return {
    tick,
    reset,
    react,
    root,
    uses: (p: Point) =>
      key(tile) === key(p) || route.some((n) => key(n) === key(p)),
  };
}
