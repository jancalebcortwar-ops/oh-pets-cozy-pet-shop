import {
  legacyShop as fresh,
  level,
  collections,
  type Game,
  type Worker,
} from "./game.ts";
export const careers = [
  "Cashier",
  "Restocker",
  "Cleaner",
  "Stockroom",
  "Security",
  "Manager",
  "Groomer",
];
export const titles = [
  "Cashier",
  "Stocker",
  "Janitor",
  "Stockroom Clerk",
  "Security Guard",
  "Manager",
  "Groomer",
];
export const unlock = [5, 5, 5, 6, 7, 8, 9];
const roster = [
  "Mila Reyes",
  "Theo Cruz",
  "Jun Garcia",
  "Ivy Tan",
  "Nia Ramos",
  "Luis Vega",
  "Ella Santos",
  "Rafi Lee",
  "Ana Diaz",
  "Luca Lim",
  "Joy Flores",
  "Ben Castillo",
  "Suki Lara",
  "Max Ong",
];
export const applicants = roster.map((name, i) => {
  const tab = Math.floor(i / 2),
    fast = i % 2 === 0;
  return {
    name,
    role: careers[tab],
    skill: 1,
    xp: 0,
    look: i + 7,
    salary: 13000 + tab * 1000 + (fast ? 0 : 2500),
    fee: 20000 + tab * 5000 + (fast ? 0 : 7000),
    speed: fast ? 4 : 2,
    focus: fast ? 2 : 4,
    charm: fast ? 2 : 4,
    trait: fast ? "Energetic · quick feet" : "Thoughtful · careful service",
    outfit: [1, 1, 0, 0, 1],
    zone: 0,
  };
});
export function migrateTeam(old: Game | null) {
  if (!old) return null;
  const g = Object.assign(fresh(old.name), structuredClone(old));
  g.staff = old.staff.map((w, i) => ({
    ...applicants[i % applicants.length],
    ...w,
    zone: w.role === "Stockroom" ? 1 : 0,
    salary: 10000 + w.skill * 3000,
    look: i + 30,
    focus: Math.min(5, w.skill + 1),
  }));
  g.licenses = collections.flatMap((a, i) =>
    1 + Math.floor(a.ids[0] / 10) <= level(g) ||
    a.ids.some((k) => g.offered.includes(k))
      ? [i]
      : [],
  );
  g.log = { ...fresh(old.name).log, ...old.log, partial: true };
  for (const f of g.fixtures) f.legacy ??= true;
  for (const q of g.queue) q.lane = 0;
  return g;
}
export function hire(g: Game, i: number) {
  const a = applicants[i];
  if (
    !a ||
    level(g) < unlock[careers.indexOf(a.role)] ||
    g.cash < a.fee + a.salary ||
    g.staff.length >= Math.min(8, level(g)) ||
    g.staff.some((w) => w.look === a.look)
  )
    return false;
  g.staff.push(structuredClone(a));
  g.cash -= a.fee + a.salary;
  g.log.wages += a.salary;
  g.log.expenses += a.fee;
  return true;
}
export function practice(w: Worker, n: number) {
  if (w.skill >= 5) return;
  w.xp += n;
  if (w.xp >= 50) {
    w.xp -= 50;
    w.skill++;
    if (w.focus < 5) w.focus++;
    else if (w.speed < 5) w.speed++;
    else w.charm = Math.min(5, w.charm + 1);
  }
}
export function license(g: Game, i: number) {
  const a = collections[i];
  if (!a || level(g) < a.level || g.cash < a.fee || g.licenses.includes(i))
    return false;
  g.cash -= a.fee;
  g.log.permits += a.fee;
  g.licenses.push(i);
  g.recent.push(...a.ids);
  return true;
}
export const rewards = [100, 150, 200, 300, 400, 600, 1000];
export function claim(g: Game, date = new Date().toDateString()) {
  if (g.logins.includes(date) || g.logins.length >= 7) return false;
  g.log.gifts += rewards[g.logins.length] * 100;
  g.cash += rewards[g.logins.length] * 100;
  g.logins.push(date);
  return true;
}
export const fabric = ["", "#287d70", "#eb8595", "#7494ce", "#eda944"];
export const garments = ["Cap", "Shirt", "Trousers", "Shoes", "Apron"];
export const activity = new Map<Worker, string>();
