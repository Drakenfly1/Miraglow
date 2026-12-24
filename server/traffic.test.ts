import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { initTraffic, record, report } from "./traffic.ts";
test("Une présence visible ne double pas les pages vues et expire après une minute", () => {
  const db = new DatabaseSync(":memory:");
  initTraffic(db);
  const now = Date.UTC(2026, 5, 20, 12);
  record(db, "a", true, now);
  record(db, "a", false, now + 25000);
  record(db, "b", true, now + 26000);
  record(db, "a", true, now + 27000);
  const r = report(db, "1h", now + 30000);
  assert.deepEqual([r.views, r.visits, r.active], [3, 2, 2]);
  assert.equal(report(db, "1h", now + 90000).active, 0);
  record(db, "a", true, now + 1900000);
  assert.equal(report(db, "6h", now + 1900000).visits, 3);
  db.close();
});
test("Les périodes du calendrier utilisent minuit à Douala", () => {
  const db = new DatabaseSync(":memory:");
  initTraffic(db);
  const now = Date.UTC(2026, 0, 1, 0);
  for (const [i, h] of [800, 180, 25, 2, 0].entries())
    record(db, String(i), true, now - h * 3600000);
  for (const [period, total] of [
    ["1h", 1],
    ["6h", 2],
    ["24h", 2],
    ["today", 1],
    ["7d", 3],
    ["30d", 4],
    ["month", 1],
    ["year", 1],
  ] as const)
    assert.equal(report(db, period, now).views, total, period);
  db.close();
});

import { browserReport, periods, type Period } from "../src/models/traffic.ts";
test("Les graphiques du navigateur et du serveur utilisent les mêmes périodes", () => {
  const db = new DatabaseSync(":memory:");
  initTraffic(db);
  const now = Date.UTC(2026, 10, 1, 0, 5);
  const times = [now - 86400000, now - 3600000, now - 45000, now];
  for (const t of times) record(db, "a", true, t);
  for (const period of Object.keys(periods) as Period[]) {
    assert.deepEqual(
      browserReport(times, now, period, now),
      report(db, period, now),
    );
    assert.equal(browserReport([], 0, period, now).views, 0);
  }
  db.close();
});
