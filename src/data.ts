export const names = [
  "Hydrating Milk Cleanser",
  "Mineral Clay Cleanser",
  "Heartleaf Foam Cleanser",
  "Brightening Cleanser",
  "Cica Calming Cleansing Gel",
  "Berry Gel Cleanser",
  "Daily Body Lotion",
  "Exfoliating Body Scrub",
  "Gentle Body Wash",
  "Body Oil",
  "Shea Body Butter",
  "Midnight Black Matte Lipstick",
  "Classic Red Satin Lipstick",
  "Velvet Matte Lipstick",
  "Deep Garnet Satin Lipstick",
  "Vitamin C Energizing Eye Cream",
  "Under Eye Care Brightening Serum",
  "Lid Cleansing Pads",
  "Micro Eye Care Compress Mask",
  "Retinol Renewal Eye Cream",
  "Brightening Eye Serum",
  "Vitamin C Eye Serum",
  "Eye Repair Cream",
  "Soothing Eye Gel",
  "Green Tea Daily Gel Cleanser",
];
export const prices = [
  20, 22, 14, 22, 18, 19, 20, 24, 18, 28, 26, 23, 22, 24, 23, 22, 20, 18, 20,
  22, 20, 24, 21, 18, 21,
];
export const money = (n: number) => "$" + n.toFixed(2) + " USD";
export const groups: Record<string, number[]> = {
  cleanser: [0, 1, 2, 3, 4, 5, 24],
  body: [6, 7, 8, 9, 10],
  lipstick: [12, 13, 11, 14],
  eyes: [15, 16, 17, 18, 19, 20, 21, 22, 23],
  all: names.map((_, i) => i),
};
export const titles: Record<string, string> = {
  cleanser: "Cleanser",
  body: "Body Care",
  eyes: "Eye Care",
  lipstick: "Lipstick",
  all: "All Products",
  toner: "Toner",
  moisturizer: "Moisturizer",
  mask: "Face Mask",
  sun: "Sunscreen",
};
for (const [key, title, , price] of [
  ["toner", "Rosewater Toner", "cat4", 18],
  ["moisturizer", "Barrier Repair Cream", "routine2", 24],
  ["mask", "Hydrating Face Mask", "cat2", 14],
  ["sun", "Daily SPF 40", "cat3", 20],
] as const) {
  const id = names.length;
  names.push(title);
  prices.push(price);
  groups[key] = [id];
  groups.all.push(id);
}
export const photo = (i: number) =>
  ["cat4", "routine2", "cat2", "cat3"][i - 25] || "p" + i;
export const category = (i: number) =>
  Object.keys(groups).find((k) => k !== "all" && groups[k].includes(i))!;
export const slides = [
  [
    "face",
    "Nature That Loves<br>Your Skin",
    "Powered by plant stem cells. Gentle, effective, and kind to your skin",
    "Discover More",
    "featured",
  ],
  [
    "routine1",
    "Hydration That<br>Goes Deeper",
    "A daily dose of moisture for radiant skin.",
    "Explore hydration",
    "routine",
  ],
  [
    "glow",
    "Less Steps, More<br>glow ritual",
    "Clean formulas. Real results. No extra fuss.",
    "Shop now",
    "all",
  ],
];
export const cats = [
  "cleanser",
  "body",
  "mask",
  "sun",
  "toner",
  "lipstick",
  "eyes",
];
export function sizesFor(i: number) {
  if (category(i) === "lipstick") return ["3.5 g"];
  if (i === 18 || i === 17) return ["30 Pads", "60 Pads"];
  if (category(i) === "eyes")
    return i === 22 ? ["30 g", "50 g"] : ["15 ml", "30 ml", "60 ml"];
  return i === 24 ? ["150 ml", "300 ml"] : ["250 ml", "500 ml"];
}
