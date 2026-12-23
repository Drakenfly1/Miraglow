export type Product = {
  id: string;
  brand: string;
  name: string;
  category: string;
  size: string;
  price: number;
  description: string;
  tile: number;
};
export const products: Product[] = [
  {
    id: "cerave-hydrating",
    brand: "CeraVe",
    name: "Hydrating Cleanser",
    category: "Nettoyants",
    size: "473 ml",
    price: 18,
    description:
      "Un nettoyant non moussant aux céramides et à l’acide hyaluronique pour les peaux normales à sèches.",
    tile: 0,
  },
  {
    id: "medicube-collagen",
    brand: "medicube",
    name: "Collagen Jelly Cream",
    category: "Hydratants",
    size: "110 ml",
    price: 29,
    description:
      "Une texture gelée rose au collagène et à la niacinamide. À appliquer en fin de routine pour un fini lumineux.",
    tile: 1,
  },
  {
    id: "ordinary-niacinamide",
    brand: "The Ordinary",
    name: "Niacinamide 10% + Zinc 1%",
    category: "Sérums",
    size: "30 ml",
    price: 9,
    description:
      "Un sérum aqueux pour les peaux sujettes aux brillances. Quelques gouttes avant la crème hydratante suffisent.",
    tile: 2,
  },
  {
    id: "sephora-red",
    brand: "Sephora Collection",
    name: "Cream Lip Stain — Always Red",
    category: "Maquillage",
    size: "01 · 5 ml",
    price: 15,
    description:
      "Un rouge à lèvres liquide mat dans la teinte rouge intense 01. Dessinez le contour avec la pointe de l’applicateur.",
    tile: 3,
  },
  {
    id: "kojie-san",
    brand: "Kojie San",
    name: "Savon à l’acide kojique",
    category: "Nettoyants",
    size: "135 g",
    price: 8,
    description:
      "Un savon exfoliant à rincer. Testez sur une petite zone avant utilisation et évitez les peaux irritées.",
    tile: 4,
  },
  {
    id: "aura-rose",
    brand: "Aura Cacia",
    name: "Organic Rosehip Oil",
    category: "Sérums",
    size: "30 ml",
    price: 17,
    description:
      "Huile végétale de rose musquée. Chauffez quelques gouttes dans les paumes avant de les presser sur la peau.",
    tile: 5,
  },
  {
    id: "anthelios",
    brand: "La Roche-Posay",
    name: "Anthelios UVMune 400 SPF 50+",
    category: "Solaires",
    size: "50 ml",
    price: 21,
    description:
      "Fluide invisible haute protection. Appliquez généreusement avant exposition et renouvelez régulièrement selon la notice.",
    tile: 6,
  },
  {
    id: "cerave-cream",
    brand: "CeraVe",
    name: "Moisturising Cream",
    category: "Hydratants",
    size: "454 g",
    price: 19,
    description:
      "Crème riche sans parfum pour le visage et le corps, destinée aux peaux sèches à très sèches.",
    tile: 7,
  },
  {
    id: "medicube-pads",
    brand: "medicube",
    name: "Zero Pore Pad 2.0",
    category: "Exfoliants",
    size: "70 disques",
    price: 26,
    description:
      "Des disques imprégnés aux AHA et BHA à utiliser après le nettoyage. Espacez les applications selon votre tolérance.",
    tile: 8,
  },
];
export const categories = [...new Set(products.map((p) => p.category))];
export const brands = [...new Set(products.map((p) => p.brand))];
export const find = (id: string) => products.find((p) => p.id === id);
export const money = (price: number) =>
  new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);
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
