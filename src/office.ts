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
const roles = ["Cashier", "Restocker", "Cleaner", "Stockroom", "Groomer"];
const wage = (skill: number) => 10000 + skill * 3000;
function tasks(g: Game) {
  return [
    ["Serve 5 shoppers", g.log.served >= 5],
    ["Stock 12 items", g.log.stocked >= 12],
    ["Scan a 5× combo", g.log.best >= 5],
    ["Complete a phone order", g.log.orders > 0],
  ] as const;
}
export function office(
  g: Game,
  page: string,
  B: (id: string, label: string, css?: string, off?: boolean) => string,
  m: (n: number) => string,
  esc: (s: string) => string,
) {
  if (page === "staff")
    return (
      "<h3>Team · " +
      g.staff.length +
      "/" +
      Math.min(5, level(g)) +
      "</h3>Pay today’s wage on hire. Each new shift is prepaid." +
      g.staff
        .map(
          (w, i) =>
            "<p>" +
            esc(w.name) +
            " · " +
            w.role +
            " · Skill " +
            w.skill +
            " · " +
            m(wage(w.skill)) +
            '/day</p><div class="bar">' +
            B("role" + i, "Switch role") +
            B("train" + i, "Train ₱200", "light", w.skill >= 5) +
            B("rename" + i, "Name", "light") +
            B("fire" + i, "Dismiss", "coral") +
            "</div>",
        )
        .join("") +
      B(
        "hire",
        "Hire · " + m(wage(1)),
        "",
        g.staff.length >= Math.min(5, level(g)),
      )
    );
  const o = g.phone;
  return (
    "<h3>" +
    esc(g.name) +
    "</h3>" +
    B("clean", g.clean ? "Floor clean" : "Sweep floor", "light", g.clean) +
    "<h4>Phone orders</h4>" +
    (o
      ? "Mika · " +
        goods[o.sku].name +
        " × " +
        o.n +
        " · " +
        m(o.value) +
        " + ₱30 tip · Packed " +
        o.packed +
        "/" +
        o.n +
        (o.accepted
          ? B("pack", o.packed === o.n ? "Give to courier" : "Pack one item")
          : B("accept", "Accept") + B("decline", "Decline", "light"))
      : level(g) < 2
        ? "Unlocks at level 2"
        : "No incoming calls") +
    "<h4>Daily missions · 15 XP each</h4>" +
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
  if (
    id === "hire" &&
    g.staff.length < Math.min(5, level(g)) &&
    g.cash >= wage(1)
  ) {
    g.staff.push({
      name: ["Kai", "Millie", "Nora", "Lani", "Ben"][g.staff.length],
      role: "Cashier",
      skill: 1,
    });
    g.cash -= wage(1);
    g.log.wages += wage(1);
  } else if (id.startsWith("role") && w)
    w.role = roles[(roles.indexOf(w.role) + 1) % (level(g) >= 4 ? 5 : 4)];
  else if (id.startsWith("train") && w && w.skill < 5 && g.cash >= 20000) {
    w.skill++;
    g.cash -= 20000;
    g.log.expenses += 20000;
  } else if (id.startsWith("rename") && w)
    w.name = prompt("Employee name", w.name)?.trim().slice(0, 20) || w.name;
  else if (id.startsWith("fire") && w && confirm("Dismiss " + w.name + "?"))
    g.staff.splice(i, 1);
  else if (id === "clean") g.clean = true;
  else if (id === "accept" && o) o.accepted = true;
  else if (id === "decline" && o && !o.accepted) g.phone = null;
  else if (id === "pack" && o?.accepted) {
    if (o.packed < o.n) {
      const a = [...g.boxes, ...g.fixtures.flatMap((f) => f.bins)].find(
        (b) => b.sku === o.sku && b.n,
      );
      if (!a) return say("Order more stock first");
      a.n--;
      o.packed++;
      g.boxes = g.boxes.filter((b) => b.n);
    } else {
      g.cash += o.value + 3000;
      g.log.orders += o.value;
      g.log.tips += 3000;
      g.log.cost += goods[o.sku].cost * o.n;
      g.log.sold[o.sku] += o.n;
      earn(g, 25);
      g.phone = null;
      say("Picked up · +25 XP");
    }
  } else if (id.startsWith("task")) {
    const [name, done] = tasks(g)[i];
    if (done && !g.log.claims.includes(name)) {
      g.log.claims.push(name);
      earn(g, 15);
    }
  } else say("Check funds and team capacity");
  resetStaff();
}
function worker(p: N, id: number, role: string) {
  const actor = walker(p, id);
  actor.reset();
  if (role === "Cleaner") {
    const broom = node(actor.root, 0.49, 0.51, -0.22);
    box(broom, 0, 0.18, 0, 0.05, 1.18, 0.05, wood);
    box(broom, 0, -0.39, 0, 0.5, 0.16, 0.18, milk);
  }
  return {
    actor,
    job: undefined as Fixture | undefined,
    wait: 0,
    service: 0,
    pet: undefined as N | undefined,
  };
}
const team: ReturnType<typeof worker>[] = [];
export function resetStaff() {
  for (const w of team) {
    w.actor.root.dispose();
    w.pet?.dispose();
  }
  team.length = 0;
}
let incoming = 12;
export function staffTick(g: Game, p: N, dt: number, t: number, mode: string) {
  let changed = false;
  if (
    level(g) >= 2 &&
    !g.phone &&
    g.phase === "Open" &&
    (incoming -= dt) <= 0
  ) {
    const sku = goods.findIndex((_, i) => available(g, i) > 1);
    if (sku >= 0) {
      g.phone = {
        sku,
        n: 2,
        packed: 0,
        accepted: false,
        value: g.prices[sku] * 2,
      };
      changed = true;
    }
    incoming = 85;
  }
  for (const [title, done] of [
    ["First sale", g.log.served > 0],
    ["Local favorite", sum(g.friends) >= 15],
    ["Super scanner", g.log.best >= 10],
  ] as const)
    if (done && !g.awards.includes(title)) {
      g.awards.push(title);
      earn(g, 20);
      changed = true;
    }
  g.staff.forEach((w, i) => {
    const a = (team[i] ??= worker(p, i + 7, w.role));
    if (!a.actor.step(dt, t)) return;
    a.actor.root.rotation.x = 0.11 * Math.sin(t * 5);
    if ((a.wait -= dt) > 0) return;
    a.wait = 2 / w.skill;
    const rack = w.role === "Stockroom";
    if (w.role === "Restocker" || rack) {
      const f = g.fixtures.find(
        (f) =>
          f.bins.length &&
          (kind(f) === "Storage") === rack &&
          g.boxes.some(
            (b) =>
              fits(f, b.sku) &&
              f.bins.some(
                (c) => !c.n || (c.sku === b.sku && c.n < catalog[f.type].cap),
              ),
          ),
      );
      if (!f) return;
      if (a.job !== f) {
        a.job = f;
        a.actor.routeTo(g, front(f, f.r));
        return;
      }
      for (let j = 0; j < g.boxes.length; j++)
        for (let k = 0; k < 3; k++)
          if (transfer(g, f, k, j)) {
            changed = true;
            return;
          }
    } else if (w.role === "Cleaner") {
      a.actor.routeTo(g, { x: Math.floor(Math.random() * 7) - 3, z: 0 });
      if (!g.clean) {
        g.clean = true;
        changed = true;
      }
    } else {
      const f = g.fixtures.find(
        (f) => kind(f) === (w.role === "Cashier" ? "Till" : "Groom"),
      );
      if (f && a.job !== f) {
        a.job = f;
        const turns = w.role === "Cashier" ? [2, 1, 3] : [0];
        turns.some((k) => a.actor.routeTo(g, front(f, (f.r + k) % 4)));
      } else if (
        f &&
        w.role === "Groomer" &&
        g.phase === "Open" &&
        g.log.appointments < 3
      ) {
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
          changed = true;
        }
      } else if (a.pet) {
        a.pet.dispose();
        a.pet = undefined;
      }
    }
  });
  return changed;
}
export function wages(g: Game) {
  for (const w of g.staff) {
    g.log.wages += wage(w.skill);
    g.cash -= wage(w.skill);
  }
}
