import { account, useMember } from "./auth";
import { useRef } from "react";
import { apiFetch } from "../api.ts";
import { useNavigate } from "react-router-dom";
import { decodeLine, lineKey } from "../models/variants";
import { useEffect, useState, type ReactNode } from "react";
import { Shop } from "./shop";
import { find, products, type Product } from "../models/catalog";
import {
  formatPrice,
  regionalCurrency,
  isCurrency,
  type Currency,
} from "../models/currency";

let writes: Promise<unknown> = Promise.resolve();
type Bag = Record<string, number>;
type Panel = "recherche" | Product | null;
function useSaved<T>(key: string, initial: T, parse: (value: unknown) => T) {
  const member = useMember();
  const cloud =
    member && (key === "panier" || key === "favoris") ? member : null;
  const last = useRef("");
  const [value, set] = useState<T>(() => {
    try {
      if (cloud) {
        const remote = key === "panier" ? cloud.panier : cloud.favoris;
        const data = parse(remote);
        last.current = JSON.stringify(data);
        if (cloud.failed) return data;
        const guest = parse(
          JSON.parse(localStorage.getItem("miraglow:" + key) ?? "null"),
        );
        return parse(
          Array.isArray(data) && Array.isArray(guest)
            ? Array.from(new Set([...data, ...guest]))
            : { ...data, ...guest },
        );
      }
      return parse(
        JSON.parse(localStorage.getItem("miraglow:" + key) ?? "null"),
      );
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      if (cloud) {
        if (cloud.failed) return;
        const json = JSON.stringify(value);
        const guestKey = "miraglow:" + key;
        const guest = localStorage.getItem(guestKey);
        const clearGuest = () => {
          if (guest && localStorage.getItem(guestKey) === guest)
            localStorage.removeItem(guestKey);
        };
        if (last.current === json) {
          clearGuest();
          return;
        }
        last.current = json;
        Object.assign(cloud, { [key]: value });
        writes = writes
          .then(() => account(cloud.id, { [key]: value }))
          .then(clearGuest)
          .catch(() =>
            alert("Synchronisation impossible. Vérifiez votre connexion."),
          );

        return;
      }
      localStorage.setItem("miraglow:" + key, JSON.stringify(value));
    } catch {
      /* Session en mémoire si le stockage est indisponible. */
    }
  }, [value, key]);
  return [value, set] as const;
}
function useController() {
  const navigate = useNavigate();
  const [choice, setCurrency] = useSaved<Currency | "auto">(
    "currencyPreference",
    "auto",
    (v) => (isCurrency(v) ? v : "auto"),
  );
  const [region, setRegion] = useState<Currency>(() => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    // Certaines versions d’ICU regroupent Douala et Lagos.
    const locale = new Intl.Locale(navigator.language).region;
    return regionalCurrency(zone === "Africa/Lagos" ? locale : undefined, zone);
  });
  useEffect(() => {
    if (choice !== "auto") return;
    const controller = new AbortController();
    apiFetch("/api/region", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (
          typeof data?.country === "string" &&
          /^[A-Z]{2}$/.test(data.country) &&
          data.country !== "XX"
        )
          setRegion(regionalCurrency(data.country));
      })
      .catch(() => {});
    return () => controller.abort();
  }, [choice]);
  const currency = choice === "auto" ? region : choice;
  const [bag, save] = useSaved<Bag>("panier", {}, (value) => {
    const restored: Bag = {};
    const used: Bag = {};
    for (const [key, n] of Object.entries(value ?? {})) {
      const p = decodeLine(key, find);
      if (
        !p ||
        typeof n !== "number" ||
        !Number.isInteger(n) ||
        n < 1 ||
        n > 99
      )
        continue;
      const qty = Math.min(n, (p.stock ?? Infinity) - (used[p.id] ?? 0));
      if (qty > 0) {
        restored[lineKey(p)] = qty;
        used[p.id] = (used[p.id] ?? 0) + qty;
      }
    }
    return restored;
  });
  const [favorites, setFavorites] = useSaved<string[]>("favoris", [], (v) =>
    Array.isArray(v) ? v.filter((id) => find(id)) : [],
  );
  const profile = useMember()?.profile?.first || "";
  const [panel, open] = useState<Panel>(null);
  const toggle = (id: string) =>
    setFavorites((current) =>
      current.includes(id) ? current.filter((v) => v !== id) : [...current, id],
    );
  function change(id: string, delta: number) {
    save((current) => {
      const next = { ...current };
      const p = decodeLine(id, find);
      if (!p) return current;
      const other = Object.entries(current).reduce(
        (sum, [key, n]) =>
          key !== id && decodeLine(key, find)?.id === p.id ? sum + n : sum,
        0,
      );
      next[id] = Math.min(
        (p.stock ?? Infinity) - other,
        99,
        (next[id] || 0) + delta,
      );
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }
  function add(items: Product[], qty = 1) {
    if (items.some((p) => p.stock === 0)) {
      window.alert("Un produit est épuisé.");
      return;
    }
    items.forEach((p) => change(lineKey(p), qty));
    open(null);
    navigate("/panier");
  }
  const lines = Object.entries(bag).flatMap(([key, qty]) => {
    const product = decodeLine(key, find);
    return product ? [{ key, product, qty }] : [];
  });
  const count = lines.reduce((n, l) => n + l.qty, 0),
    total = lines.reduce((n, l) => n + l.qty * l.product.price, 0);
  return {
    currency,
    choice,
    setCurrency,
    money: (xaf: number) => formatPrice(xaf, currency),
    lines,
    count,
    total,
    add,
    change,
    clearBag: () => save({}),
    favorites,
    toggle,
    profile,

    panel,
    open,
  };
}
export type ShopState = ReturnType<typeof useController>;

export function ShopProvider({ children }: { children: ReactNode }) {
  return <Shop.Provider value={useController()}>{children}</Shop.Provider>;
}
