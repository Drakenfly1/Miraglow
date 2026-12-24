import { fragrances } from "./fragrances.ts";
import { type Format, formats } from "./variants.ts";
import { additions, audience, type Audience } from "./extension.ts";
import { read } from "./office.ts";
export type Product = {
  audience?: Audience;
  formats?: Format[];
  colors?: string[];
  color?: string;
  hidden?: boolean;
  badge?: string;
  base?: "XAF";
  image?: string;
  stock?: number;
  id: string;
  brand: string;
  name: string;
  category: string;
  size: string;
  price: number;
  previousPrice?: number;
  fresh?: boolean;
  description: string;
  tile: number;
  actives: string;
};
export const inventory: Product[] = [
  {
    id: "cerave-hydrating",
    brand: "CeraVe",
    name: "Hydrating Cleanser",
    category: "Nettoyants",
    size: "473 ml",
    price: 10854,
    description:
      "Un nettoyant non moussant aux céramides et à l’acide hyaluronique pour les peaux normales à sèches.",
    tile: 0,
    actives: "Céramides, acide hyaluronique",
  },
  {
    id: "medicube-collagen",
    brand: "medicube",
    name: "Collagen Jelly Cream",
    category: "Hydratants",
    size: "110 ml",
    price: 17487,
    description:
      "Une texture gelée rose au collagène et à la niacinamide. À appliquer en fin de routine pour un fini lumineux.",
    tile: 1,
    actives: "Collagène, niacinamide",
  },
  {
    id: "ordinary-niacinamide",
    brand: "The Ordinary",
    name: "Niacinamide 10% + Zinc 1%",
    category: "Sérums",
    size: "30 ml",
    price: 5427,
    description:
      "Un sérum aqueux pour les peaux sujettes aux brillances. Quelques gouttes avant la crème hydratante suffisent.",
    tile: 2,
    actives: "Niacinamide, zinc PCA",
  },
  {
    id: "sephora-red",
    brand: "Sephora Collection",
    name: "Cream Lip Stain — Always Red",
    category: "Maquillage",
    size: "01 · 5 ml",
    price: 9045,
    description:
      "Un rouge à lèvres liquide mat dans la teinte rouge intense 01. Dessinez le contour avec la pointe de l’applicateur.",
    tile: 3,
    actives: "Pigments rouges",
  },
  {
    id: "kojie-san",
    brand: "Kojie San",
    name: "Savon à l’acide kojique",
    category: "Savons",
    size: "135 g",
    price: 4824,
    description:
      "Un savon exfoliant à rincer. Testez sur une petite zone avant utilisation et évitez les peaux irritées.",
    tile: 4,
    actives: "Acide kojique",
  },
  {
    id: "aura-rose",
    brand: "Aura Cacia",
    name: "Organic Rosehip Oil",
    category: "Huiles",
    size: "30 ml",
    price: 10251,
    description:
      "Huile végétale de rose musquée. Chauffez quelques gouttes dans les paumes avant de les presser sur la peau.",
    tile: 5,
    actives: "Huile de rose musquée",
  },
  {
    id: "anthelios",
    brand: "La Roche-Posay",
    name: "Anthelios UVMune 400 SPF 50+",
    category: "Solaires",
    size: "50 ml",
    price: 12663,
    description:
      "Fluide invisible haute protection. Appliquez généreusement avant exposition et renouvelez régulièrement selon la notice.",
    tile: 6,
    actives: "Filtres UVA et UVB",
  },
  {
    id: "cerave-cream",
    brand: "CeraVe",
    name: "Moisturising Cream",
    category: "Hydratants",
    size: "454 g",
    price: 11457,
    description:
      "Crème riche sans parfum pour le visage et le corps, destinée aux peaux sèches à très sèches.",
    tile: 7,
    actives: "Céramides, acide hyaluronique",
  },
  {
    id: "medicube-pads",
    brand: "medicube",
    name: "Zero Pore Pad 2.0",
    category: "Exfoliants",
    size: "70 disques",
    price: 15678,
    description:
      "Des disques imprégnés aux AHA et BHA à utiliser après le nettoyage. Espacez les applications selon votre tolérance.",
    tile: 8,
    actives: "AHA, BHA",
  },
  {
    id: "cerave-foaming",
    brand: "CeraVe",
    name: "Gel moussant nettoyant",
    category: "Gels",
    size: "473 ml",
    price: 11457,
    actives: "Céramides, niacinamide",
    description:
      "Gel nettoyant pour peaux normales à grasses ou mixtes. Faites mousser sur peau humide puis rincez.",
    tile: 9,
  },
  {
    id: "cerave-sa",
    brand: "CeraVe",
    name: "SA Gel nettoyant anti-rugosités",
    category: "Gels",
    size: "473 ml",
    price: 13266,
    actives: "Acide salicylique, céramides",
    description:
      "Gel exfoliant pour les zones rugueuses du corps et du visage. Rincez et évitez de cumuler les exfoliants.",
    tile: 10,
  },
  {
    id: "effaclar",
    brand: "La Roche-Posay",
    name: "Effaclar Gel moussant purifiant",
    category: "Gels",
    size: "200 ml",
    price: 9648,
    actives: "Zinc PCA",
    description:
      "Un gel nettoyant pour peaux mixtes à grasses. Massez sur peau humide et rincez.",
    tile: 11,
  },
  {
    id: "cerave-oil",
    brand: "CeraVe",
    name: "Huile lavante moussante hydratante",
    category: "Huiles",
    size: "473 ml",
    price: 12060,
    actives: "Squalane, céramides",
    description:
      "Huile nettoyante à rincer pour le visage et le corps. Convient aux peaux normales à très sèches.",
    tile: 12,
  },
  {
    id: "ordinary-ha",
    brand: "The Ordinary",
    name: "Hyaluronic Acid 2% + B5",
    category: "Sérums",
    size: "30 ml",
    price: 7236,
    actives: "Acide hyaluronique, panthénol",
    description:
      "Sérum hydratant à appliquer en quelques gouttes avant la crème.",
    tile: 13,
  },
  {
    id: "cicaplast",
    brand: "La Roche-Posay",
    name: "Cicaplast Baume B5+",
    category: "Hydratants",
    size: "40 ml",
    price: 7839,
    actives: "Panthénol, madécassoside",
    description:
      "Baume protecteur pour les zones sèches et inconfortables du visage et du corps.",
    tile: 14,
  },
  {
    id: "aura-amande",
    brand: "Aura Cacia",
    name: "Huile d’amande douce",
    category: "Huiles",
    size: "118 ml",
    price: 8442,
    actives: "Huile d’amande douce",
    description:
      "Huile de massage pour le corps. Appliquez sur peau encore légèrement humide. Évitez en cas d’allergie aux amandes.",
    tile: 15,
  },
  {
    id: "lipikar",
    brand: "La Roche-Posay",
    name: "Lipikar Syndet AP+",
    category: "Nettoyants",
    size: "400 ml",
    price: 10854,
    actives: "Niacinamide, beurre de karité",
    description:
      "Crème lavante pour peaux sèches. Appliquez sous la douche, rincez puis séchez sans frotter.",
    tile: 16,
  },
  {
    id: "ordinary-squalane",
    brand: "The Ordinary",
    name: "100% Plant-Derived Squalane",
    category: "Huiles",
    size: "30 ml",
    price: 7839,
    actives: "Squalane végétal",
    description:
      "Une huile légère à appliquer après les sérums aqueux, pour limiter la perte en eau.",
    tile: 17,
  },
  {
    id: "savon-noir",
    brand: "Artisanat",
    name: "Savon noir africain",
    category: "Savons",
    size: "100 g",
    price: 4824,
    actives: "Savon végétal",
    description:
      "Pain traditionnel pour le corps. Faites mousser entre les mains et rincez soigneusement.",
    tile: 18,
  },
  {
    id: "savon-karite",
    brand: "Artisanat",
    name: "Savon au karité et à l’avoine",
    category: "Savons",
    size: "100 g",
    price: 4824,
    actives: "Beurre de karité, avoine",
    description:
      "Savon solide pour la toilette des mains et du corps. Laissez sécher entre deux utilisations.",
    tile: 19,
  },
  {
    id: "savon-miel",
    brand: "Artisanat",
    name: "Savon au miel",
    category: "Savons",
    size: "100 g",
    price: 5427,
    actives: "Miel",
    description:
      "Un savon ambré pour les mains et le corps. Faites mousser sur peau humide et rincez.",
    tile: 20,
  },
  {
    id: "karite",
    brand: "Artisanat",
    name: "Beurre de karité fouetté",
    category: "Hydratants",
    size: "100 g",
    price: 8442,
    actives: "Beurre de karité",
    description:
      "Prélevez une noisette, faites fondre entre vos mains puis massez les zones sèches du corps.",
    tile: 21,
  },
  {
    id: "baobab",
    brand: "Artisanat",
    name: "Huile de baobab",
    category: "Huiles",
    size: "30 ml",
    price: 9648,
    actives: "Huile de graines de baobab",
    description:
      "Quelques gouttes en fin de routine sur peau humide pour assouplir les zones sèches.",
    tile: 22,
  },
  {
    id: "gommage",
    brand: "Artisanat",
    name: "Gommage au sucre roux",
    category: "Exfoliants",
    size: "150 g",
    price: 7236,
    actives: "Sucre roux",
    description:
      "Gommage corporel à utiliser sur peau humide. Massez délicatement puis rincez. Évitez le visage.",
    tile: 23,
  },
  {
    id: "aloe",
    brand: "Artisanat",
    name: "Gel hydratant à l’aloe vera",
    category: "Gels",
    size: "100 ml",
    price: 7236,
    actives: "Aloe vera",
    description: "Une texture légère à étaler sur le corps après la douche.",
    tile: 24,
  },
  {
    id: "rose",
    brand: "Artisanat",
    name: "Eau florale de rose",
    category: "Brumes",
    size: "100 ml",
    price: 6633,
    actives: "Hydrolat de rose",
    description:
      "Brumisez sur peau propre en évitant les yeux. Appliquez ensuite votre crème.",
    tile: 25,
  },
  {
    id: "levres",
    brand: "Artisanat",
    name: "Baume à lèvres à la cire d’abeille",
    category: "Lèvres",
    size: "15 g",
    price: 4824,
    actives: "Cire d’abeille",
    description:
      "Prélevez un peu de baume avec les mains propres et déposez une couche fine sur les lèvres.",
    tile: 26,
  },
  {
    id: "sensibio",
    brand: "Bioderma",
    name: "Sensibio H2O",
    category: "Nettoyants",
    size: "250 ml",
    price: 7839,
    actives: "Micelles",
    description:
      "Eau micellaire démaquillante pour peau sensible. Imbibez un coton et passez-le délicatement sur le visage.",
    tile: 27,
  },
  {
    id: "avene-thermale",
    brand: "Avène",
    name: "Eau thermale",
    category: "Brumes",
    size: "150 ml",
    price: 6030,
    actives: "Eau thermale d’Avène",
    description:
      "Vaporisez la brume sur le visage et le corps puis tamponnez délicatement.",
    tile: 28,
  },
  {
    id: "dercos",
    brand: "Vichy",
    name: "Dercos DS Shampooing antipelliculaire",
    category: "Cheveux",
    size: "200 ml",
    price: 10251,
    actives: "Disulfure de sélénium, acide salicylique",
    description:
      "Shampooing pour cheveux normaux à gras. Respectez les temps de pose de la notice puis rincez soigneusement.",
    tile: 29,
  },
  {
    id: "urea-mains",
    brand: "Eucerin",
    name: "UreaRepair PLUS Crème mains 5 %",
    category: "Mains et pieds",
    size: "75 ml",
    price: 6633,
    actives: "Urée, céramides",
    description:
      "Soin hydratant pour les mains sèches. Appliquez après lavage et massez jusqu’à absorption.",
    tile: 30,
  },
  {
    id: "cicaplast-levres",
    brand: "La Roche-Posay",
    name: "Cicaplast Lèvres",
    category: "Lèvres",
    size: "7,5 ml",
    price: 4824,
    actives: "Panthénol",
    description:
      "Baume protecteur à appliquer sur les lèvres sèches selon les besoins.",
    tile: 31,
  },
  {
    id: "vichy-homme",
    brand: "Vichy",
    name: "Homme Déodorant anti-transpirant 48 h",
    category: "Hygiène",
    size: "50 ml",
    price: 7839,
    actives: "Sels d’aluminium",
    description:
      "Déodorant bille à appliquer sur les aisselles propres et sèches. Évitez la peau irritée.",
    tile: 32,
  },
  {
    id: "urea-pieds",
    brand: "Eucerin",
    name: "UreaRepair PLUS Crème pieds 10 %",
    category: "Mains et pieds",
    size: "100 ml",
    price: 9045,
    actives: "Urée, céramides",
    description:
      "Crème pour les pieds secs. Appliquez sur les zones rugueuses et les talons.",
    tile: 33,
  },
  {
    id: "abcderm",
    brand: "Bioderma",
    name: "ABCDerm Gel moussant",
    category: "Bébé",
    size: "1 L",
    price: 11457,
    actives: "Base lavante douce",
    description:
      "Gel lavant pour la peau et les cheveux de bébé. Faites mousser puis rincez. Vérifiez les indications d’âge sur le flacon.",
    tile: 34,
  },
  {
    id: "cleanance",
    brand: "Avène",
    name: "Cleanance Gel nettoyant",
    category: "Gels",
    size: "400 ml",
    price: 10854,
    actives: "Eau thermale d’Avène",
    description:
      "Gel nettoyant sans savon pour peau grasse. Appliquez sur le visage humide et rincez.",
    tile: 35,
  },
  {
    id: "miraglow-rouge",
    brand: "Miraglow",
    name: "Rouge classique satiné",
    category: "Maquillage",
    size: "3,5 g",
    price: 7236,
    fresh: true,
    description:
      "Rouge à lèvres rouge vif. Appliquez au centre des lèvres puis étirez la couleur vers les commissures. Modèle de démonstration de la collection Miraglow.",
    tile: 36,
    actives: "Composition à confirmer",
  },
  {
    id: "miraglow-velours",
    brand: "Miraglow",
    name: "Rose velours mat",
    category: "Maquillage",
    size: "3,5 g",
    price: 6633,
    fresh: false,
    previousPrice: 8442,
    description:
      "Rouge à lèvres bois de rose. Appliquez au centre des lèvres puis étirez la couleur vers les commissures. Modèle de démonstration de la collection Miraglow.",
    tile: 37,
    actives: "Composition à confirmer",
  },
  {
    id: "miraglow-fleur",
    brand: "Miraglow",
    name: "Rose éclat satiné",
    category: "Maquillage",
    size: "3,5 g",
    price: 7236,
    fresh: true,
    previousPrice: 9045,
    description:
      "Rouge à lèvres rose fuchsia. Appliquez au centre des lèvres puis étirez la couleur vers les commissures. Modèle de démonstration de la collection Miraglow.",
    tile: 38,
    actives: "Composition à confirmer",
  },
  {
    id: "miraglow-grenat",
    brand: "Miraglow",
    name: "Grenat profond satiné",
    category: "Maquillage",
    size: "3,5 g",
    price: 7236,
    fresh: true,
    description:
      "Rouge à lèvres rouge grenat. Appliquez au centre des lèvres puis étirez la couleur vers les commissures. Modèle de démonstration de la collection Miraglow.",
    tile: 39,
    actives: "Composition à confirmer",
  },
  ...additions,
  ...fragrances,
];
const extra: Record<string, [string, number][]> = {
  "cerave-hydrating": [
    ["236 ml", 7600],
    ["1 L", 19200],
  ],
  "cerave-foaming": [
    ["236 ml", 7900],
    ["1 L", 19800],
  ],
  "cerave-sa": [["236 ml", 8900]],
  "cerave-cream": [
    ["177 ml", 8500],
    ["340 g", 10500],
  ],
  "ordinary-niacinamide": [["60 ml", 9400]],
  "ordinary-ha": [["60 ml", 12500]],
  effaclar: [["400 ml", 14900]],
  cicaplast: [["100 ml", 13500]],
  sensibio: [
    ["100 ml", 4900],
    ["500 ml", 13000],
  ],
  "avene-thermale": [
    ["50 ml", 3800],
    ["300 ml", 9500],
  ],
  "vaseline-original": [
    ["50 ml", 1800],
    ["250 ml", 4900],
  ],
  "mustela-gel": [["200 ml", 4500]],
};
const shades: Record<string, string[]> = {
  "sephora-red": ["01 Always Red", "13 Marvelous Mauve", "96 Red Velvet"],
  "kiko-hydra": ["03 Pearly Apricot", "17 Pearly Mauve", "20 Chestnut"],
  "miraglow-rouge": ["Rouge classique"],
  "miraglow-velours": ["Bois de rose"],
  "miraglow-fleur": ["Rose éclat"],
  "miraglow-grenat": ["Grenat profond"],
  "yara-lip": ["Rouge"],
};
for (const p of inventory) {
  p.formats ??= extra[p.id]?.map(([size, price]) => ({ size, price }));
  p.colors = shades[p.id];
  if (p.id === "sephora-red") {
    p.name = "Cream Lip Stain";
    p.size = "5 ml";
    p.description = "Rouge à lèvres liquide au fini mat.";
  }
  if (p.id === "kiko-hydra") {
    p.name = "3D Hydra Lipgloss";
    p.description = "Gloss brillant à porter seul ou sur un rouge à lèvres.";
  }
}
export const originals = inventory.slice();
export const changes = read<Record<string, Product>>("catalog", {});
for (const item of Object.values(changes)) {
  if (item.base !== "XAF") {
    item.price = Math.round(item.price * 603);
    if (item.previousPrice)
      item.previousPrice = Math.round(item.previousPrice * 603);
    item.base = "XAF";
  }
  const index = inventory.findIndex((p) => p.id === item.id);
  if (index < 0) inventory.push(item);
  else inventory[index] = item;
}
export const products = inventory.filter((p) => !p.hidden);
export const allCategories = [...new Set(inventory.map((p) => p.category))];
export const categories = [...new Set(products.map((p) => p.category))];
export const brands = [...new Set(products.map((p) => p.brand))];
export const labels = [...new Set(originals.map((p) => p.brand))].filter(
  (brand) => brand !== "Artisanat" && brands.includes(brand),
);
export const find = (id: string) => products.find((p) => p.id === id);
export const byCategory = (value: string) =>
  "/boutique?categorie=" + encodeURIComponent(value);
export const byBrand = (value: string) =>
  "/boutique?marque=" + encodeURIComponent(value);
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

export const families = ["Parapharmacie", "Artisanat", "Beauté"];
export const family = (p: Product) =>
  p.brand === "Artisanat"
    ? "Artisanat"
    : [
          "CeraVe",
          "La Roche-Posay",
          "Bioderma",
          "Avène",
          "Vichy",
          "Eucerin",
        ].includes(p.brand)
      ? "Parapharmacie"
      : "Beauté";
export const themes: Record<string, [number, string]> = {
  "Gels douche": [3, "Pour le bain et la douche"],
  Déodorants: [2, "Billes et sticks"],
  Épilation: [4, "Crèmes épilatoires"],
  Parfums: [1, "Eaux de parfum"],
  "Eaux de toilette": [2, "Des sillages légers"],
  Savons: [0, "Des pains doux et parfumés"],
  Sérums: [1, "Des soins ciblés"],
  Huiles: [2, "Des huiles nourrissantes"],
  Gels: [3, "Nettoyer ou exfolier"],
  Hydratants: [4, "Crèmes et baumes"],
  Solaires: [5, "Protection au quotidien"],
  Nettoyants: [3, "Un nettoyage en douceur"],
  Exfoliants: [6, "Pour une peau lisse"],
  Maquillage: [7, "Une touche de couleur"],
  Brumes: [1, "Fraîcheur florale"],
  Lèvres: [4, "Des lèvres douces"],
  Cheveux: [3, "Soin du cuir chevelu"],
  "Mains et pieds": [4, "Zones sèches"],
  Hygiène: [2, "Fraîcheur quotidienne"],
  Bébé: [3, "Toilette en douceur"],
};

export function match(query: string) {
  return products.filter((p) =>
    normalize(
      [
        p.brand,
        p.name,
        p.category,
        p.description,
        p.actives,
        formats(p)
          .map((f) => f.size)
          .join(" "),
        p.colors?.join(" "),
        p.brand === "Yves Saint Laurent" ? "ysl yvessaintlaurent" : "",
        family(p),
        audience(p),
        p.brand === "Narta" ? "narthan" : "",
        p.category === "Gels douche" ? "gel de douche gels de douche" : "",
        p.category === "Eaux de toilette" ? "eau de toilette parfum" : "",
      ].join(" "),
    ).includes(normalize(query)),
  );
}
