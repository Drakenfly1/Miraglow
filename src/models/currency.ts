// Taux indicatifs par dollar du catalogue, arrondis à l’unité d'affichage.
export const rates = { DOL: 1, EUR: 0.92, XAF: 603 } as const;
export type Currency = keyof typeof rates;
export const currencies = Object.keys(rates) as Currency[];
export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && Object.hasOwn(rates, value);
}

const decimals = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const francs = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
// Le code EUR accompagne le symbole personnalisé pour distinguer la devise.
const suffix = { DOL: "$", EUR: "£ EUR", XAF: "XAF" };
export function formatPrice(dollars: number, currency: Currency) {
  const formatter = currency === "XAF" ? francs : decimals;
  return formatter.format(dollars * rates[currency]) + " " + suffix[currency];
}
