import { read } from "./office.ts";
import { find, type Product } from "./catalog.ts";
export type Bundle = { name: string; ids: string[]; enabled: boolean };
export type Campaign = {
  enabled: boolean;
  title: string;
  intro: string;
  cta: string;
  date: string;
  theme: string;
  after?: string;
  shape?: string;
  destination: string;
  tag: string;
  bundles: Bundle[];
};
const now = new Date();
export const defaults: Campaign = {
  enabled: true,
  title: "Noël en beauté",
  tag: "À venir · Édition de Noël",
  intro: "Trois soins, un coffret. Composez une attention qui lui ressemble.",
  cta: "Découvrir les coffrets",
  destination: "/coffret",
  theme: "Sapin",
  date:
    now.getFullYear() +
    (now.getMonth() === 11 && now.getDate() > 25 ? 1 : 0) +
    "-12-25T00:00",
  bundles: [
    {
      name: "Rituel d’éclat",
      enabled: true,
      ids: ["cerave-hydrating", "ordinary-niacinamide", "medicube-collagen"],
    },
    {
      name: "Douceur de Noël",
      enabled: true,
      ids: ["aura-rose", "miraglow-grenat", "medicube-collagen"],
    },
  ],
};
export const season = read<Campaign>("showcase", defaults);
export function resolveBundle(bundle: Bundle) {
  const items = bundle.ids.map(find).filter((p): p is Product => !!p);
  return bundle.enabled &&
    items.length === bundle.ids.length &&
    items.length >= 2 &&
    items.length <= 4 &&
    new Set(bundle.ids).size === items.length
    ? items
    : [];
}
