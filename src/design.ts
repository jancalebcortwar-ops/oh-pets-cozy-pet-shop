import type { Game } from "./game";
export const groups = [
  "Plants",
  "Lights",
  "Toys & trinkets",
  "Seating",
  "Signs & pictures",
  "Pet corner",
  "Seasonal",
];
export const accents = [
  "Flower pot|Cactus|Lucky bamboo|Hanging fern|Monstera|Tea tree",
  "Paper lantern|Reading lamp|Fairy lights",
  "Yarn ball|Ribbon toy",
  "Garden bench|Vanilla chair",
  "Clock stand|Portrait|Welcome paws",
  "Puppy bed|Cat tree|Scratch post|Pet bowls",
  "Christmas tree|Christmas lights|Christmas wreath|Gift boxes|Snowman|Halloween pumpkin|Spooky ghost|Valentine heart|New Year star",
].flatMap((row, group) =>
  row.split("|").map((name, i) => ({
    name,
    group,
    price: (65 + i * 20 + group * 10) * 100,
    kind: "Decor",
    cap: 0,
    level: i > 3 ? 2 : 1,
  })),
);
export const exteriorParts = [
  "Sign",
  "Facade",
  "Awning",
  "Entrance",
  "Window boxes",
  "Plants",
  "Lights",
];
export const sections = [
  "Wallpaper",
  "Lower wall",
  "Floor",
  "Shopfront theme",
  ...exteriorParts,
];
export function frontage(values: number[]) {
  return exteriorParts.map((_, j) =>
    values[4 + j] ? values[4 + j] - 1 : values[3],
  );
}

export const options = [
  "Classic|Cream|Peach|Sage|Lavender|Sky blue|Rose|Mint stripes|Polka dots",
  "Classic|Match wall|Cream panels|Wood paneling|White tiles|Brick|Green tiles|Pink tiles",
  "Parquet|Mint tiles|Terracotta|Mosaic|Black & white|Gold checker|Herringbone|Large tiles|Mini checker|Stone",
  "Original|Strawberry café|Moonlit garden|Honey parade",
  ...exteriorParts.map(() => "Follow theme|Original|Strawberry|Moonlit|Honey"),
].map((s, k) =>
  s.split("|").map((name, i) => ({
    name,
    level: i > 6 ? 3 : 1,
    price:
      k > 3 ? (i < 2 ? 0 : 10000) : !i ? 0 : k === 3 ? 50000 : i * 2500 + 5000,
  })),
);
export function designs() {
  return {
    owned: [] as number[],
    active: sections.map(() => 0),
    previous: sections.map(() => 0),
  };
}
export function designCost(g: Game, id: number) {
  const k = Math.floor(id / 10),
    i = id % 10;
  // Bought sets include each of the parts, even after switching themes.
  if (
    g.design.owned.includes(id) ||
    (k > 3 && g.design.owned.includes(30 + i - 1))
  )
    return 0;
  return options[k][i].price;
}
export function applyDesign(g: Game, id: number, l: number) {
  const k = Math.floor(id / 10),
    i = id % 10,
    a = options[k]?.[i];
  if (!a || a.level > l) return false;
  const cost = designCost(g, id);
  if (cost) {
    if (g.cash < cost) return false;
    g.cash -= cost;
    g.log.furniture += cost;
    g.design.owned.push(id);
  }
  if (g.design.active[k] !== i) {
    g.design.previous[k] = g.design.active[k];
    g.design.active[k] = i;
  }
  return true;
}
export const appealLimit = 30;
export function appeal(g: Game) {
  let n = frontage(g.design.active).some(Boolean) ? 5 : 0;
  const seen = new Map<number, number>();
  for (const { type } of g.fixtures) {
    const group = accents[type - 29]?.group;
    const bonus =
      type === 29
        ? 2
        : group === 5 || [26, 27, 28].includes(type)
          ? 5
          : group === 6
            ? 3
            : group === 1
              ? 2
              : group !== undefined || type === 16 || type === 17
                ? 1
                : 0;
    if (!bonus) continue;
    const count = seen.get(type) ?? 0;
    n += bonus / 2 ** count;
    seen.set(type, count + 1);
  }
  return Math.min(appealLimit, Math.round(n * 10) / 10);
}

// Draw the same silhouettes and accents as the shelf-sized 3D ornaments.
export function ornamentArt(id: number) {
  const circle = (x: number, y: number, r: number, c: string) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
  const path = (d: string, c: string) =>
    '<path d="' + d + '" fill="' + c + '"/>';
  const red = "#f57478",
    green = "#72bd82",
    cream = "#ffefca",
    dark = "#346d57",
    wood = "#e69b68",
    gold = "#ffd56b";
  const pole = path("M30 42V13h4v29H19v-3h26v3Z", wood);
  const flowerpot = path("M19 26h26l-4 16H23Z", wood);
  const eyes = circle(27, 22, 1.6, dark) + circle(37, 22, 1.6, dark);
  const ring = (radius: number) =>
    Array.from({ length: 12 }, (_, j) =>
      circle(
        32 + radius * Math.cos((j * Math.PI) / 6),
        21 + radius * Math.sin((j * Math.PI) / 6),
        radius === 13 ? 4 : 2.9,
        [green, red, gold][j % 3],
      ),
    ).join("");
  switch (id) {
    case 0:
      return (
        [20, 32, 44]
          .map(
            (x, i) =>
              circle(x, i === 1 ? 12 : 17, 7, red) +
              circle(x, i === 1 ? 12 : 17, 2, gold),
          )
          .join("") + path("M9 23h46v15H9Z", green)
      );
    case 1:
      return (
        path(
          "M27 33V23Q14 24 16 13Q20 9 21 18H27V8Q31 1 36 8V19H42V13Q48 8 48 18Q48 26 36 25V33Z",
          green,
        ) + flowerpot
      );
    case 2:
      return path("M20 30V12h6v18m3 0V4h6v26m3 0V9h6v21", green) + flowerpot;
    case 3:
      return (
        path("M32 3L15 26h34Z", cream) +
        circle(24, 23, 9, green) +
        circle(38, 23, 9, dark) +
        flowerpot
      );
    case 4:
      return (
        circle(19, 20, 10, dark) +
        circle(33, 13, 11, green) +
        circle(45, 21, 10, dark) +
        flowerpot
      );
    case 5:
      return (
        pole +
        circle(21, 19, 10, green) +
        circle(42, 19, 10, green) +
        circle(32, 13, 11, dark)
      );
    case 6:
      return pole + circle(32, 19, 14, red) + path("M19 15h26v6H19Z", gold);
    case 7:
      return pole + path("M23 6h18l9 19H14Z", green) + circle(32, 27, 4, gold);
    case 8:
    case 21:
      return pole + ring(15) + ring(8);
    case 9:
    case 10:
      return (
        circle(32, 28, 14, red) +
        path("M19 24h26v5H19Z", cream) +
        (id === 10 ? path("M32 13L16 3v14l16-4 16 4V3Z", red) : "")
      );
    case 11:
    case 12:
      return (
        '<g transform="' +
        (id === 12 ? "translate(12 0) scale(.64 1)" : "") +
        '">' +
        path(
          "M9 10H55V24H9ZM13 30H18V42H13ZM46 30H51V42H46Z",
          id === 11 ? green : red,
        ) +
        path("M6 25H58V33H6Z", wood) +
        "</g>"
      );
    case 13:
      return pole + circle(32, 20, 15, cream) + path("M32 9v12h8", cream);
    case 14:
    case 15:
      return (
        pole +
        path("M12 7H52V33H12Z", wood) +
        (id === 14
          ? circle(32, 21, 10, cream) + eyes
          : '<text x="14" y="24" font-size="12" fill="white" stroke="none">Woof!</text>')
      );
    case 16:
      return (
        path("M6 29Q6 7 32 12Q58 7 58 29Q58 44 32 41Q6 44 6 29", red) +
        '<ellipse cx="32" cy="29" rx="20" ry="8" fill="#fff2ca"/>'
      );
    case 17:
    case 18:
      return (
        pole +
        path("M27 9H37V36H27Z", gold) +
        (id === 17 ? path("M12 4H52V12H12ZM32 20H56V26H32Z", red) : "")
      );
    case 19:
      return (
        path("M6 21H27L31 36H3Z", red) + path("M37 21H58L61 36H33Z", "#8acfe9")
      );
    case 20:
      return (
        pole +
        path("M32 4L12 35H52Z", green) +
        circle(32, 6, 4, gold) +
        circle(31, 20, 3, red)
      );
    case 22:
      return pole + ring(13) + circle(32, 34, 6, red);
    case 23:
      return (
        path("M13 8H51V42H13Z", red) +
        path("M28 8H36V42H28ZM13 19H51V25H13Z", gold)
      );
    case 24:
    case 26:
      return (
        circle(32, 32, 12, cream) +
        circle(32, 19, 12, cream) +
        eyes +
        (id === 24 ? path("M19 27H45V31H19Z", red) : "")
      );
    case 25:
      return pole + circle(32, 25, 16, "#f48b36") + eyes;
    case 27:
      return pole + path("M32 34L15 17Q10 0 32 10Q54 0 49 17Z", red);
    default:
      return (
        pole +
        path("M32 2l7 11 13 3-10 10 2 12-12-6-12 6 2-12L12 16l13-3Z", gold)
      );
  }
}
