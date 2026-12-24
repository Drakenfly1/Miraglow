import { useEffect, useState, type ReactNode } from "react";
import { Shop } from "./shop";
import { find, products, type Product } from "../models/catalog";
import { formatPrice, isCurrency, type Currency } from "../models/currency";

type Bag = Record<string, number>;
type Panel = "panier" | "recherche" | "profil" | Product | null;
function useSaved<T>(key: string, initial: T, parse: (value: unknown) => T) {
  const [value, set] = useState<T>(() => {
    try {
      return parse(
        JSON.parse(localStorage.getItem("miraglow:" + key) ?? "null"),
      );
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("miraglow:" + key, JSON.stringify(value));
    } catch {
      /* Session en mémoire si le stockage est indisponible. */
    }
  }, [value, key]);
  return [value, set] as const;
}
function useController() {
  const [currency, setCurrency] = useSaved<Currency>(
    "devise",
    "DOL",
    (value) => (isCurrency(value) ? value : "DOL"),
  );
  const [bag, save] = useSaved<Bag>("panier", {}, (value) =>
    Object.fromEntries(
      Object.entries(value ?? {}).filter(
        ([id, n]) => find(id) && Number.isInteger(n) && n > 0 && n <= 99,
      ),
    ),
  );
  const [favorites, setFavorites] = useSaved<string[]>("favoris", [], (v) =>
    Array.isArray(v) ? v.filter((id) => find(id)) : [],
  );
  const [profile, setProfile] = useSaved("profil", "", (v) =>
    typeof v === "string" ? v : "",
  );
  const [panel, open] = useState<Panel>(null);
  const toggle = (id: string) =>
    setFavorites((current) =>
      current.includes(id) ? current.filter((v) => v !== id) : [...current, id],
    );
  function change(id: string, delta: number) {
    save((current) => {
      const next = { ...current };
      next[id] = Math.min(find(id)?.stock ?? 99, 99, (next[id] || 0) + delta);
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }
  function add(items: Product[], qty = 1) {
    if (items.some((p) => p.stock === 0)) {
      window.alert("Un produit est épuisé.");
      return;
    }
    items.forEach((p) => change(p.id, qty));
    open("panier");
  }
  const lines = products
    .filter((p) => bag[p.id])
    .map((p) => ({ product: p, qty: Math.min(p.stock ?? 99, bag[p.id]) }))
    .filter((l) => l.qty > 0);
  const count = lines.reduce((n, l) => n + l.qty, 0),
    total = lines.reduce((n, l) => n + l.qty * l.product.price, 0);
  return {
    currency,
    setCurrency,
    money: (dollars: number) => formatPrice(dollars, currency),
    lines,
    count,
    total,
    add,
    change,
    favorites,
    toggle,
    profile,
    setProfile,
    panel,
    open,
  };
}
export type ShopState = ReturnType<typeof useController>;

export function ShopProvider({ children }: { children: ReactNode }) {
  return <Shop.Provider value={useController()}>{children}</Shop.Provider>;
}
