import { buckets } from "../src/models/traffic.ts";
import type { DatabaseSync } from "node:sqlite";
import type { Period, Traffic } from "../src/models/traffic.ts";

const minute = 60000,
  day = 86400000;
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

export function report(
  db: DatabaseSync,
  period: Period,
  now = Date.now(),
): Traffic {
  const { starts, bars, end } = buckets(period, now);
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
