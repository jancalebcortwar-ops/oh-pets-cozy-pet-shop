import type { Game } from "./game";
export const valuations = ["Cheap", "Fair", "Pricey", "Too pricey"];
export const reactions = [
  "What a great deal!",
  "That’s a fair price.",
  "A little expensive.",
  "Too expensive!",
];
export function band(g: Game, i: number) {
  const rate = (g.prices[i] * 100) / g.market[i];
  return rate < 100 ? 0 : rate < 130 ? 1 : rate < 140 ? 2 : 3;
}
export function adjust(g: Game, i: number, step: number, minimum: number) {
  if (!g.market[i] || ![-1, 0, 1].includes(step)) return;
  const m = g.market[i];
  g.auto[i] = step === 0;
  g.prices[i] = step
    ? Math.max(
        minimum,
        Math.min(m * 5, g.prices[i] + step * Math.round(m / 10)),
      )
    : Math.round(m * 1.1);
}
export function newMarket(g: Game, base: number[], random = Math.random) {
  base.forEach((p, i) => {
    // Small movements around a fixed reference keep long campaigns bounded.
    g.market[i] = Math.round((p * (98 + Math.floor(random() * 5))) / 100);
    if (g.auto[i]) adjust(g, i, 0, 0);
  });
}
