// Prix de référence en francs CFA. Le dollar reste un taux indicatif.
export const rates = { XAF: 1, EUR: 655.957, DOL: 603 } as const;
export type Currency = keyof typeof rates;
export const currencies = Object.keys(rates) as Currency[];
export function isCurrency(value: unknown): value is Currency {
  return typeof value === "string" && Object.hasOwn(rates, value);
}

const central = new Set("CM CF CG TD GQ GA".split(" "));
const africa = new Set(
  "DZ AO BJ BW BF BI CV KM CD CI DJ EG ER SZ ET GW GM GH GN KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW YT RE EH SH".split(
    " ",
  ),
);
export function regionalCurrency(country?: string, zone = ""): Currency {
  const code = country?.toUpperCase();
  if (code && /^[A-Z]{2}$/.test(code) && !["XX", "ZZ"].includes(code)) {
    if (central.has(code)) return "XAF";
    return africa.has(code) ? "EUR" : "DOL";
  }
  if (
    /^Africa\/(Douala|Bangui|Brazzaville|Ndjamena|Malabo|Libreville)$/.test(
      zone,
    )
  )
    return "XAF";
  if (
    /^(Africa\/|Indian\/(Antananarivo|Comoro|Mahe|Mauritius|Mayotte|Reunion)$|Atlantic\/(Cape_Verde|St_Helena)$)/.test(
      zone,
    )
  )
    return "EUR";
  return /^(Europe|America|Australia|Pacific|Asia|Atlantic|Indian|Antarctica)\//.test(
    zone,
  )
    ? "DOL"
    : "XAF";
}

const decimals = new Intl.NumberFormat("fr-FR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const francs = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const suffix = { DOL: "$", EUR: "€", XAF: "XAF" };
export function formatPrice(xaf: number, currency: Currency) {
  const formatter = currency === "XAF" ? francs : decimals;
  return formatter.format(xaf / rates[currency]) + " " + suffix[currency];
}
