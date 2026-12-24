import type { Product } from "./catalog.ts";
const scents: [
  string,
  string,
  string,
  "Homme" | "Femme",
  string,
  string,
  number[][],
][] = [
  [
    "dior-sauvage",
    "Dior",
    "Sauvage",
    "Homme",
    "Bergamote, vanille",
    "Un départ frais sur un fond ambré.",
    [
      [60, 67000],
      [100, 92000],
      [200, 135000],
    ],
  ],
  [
    "miss-dior",
    "Dior",
    "Miss Dior",
    "Femme",
    "Rose, pivoine",
    "Un bouquet floral au sillage tendre.",
    [
      [30, 53000],
      [50, 76000],
      [100, 107000],
    ],
  ],
  [
    "jadore",
    "Dior",
    "J’adore",
    "Femme",
    "Jasmin, ylang-ylang",
    "Des fleurs blanches dans le flacon amphore de Dior.",
    [
      [30, 54000],
      [50, 79000],
      [100, 109000],
    ],
  ],
  [
    "ysl-libre",
    "Yves Saint Laurent",
    "Libre",
    "Femme",
    "Lavande, fleur d’oranger",
    "La fraîcheur aromatique de la lavande rencontre la fleur d’oranger.",
    [
      [30, 49000],
      [50, 72000],
      [90, 98000],
    ],
  ],
  [
    "ysl-opium",
    "Yves Saint Laurent",
    "Black Opium",
    "Femme",
    "Café, vanille",
    "Un accord gourmand aux notes de café et de fleurs blanches.",
    [
      [30, 48000],
      [50, 69000],
      [90, 96000],
    ],
  ],
  [
    "ysl-y",
    "Yves Saint Laurent",
    "Y",
    "Homme",
    "Sauge, bois ambrés",
    "Un parfum aromatique et boisé.",
    [
      [60, 62000],
      [100, 87000],
    ],
  ],
  [
    "coco-mademoiselle",
    "Chanel",
    "Coco Mademoiselle",
    "Femme",
    "Orange, patchouli",
    "Des agrumes lumineux sur un fond de patchouli.",
    [
      [35, 57000],
      [50, 80000],
      [100, 113000],
    ],
  ],
  [
    "bleu-chanel",
    "Chanel",
    "Bleu de Chanel",
    "Homme",
    "Santal, cèdre",
    "Un sillage boisé aux accents frais.",
    [
      [50, 68000],
      [100, 95000],
      [150, 123000],
    ],
  ],
  [
    "acqua-gio",
    "Giorgio Armani",
    "Acqua di Giò pour Homme",
    "Homme",
    "Bergamote, notes marines",
    "Une fraîcheur marine et citronnée.",
    [
      [50, 48000],
      [100, 71000],
      [200, 99000],
    ],
  ],
];
export const fragrances: Product[] = scents.map(
  ([id, brand, title, audience, actives, description, volumes], i) => {
    const [first, ...formats] = volumes.map(([ml, price]) => ({
      size: ml + " ml",
      price,
    }));
    return {
      id,
      brand,
      name: title + (i === 8 ? " · Eau de toilette" : " · Eau de parfum"),
      audience,
      actives,
      description,
      ...first,
      formats,
      category: i === 8 ? "Eaux de toilette" : "Parfums",
      tile: 63 + i,
      fresh: true,
    };
  },
);
