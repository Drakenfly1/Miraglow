export const periods = {
  "1h": "Dernière heure",
  "6h": "6 dernières heures",
  "24h": "24 dernières heures",
  today: "Aujourd’hui",
  "7d": "7 derniers jours",
  "30d": "30 derniers jours",
  month: "Ce mois",
  year: "Cette année",
};
export type Period = keyof typeof periods;
export type Traffic = {
  active: number;
  views: number;
  visits: number;
  bars: { label: string; views: number; visits: number }[];
};
