import type { DatabaseSync } from "node:sqlite";
import type { Period, Traffic } from "../src/models/traffic.ts";

const minute = 60000,
  hour = 60 * minute,
  day = 24 * hour;
export function initTraffic(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS presence(token TEXT PRIMARY KEY, last INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS last_presence ON presence(last);
 CREATE TABLE IF NOT EXISTS traffic(at INTEGER PRIMARY KEY, views INTEGER NOT NULL, visits INTEGER NOT NULL);`);
}
export function record(
  db: DatabaseSync,
  token: string,
  view: boolean,
  now = Date.now(),
) {
  db.prepare("DELETE FROM presence WHERE last<=?").run(now - 30 * minute);
  const fresh = !db.prepare("SELECT 1 FROM presence WHERE token=?").get(token);
  db.prepare("INSERT OR REPLACE INTO presence VALUES (?,?)").run(token, now);
  if (!view && !fresh) return;
  db.prepare("DELETE FROM traffic WHERE at<?").run(now - 367 * day);
  db.prepare(
    `INSERT INTO traffic VALUES (?,?,?) ON CONFLICT(at) DO UPDATE SET views=views+excluded.views,visits=visits+excluded.visits`,
  ).run(Math.floor(now / minute) * minute, Number(view), Number(fresh));
}

// Calendrier de Douala (UTC+1), y compris pour les serveurs hébergés en UTC.
export function report(
  db: DatabaseSync,
  period: Period,
  now = Date.now(),
): Traffic {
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
  const active = Number(
    db
      .prepare("SELECT count(*) AS n FROM presence WHERE last>?")
      .get(now - 60 * 1000)?.n,
  );
  const sum = db.prepare(
    "SELECT SUM(views) AS views,SUM(visits) AS visits FROM traffic WHERE at>=? AND at<?",
  );
  let views = 0,
    visits = 0;
  for (const [i, start] of starts.entries()) {
    const row = sum.get(start, starts[i + 1] ?? end)!;
    bars[i].views = Number(row.views);
    bars[i].visits = Number(row.visits);
    views += bars[i].views;
    visits += bars[i].visits;
  }
  return { active, views, visits, bars };
}
