import type { Game } from "./game.ts";

// Only cash movements belong here. Stock consumed by sales or pet care
// is already accounted for when the original cartons were purchased.
const sources = {
  sales: "Sales",
  orders: "Online",
  services: "Grooming",
  tips: "Tips",
  bonus: "Combos",
  rewards: "Missions",
  gifts: "Gifts",
  resale: "Resale",
  borrowed: "Advance",
  repaid: "Repayment",
  wholesale: "Restocking",
  permits: "Licenses",
  expansion: "Expansion",
  furniture: "Shop purchases",
  wages: "Wages",
  electricity: "Power",
  expenses: "Operations",
} as const;
type Source = keyof typeof sources;
const keys = Object.keys(sources) as Source[];
const income = new Set<Source>([
  "sales",
  "orders",
  "services",
  "tips",
  "bonus",
  "rewards",
  "gifts",
  "resale",
  "borrowed",
]);
export type Movement = [number, Source, number];
export const movementName = (source: Source) =>
  Object.hasOwn(sources, source) ? sources[source] : "Other";

export function cashTracker(g: Game) {
  const previous = keys.map((k) => g.log[k] || 0);
  return () => {
    keys.forEach((key, i) => {
      const value = g.log[key] || 0;
      const amount = (value - previous[i]) * (income.has(key) ? 1 : -1);
      if (amount)
        (g.log.movements ??= []).push([
          Math.floor(g.minutes / 10) * 10,
          key,
          amount,
        ]);
      previous[i] = value;
    });
  };
}
