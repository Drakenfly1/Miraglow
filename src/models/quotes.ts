import type { Currency } from "./currency.ts";
export const stages = [
  "À traiter",
  "En préparation",
  "Répondu",
  "Clôturé",
] as const;
export type RequestRow = {
  reference: string;
  created: string;
  phone: string;
  email: string;
  note: string;
  reply: string;
  status: (typeof stages)[number];
  total: number;
  base: Currency;
  currency: Currency;
  items: { name: string; qty: number; price: number }[];
};
export function international(value: string) {
  const digits = value.replace(/[\s().-]/g, "").replace(/^\+|^00/, "");
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : "";
}
