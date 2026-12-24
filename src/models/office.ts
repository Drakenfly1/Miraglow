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
  pending?: boolean;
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
export const phone = () => read("phone", defaultPhone);
export const whatsapp = (text: string) =>
  "https://wa.me/" + phone() + "?text=" + encodeURIComponent(text);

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
let fallback: { token: string; at: number } | null = null;
export function track() {
  let pending = true;
  function send() {
    if (document.hidden) return;
    const now = Date.now();
    const previous = read<{ token: string; at: number } | null>(
      "presence",
      fallback,
    );
    const token =
      previous && now - previous.at < 1800000 ? previous.token : localId();
    try {
      save("presence", { token, at: now });
      if (pending)
        save("views", [
          ...read<number[]>("views", [])
            .filter((t) => now - t < 367 * 86400000)
            .slice(-19999),
          now,
        ]);
    } catch {
      fallback = { token, at: now };
    }
    void fetch("/api/traffic", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, view: pending }),
    }).catch(() => {});
    pending = false;
  }
  send();
  const timer = setInterval(send, 25000);
  document.addEventListener("visibilitychange", send);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", send);
  };
}
