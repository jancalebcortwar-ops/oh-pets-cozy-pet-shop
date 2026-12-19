import { rowCapacity, checkoutAnchor } from "./game";
import { stations } from "./game";
import { counters, laneQueue } from "./game";
import { wipe, styles, type Patch } from "./daily";
import { incoming, cancel, list } from "./orders";
import {
  type Game,
  type Fixture,
  earn,
  level,
  sum,
  goods,
  available,
  fits,
  transfer,
  catalog,
  kind,
  front,
  entry,
} from "./game";
import { walker, names } from "./life";
import { node, box, ball, milk, ink, wood, pink, type N } from "./art";
import { activity, practice } from "./team";
import {
  type Worker,
  type Bin,
  type Ticket,
  scan,
  relocate,
  groundCount,
  groundLimit,
} from "./game";
import { bag, paw, mint, pine } from "./art";
import { sound } from "./sound";
function tasks(g: Game) {
  return [
    ["Serve 5 shoppers", g.log.served >= 5],
    ["Stock 12 items", g.log.stocked >= 12],
    ["Scan a 5× combo", g.log.best >= 5],
    ...(level(g) >= 10
      ? [["Complete a phone order", g.log.orders > 0] as const]
      : []),
  ] as const;
}
export function office(
  g: Game,
  page: string,
  B: (id: string, label: string, css?: string, off?: boolean) => string,
  m: (n: number) => string,
  esc: (s: string) => string,
) {
  const o = g.phone;
  return (
    "<h3>" +
    esc(g.name) +
    "</h3>" +
    "<p>Cleanliness · " +
    (100 - 10 * g.dirt.length) +
    "% · Swipe dirt to mop</p>" +
    (level(g) < 10
      ? ""
      : "<h4>Phone orders</h4>" +
        (o
          ? o.customer +
            " · " +
            list(o) +
            " · " +
            m(o.value) +
            " + " +
            m(o.tip) +
            " tip" +
            (o.sealed
              ? " · Courier on the way"
              : o.accepted
                ? B("decline", "Cancel and return items", "light")
                : B("accept", "Accept") + B("decline", "Decline", "light"))
          : "No incoming calls") +
        g.completed
          .slice(-8)
          .map(
            (a) =>
              "<p>Day " +
              a.day +
              " · " +
              a.customer +
              " · " +
              m(a.value) +
              "</p>",
          )
          .join("")) +
    "<h4>Daily missions · 20 XP each</h4>" +
    tasks(g)
      .map(([name, done], i) =>
        B(
          "task" + i,
          name +
            (g.log.claims.includes(name)
              ? " · Claimed"
              : done
                ? " · Claim"
                : ""),
          "light",
          !done || g.log.claims.includes(name),
        ),
      )
      .join("") +
    "<h4>Regulars · visits</h4>" +
    names.map((n, i) => n + " " + g.friends[i]).join(" · ") +
    "<h4>Achievements</h4>" +
    (g.awards.join(" · ") || "Make your first sale") +
    "<h4>Inventory</h4>" +
    goods
      .map((a, i) => (available(g, i) ? a.name + " × " + available(g, i) : ""))
      .filter(Boolean)
      .join(" · ")
  );
}
export function manage(g: Game, id: string, say: (s: string) => void) {
  const i = Number(id.replace(/\D/g, "")),
    w = g.staff[i],
    o = g.phone;
  if (id.startsWith("train") && w && w.skill < 5 && g.cash >= 20000) {
    practice(w, 50);
    g.cash -= 20000;
    g.log.expenses += 20000;
  } else if (id.startsWith("rename") && w)
    w.name = prompt("Employee name", w.name)?.trim().slice(0, 20) || w.name;
  else if (id.startsWith("fire") && w && confirm("Dismiss " + w.name + "?"))
    g.staff.splice(i, 1);
  else if (id === "accept" && o) o.accepted = true;
  else if (id === "decline") cancel(g);
  else if (id.startsWith("task")) {
    const [name, done] = tasks(g)[i];
    if (done && !g.log.claims.includes(name)) {
      g.log.claims.push(name);
      earn(g, 20);
    }
  } else say("Check funds and team capacity");
}

function worker(p: N, w: Worker) {
  const actor = walker(p, w.look, w.outfit);
  actor.reset();
  const load = node(actor.root, 0, 0.82, -0.54);
  box(load, 0, 0, 0, 0.71, 0.53, 0.5, wood);
  box(load, 0, 0.01, -0.255, 0.11, 0.53, 0.02, milk);
  box(load, 0, 0.27, 0, 0.11, 0.02, 0.5, milk);
  load.setEnabled(false);
  const broom = node(actor.root, 0.4, 0.56, -0.35);
  if (w.role === "Cleaner") {
    box(broom, 0, 0.12, 0, 0.05, 1.2, 0.05, wood);
    box(broom, 0, -0.44, 0, 0.55, 0.18, 0.19, mint);
  }
  return {
    actor,
    load,
    broom,
    station: { x: 0, z: 0 },
    job: undefined as Fixture | undefined,
    wait: 0,
    service: 0,
    pet: undefined as N | undefined,
    box: undefined as Bin | undefined,
    action: undefined as ReturnType<typeof transaction> | undefined,
    layout: "",
    outfit: w.outfit.join(),
    patch: undefined as Patch | undefined,
  };
}
const team = new Map<Worker, ReturnType<typeof worker>>();
export function resetStaff(only?: Worker) {
  for (const [w, a] of team) {
    if (only && w !== only) continue;
    a.actor.root.dispose();
    a.pet?.dispose();
    a.action?.props.dispose();
    team.delete(w);
    activity.delete(w);
  }
}
function transaction(p: N, f: Fixture, q: Ticket) {
  const props = node(p, f.x * 1.59, 1.05, f.z * 1.46);
  props.rotation.y = (f.r * Math.PI) / 2;
  const eco = node(props, -0.35, 0, -0.35);
  box(eco, 0, 0.21, 0, 0.44, 0.43, 0.25, mint);
  paw(eco, 0, 0.22, -0.14, 0.24, milk);
  for (const k of [-1, 1]) box(eco, 0.11 * k, 0.49, 0, 0.035, 0.18, 0.05, pine);
  box(eco, 0, 0.58, 0, 0.25, 0.035, 0.05, pine);
  const i = q.scan.indexOf(false),
    item = node(props);
  if (i >= 0) {
    item.scaling.setAll(0.62);
    bag(item, 0, 0, 0, q.items[i]);
  }
  const cash = q.method === "Cash",
    change = cash && q.amount > q.total;
  const drawer = box(props, -0.42, -0.04, 0, 0.4, 0.09, 0.36, ink);
  if (i < 0) box(item, 0, 0, 0, 0.3, 0.04, 0.17, cash ? mint : pink);
  let time = 0,
    read = false;
  return {
    props,
    q,
    run(dt: number, t: number, w: Worker, actor: ReturnType<typeof walker>) {
      time += dt;
      const u = Math.min(1, time / (i >= 0 ? 1.22 : 2.35)),
        lift = Math.sin(Math.PI * u);
      actor.model.reach(1 + lift * 0.94);
      actor.root.rotation.x = 0.26 * lift;
      if (i >= 0) {
        activity.set(w, "Scanning " + goods[q.items[i]].name);
        item.position.set(
          0.52 - 0.87 * u,
          0.05 + 0.57 * lift * u,
          0.15 - 0.5 * u,
        );
        if (u >= 0.48 && !read) {
          read = scan(q, i, t);
          if (read) {
            practice(w, 2);
            sound(800, 0.09);
            return 1;
          }
        }
      } else {
        activity.set(
          w,
          u > 0.76
            ? "Handing over bag"
            : !cash
              ? "Using terminal"
              : u < 0.42
                ? "Accepting cash"
                : change
                  ? "Giving change"
                  : "Printing receipt",
        );
        drawer.position.z = cash ? 0.53 * lift : 0;
        item.position.set(
          -0.39 * lift,
          0.34 + 0.16 * lift,
          -0.68 + 1.18 * lift,
        );
        item.setEnabled(change || u < 0.55);
        eco.position.z = -0.35 - Math.max(0, u - 0.76) * 2.4;
      }
      return u >= 1 ? (i < 0 ? 3 : 2) : 0;
    },
  };
}
export function staffTick(
  g: Game,
  p: N,
  dt: number,
  t: number,
  mode: string,
  lower: N,
  ready: (lane: number) => Ticket | undefined,
  manual: number,
  protectedPatch: Patch | undefined,
  settle: (q: Ticket, auto: boolean) => void,
  reserved?: { shelf: Fixture; box?: Game["boxes"][number] },
) {
  let changed = incoming(g, dt) || false;
  for (const [title, done] of [
    ["First sale", g.log.served > 0],
    ["Local favorite", sum(g.friends) >= 15],
    ["Super scanner", g.log.best >= 10],
  ] as const)
    if (done && !g.awards.includes(title)) {
      g.awards.push(title);
      earn(g, 50);
      changed = true;
    }
  for (const w of team.keys()) if (!g.staff.includes(w)) resetStaff(w);
  const layout = g.fixtures
    .map((f) => [f.x, f.z, f.r, f.type].join())
    .join("|");
  const desks = stations(g);
  const finishing =
    g.phase === "Closing" &&
    !g.queue.length &&
    !g.trips.length &&
    !g.departures.length;
  for (const w of g.staff) {
    const lane = desks.indexOf(w);
    const q = lane < 0 ? undefined : ready(lane);
    const handoff = mode === "till" && lane === manual;
    const area = (f: Fixture) => !w.zone || (w.zone === 1 ? f.x < 0 : f.x >= 0);
    const clerk = w.role === "Stockroom" && !w.zone;
    if (
      team.get(w)?.outfit !== w.outfit.join() ||
      team.get(w)?.actor.root.parent !== (clerk ? lower : p)
    )
      resetStaff(w);
    if (!team.has(w)) team.set(w, worker(clerk ? lower : p, w));
    const a = team.get(w)!,
      actor = a.actor,
      root = actor.root;
    root.setEnabled(!handoff);
    const pace =
      0.55 +
      w.speed * 0.09 +
      w.focus * 0.08 +
      w.skill * 0.07 +
      (g.staff.some((m) => m.role === "Manager" && m !== w) ? 0.1 : 0);
    root.rotation.x = 0;
    if (a.layout !== layout) {
      if (
        a.layout &&
        a.job &&
        g.fixtures.includes(a.job) &&
        !actor.busy() &&
        !a.box
      ) {
        a.layout = layout;
      } else {
        a.layout = layout;
        actor.halt();
        a.job = undefined;
        a.patch = undefined;
        a.box = undefined;
        a.load.setEnabled(false);
        a.pet?.dispose();
        a.pet = undefined;
      }
    }
    if (a.action && (handoff || q !== a.action.q || lane < 0)) {
      a.action.props.dispose();
      a.action = undefined;
    }
    // Keep the employee's existing destination while the player has this stock in hand.
    if (
      reserved &&
      ((a.box && a.box === reserved.box) || a.job === reserved.shelf)
    ) {
      activity.set(w, "Waiting for the shelf");
      continue;
    }
    if (clerk) {
      const target = a.box;
      if (
        !target ||
        !g.boxes.includes(target) ||
        !target.basement ||
        groundCount(g) >= groundLimit
      ) {
        a.load.setEnabled(false);
        a.box =
          !finishing && groundCount(g) < groundLimit
            ? g.boxes.find((b) => b.basement)
            : undefined;
        actor.model.walk(t, false);
        activity.set(w, "B1 · Receiving");
        continue;
      }
      const carrying = a.load.isEnabled(),
        x = carrying
          ? -4.85
          : -2.68 +
            3.27 *
              (Math.floor(
                g.boxes.filter((b) => b.basement).indexOf(target) / 6,
              ) %
                g.racks);
      root.position.z = 0.65;
      const dx = x - root.position.x;
      root.rotation.y = dx > 0 ? -Math.PI / 2 : Math.PI / 2;
      actor.model.walk(t, true);
      if (carrying) actor.model.reach(1.18);
      activity.set(w, carrying ? "Taking box to lift" : "Fetching reserve box");
      if (Math.abs(dx) > 0.15)
        root.position.x +=
          Math.sign(dx) * Math.min(Math.abs(dx), dt * pace * 2);
      else if (!carrying) a.load.setEnabled(true);
      else if (relocate(g, g.boxes.indexOf(target))) {
        practice(w, 8);
        changed = true;
        a.load.setEnabled(false);
        a.box = undefined;
      }
      continue;
    }
    if (!actor.step(dt, t, 2.25 * pace)) {
      if (a.load.isEnabled()) actor.model.reach(1.2);
      continue;
    }
    const face = (f: Fixture) => {
      root.rotation.y = Math.atan2(
        root.position.x - f.x * 1.59,
        root.position.z - f.z * 1.46,
      );
    };
    if (w.role === "Restocker" || w.role === "Stockroom") {
      const targetShelf = (f: Fixture) =>
        f !== reserved?.shelf &&
        (w.role === "Stockroom"
          ? kind(f) === "Storage"
          : area(f) && kind(f) !== "Storage");

      if (!a.box || !g.boxes.includes(a.box) || a.box.basement) {
        a.load.setEnabled(false);
        a.job = undefined;
        a.box = finishing
          ? undefined
          : g.boxes.find(
              (b) =>
                b !== reserved?.box &&
                !b.basement &&
                ![...team.values()].some(
                  (other) => other !== a && other.box === b,
                ) &&
                g.fixtures.some(
                  (f) =>
                    targetShelf(f) &&
                    fits(f, b.sku) &&
                    f.bins.some(
                      (c, i) =>
                        !c.n || (c.sku === b.sku && c.n < rowCapacity(f, i)),
                    ),
                ),
            );
        activity.set(w, a.box ? "Fetching box" : "Waiting for stock");
        if (a.box && !actor.routeTo(g, { x: -3, z: 2 }))
          actor.routeTo(g, entry);
        continue;
      }
      const b = a.box;
      if (!a.job) {
        const f = g.fixtures.find(
          (f) =>
            targetShelf(f) &&
            fits(f, b.sku) &&
            f.bins.some(
              (c, i) => !c.n || (c.sku === b.sku && c.n < rowCapacity(f, i)),
            ),
        );
        if (!f || !actor.routeTo(g, front(f, f.r))) {
          a.box = undefined;
          continue;
        }
        a.job = f;
        a.load.setEnabled(true);
        activity.set(w, "Carrying " + goods[b.sku].name);
        continue;
      }
      face(a.job);
      actor.model.reach(1.5 + 0.42 * Math.sin(6 * t));
      activity.set(w, "Stocking " + goods[b.sku].name);
      if ((a.wait -= dt * pace) > 0) continue;
      a.wait = 1;
      if (
        a.job.bins.some((_, k) => transfer(g, a.job!, k, g.boxes.indexOf(b)))
      ) {
        practice(w, 4);
        changed = true;
      } else a.job = undefined;
      continue;
    }
    if (w.role === "Cleaner") {
      const target = g.dirt.find(
        (d) =>
          (!finishing || a.patch === d) &&
          d !== protectedPatch &&
          (!w.zone || (w.zone === 1 ? d.x < 0 : d.x >= 0)) &&
          ![...team.values()].some((other) => other !== a && other.patch === d),
      );
      if (!target) {
        a.patch = undefined;
        activity.set(w, "Waiting for cleaning tasks");
        continue;
      }
      if (a.patch !== target) {
        if (actor.routeTo(g, target)) a.patch = target;
        activity.set(w, "Fetching mop");
        continue;
      }
      activity.set(w, "Mopping · " + styles[target.style]);
      a.broom.rotation.z = 0.5 * Math.sin(t * 6);
      actor.model.reach(0.8);
      if ((a.wait -= dt * pace) <= 0) {
        a.wait = 0.24;
        if (wipe(g, target, target.bits & -target.bits)) {
          practice(w, 16);
          a.patch = undefined;
          changed = true;
        }
      }
      continue;
    }
    if (w.role === "Security" || w.role === "Manager") {
      if ((a.wait -= dt * pace) > 0) continue;
      if (a.job) {
        practice(w, 2);
        changed = true;
      }
      activity.set(
        w,
        w.role === "Manager" ? "Checking displays" : "Patrolling",
      );
      const destinations = g.fixtures.filter((f) => area(f) && f.bins.length);
      a.job = destinations[Math.floor(Math.random() * destinations.length)];
      actor.routeTo(g, a.job ? front(a.job, a.job.r) : entry);
      a.wait = 3;
      continue;
    }
    const cashier = w.role === "Cashier";
    const f = cashier
      ? counters(g)[lane]
      : g.fixtures.find((f) => kind(f) === "Groom");
    if (!f || (cashier && lane < 0)) {
      if (a.job) {
        actor.halt();
        actor.routeTo(g, entry);
        a.job = undefined;
      }
      activity.set(w, "On standby");
      continue;
    }
    if (a.job !== f) {
      for (const k of cashier ? [2, 1, 3] : [0]) {
        const point = front(f, (f.r + k) % 4);
        if (!actor.routeTo(g, point)) continue;
        a.job = f;
        const x = point.x - f.x,
          z = point.z - f.z;
        a.station = cashier
          ? checkoutAnchor(f)
          : {
              x: f.x * 1.59 + x * 0.94 - z * 0.47,
              z: f.z * 1.46 + z * 0.94 + x * 0.47,
            };
        break;
      }
      activity.set(w, "Walking to station");
      continue;
    }
    face(f);
    if (cashier) {
      const dx = a.station.x - root.position.x,
        dz = a.station.z - root.position.z,
        gap = Math.hypot(dx, dz);
      if (gap > 0.01) {
        const step = Math.min(1, (dt * 2 * pace) / gap);
        root.position.x += dx * step;
        root.position.z += dz * step;
        actor.model.walk(t, true);
        continue;
      }
      if (handoff || !q) {
        activity.set(w, handoff ? "Manual handoff" : "Waiting for customers");
        continue;
      }
      a.action ??= transaction(p, f, q);
      const status = a.action.run(
        dt * pace * (f.type === 20 ? 1.7 : 1),
        t,
        w,
        actor,
      );
      if (status) changed = true;
      if (status >= 2) {
        a.action.props.dispose();
        a.action = undefined;
      }
      if (status === 3 && laneQueue(g, lane)[0] === q) {
        practice(w, 7);
        settle(q, true);
        g.rating = Math.min(
          5,
          g.rating +
            w.charm * 0.002 +
            (g.staff.some((v) => v.role === "Security") ? 0.01 : 0),
        );
      }
      continue;
    }
    if ((a.wait -= dt * pace) > 0) continue;
    a.wait = 2 / w.skill;
    if ((g.phase === "Open" || a.pet) && g.log.appointments < 3) {
      if (!a.pet) {
        const dog = (a.pet = node(p, f.x * 1.59, 1.16, f.z * 1.46));
        ball(dog, 0, 0.22, 0, 0.57, 0.51, 0.49, milk);
        ball(dog, 0, 0.58, 0, 0.74, 0.62, 0.59, milk);
        for (const k of [-1, 1]) {
          ball(dog, k * 0.33, 0.55, 0, 0.25, 0.53, 0.29, wood);
          ball(dog, k * 0.13, 0.6, -0.27, 0.065, 0.08, 0.055, ink);
        }
        ball(dog, 0, 0.49, -0.29, 0.1, 0.07, 0.06, ink);
        ball(dog, 0, 0.42, -0.28, 0.08, 0.09, 0.04, pink);
      }
      if (++a.service >= 10) {
        a.pet.dispose();
        a.pet = undefined;
        a.service = 0;
        g.cash += 20000;
        g.log.services += 20000;
        g.log.appointments++;
        earn(g, 14);
        practice(w, 15);
        changed = true;
      }
    } else if (a.pet) {
      a.pet.dispose();
      a.pet = undefined;
    }
  }
  return changed;
}
export function wages(g: Game) {
  for (const w of g.staff) {
    g.log.wages += w.salary;
    g.cash -= w.salary;
  }
}

export function finishingTasks(g: Game) {
  return g.staff.some((w) => {
    const a = team.get(w);
    return (
      a &&
      (a.pet ||
        (a.box && g.boxes.includes(a.box)) ||
        (a.patch && g.dirt.includes(a.patch)))
    );
  });
}
export function workerBlocks(p: Fixture, f?: Fixture) {
  return [...team.values()].some(
    (a) => a.actor.uses(p) || (!!f && a.job === f && kind(f) !== "Till"),
  );
}
