import type { Currency } from "./currency";
export const states = [
  "À confirmer",
  "Confirmée",
  "En préparation",
  "Livrée",
  "Annulée",
] as const;
export interface Order {
  base?: "XAF";
  id: string;
  date: number;
  customer: string;
  message: string;
  status: (typeof states)[number];
  total: number;
  currency: Currency;
  items: { id: string; qty: number; size?: string; color?: string }[];
}
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem("mg:" + key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function save(key: string, value: unknown) {
  localStorage.setItem("mg:" + key, JSON.stringify(value));
}
export const orders = () => read<Order[]>("orders", []);
export const defaultPhone = "237657979006";
export const phone = () => read("phone", defaultPhone);
export const whatsapp = (text: string) =>
  "https://wa.me/" + phone() + "?text=" + encodeURIComponent(text);
export const visits = () => read<number[]>("views", []);
export function sessionStarts(views: number[]) {
  return views.filter(
    (time, i) => i === 0 || time - views[i - 1] >= 30 * 60 * 1000,
  );
}
export function localId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
export function track() {
  const key = "mg:active:" + localId();
  function beat() {
    if (document.hidden) localStorage.removeItem(key);
    else localStorage.setItem(key, String(Date.now()));
  }
  try {
    for (const k of Object.keys(localStorage)) {
      if (
        k.startsWith("mg:active:") &&
        Date.now() - Number(localStorage.getItem(k)) >= 12000
      )
        localStorage.removeItem(k);
    }
    save("views", [
      ...visits().filter((t) => Date.now() - t < 31 * 86400000),
      Date.now(),
    ]);
    beat();
  } catch {
    return;
  }
  const timer = setInterval(beat, 5000);
  document.addEventListener("visibilitychange", beat);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", beat);
    localStorage.removeItem(key);
  };
}
export function active() {
  return Object.keys(localStorage).filter(
    (k) =>
      k.startsWith("mg:active:") &&
      Date.now() - Number(localStorage.getItem(k)) < 12000,
  ).length;
}
