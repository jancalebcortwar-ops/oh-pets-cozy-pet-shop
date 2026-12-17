export const goods = [
  { name: "Pup Crunch", color: "#ff9554", price: 160, cost: 90 },
  { name: "Kitty Bites", color: "#ee859c", price: 130, cost: 70 },
  { name: "Bunny Mix", color: "#71cbaa", price: 100, cost: 55 },
];
export function fresh(name: string) {
  return {
    name,
    day: 1,
    cash: 15000,
    xp: 0,
    phase: "Morning" as "Morning" | "Open" | "Report",
    stock: [0, 0, 0],
    boxes: [false, false, false],
    hand: -1,
    sold: [0, 0, 0],
  };
}
export type Game = ReturnType<typeof fresh>;
export function stock(g: Game, i: number) {
  if (g.hand !== i || !g.boxes[i]) return false;
  g.stock[i] += 6;
  g.hand = -1;
  return true;
}
export function unpack(g: Game, i: number) {
  const cost = goods[i].cost * 6;
  if (g.boxes[i] || g.hand !== -1 || g.cash < cost) return false;
  g.cash -= cost;
  g.boxes[i] = true;
  g.hand = i;
  return true;
}
export function pay(g: Game, i: number) {
  if (g.phase !== "Open" || !g.stock[i]) return false;
  g.stock[i]--;
  g.sold[i]++;
  g.cash += goods[i].price;
  g.xp += 20;
  return true;
}
export function totals(g: Game) {
  return goods.reduce(
    (t, p, i) => ({
      sales: t.sales + p.price * g.sold[i],
      profit: t.profit + (p.price - p.cost) * g.sold[i],
      count: t.count + g.sold[i],
    }),
    { sales: 0, profit: 0, count: 0 },
  );
}
export function tomorrow(g: Game) {
  if (g.phase !== "Report") return;
  g.day++;
  g.phase = "Morning";
  g.sold.fill(0);
  g.boxes = g.stock.map((n, i) => n > 0 || g.hand === i);
}
