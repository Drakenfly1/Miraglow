import type { Currency } from "./currency.ts";
export const states = [
  "À confirmer",
  "Confirmée",
  "En préparation",
  "Livrée",
  "Annulée",
] as const;
export interface Order {
  base?: "XAF";
  pending?: boolean;
  owner?: string;
  unverified?: boolean;
  id: string;
  date: number;
  customer: string;
  message: string;
  status: (typeof states)[number];
  total: number;
  currency: Currency;
  items: {
    id: string;
    qty: number;
    custom?: boolean;
    price?: number;
    name?: string;
    size?: string;
    color?: string;
  }[];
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
// The fragment keeps order details out of the hosting server's request logs.
export const whatsapp = (text: string) =>
  "/whatsapp#" + encodeURIComponent(text);
export const whatsappDestination = (phone: string, text: string) =>
  "https://wa.me/" + phone + "?text=" + encodeURIComponent(text);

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
