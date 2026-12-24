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

const minute = 60000,
  hour = 3600000,
  day = 86400000;
// Calendrier de Douala (UTC+1), y compris pour les serveurs hébergés en UTC.
export function buckets(period: Period, now = Date.now()) {
  const local = new Date(now + hour);
  const year = local.getUTCFullYear(),
    month = local.getUTCMonth();
  const midnight = Math.floor((now + hour) / day) * day - hour;
  const end = (Math.floor(now / minute) + 1) * minute;
  const starts: number[] = [];
  function fill(from: number, step: number) {
    for (let t = from; t < end; t += step) starts.push(t);
  }
  switch (period) {
    case "year":
      for (let i = 0; i <= month; i++) starts.push(Date.UTC(year, i, 1) - hour);
      break;
    case "month":
      fill(Date.UTC(year, month, 1) - hour, day);
      break;
    case "today":
      fill(midnight, hour);
      break;
    case "30d":
      fill(midnight - 29 * day, day);
      break;
    case "7d":
      fill(midnight - 6 * day, day);
      break;
    case "24h":
      fill(end - day, hour);
      break;
    case "6h":
      fill(end - 6 * hour, 30 * minute);
      break;
    case "1h":
      fill(end - hour, 5 * minute);
      break;
  }
  const formatter = new Intl.DateTimeFormat("fr-FR", {
    timeZone: "Africa/Douala",
    ...(period === "year"
      ? { month: "short" }
      : period.endsWith("d") || period === "month"
        ? { day: "numeric", month: "short" }
        : { hour: "2-digit", minute: "2-digit" }),
  });
  const bars = starts.map((t) => ({
    label: formatter.format(t),
    views: 0,
    visits: 0,
  }));
  return { starts, bars, end };
}
export function browserReport(
  events: number[],
  last: number,
  period: Period,
  now = Date.now(),
): Traffic {
  const { starts, bars, end } = buckets(period, now);
  let views = 0,
    visits = 0,
    i = 0;
  for (let n = 0; n < events.length; n++) {
    const t = events[n];
    if (t < starts[0] || t >= end) continue;
    while (i + 1 < starts.length && starts[i + 1] <= t) i++;
    views++;
    bars[i].views++;
    if (!n || t - events[n - 1] >= 1800000) {
      visits++;
      bars[i].visits++;
    }
  }
  return { views, visits, bars, active: Number(now - last < 60000) };
}
