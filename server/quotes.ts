import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
export { validate } from "./quotes-validation.ts";
export function database() {
  mkdirSync(".data", { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(".data/miraglow.sqlite");
  db.exec(`CREATE TABLE IF NOT EXISTS quotes(
 reference TEXT PRIMARY KEY, email TEXT NOT NULL, items TEXT NOT NULL,
 total INTEGER NOT NULL, created TEXT DEFAULT CURRENT_TIMESTAMP
 )`);
  const columns = db.prepare("PRAGMA table_info(quotes)").all();
  if (!columns.some((column) => column.name === "currency"))
    db.exec(
      "ALTER TABLE quotes ADD COLUMN currency TEXT NOT NULL DEFAULT 'DOL'",
    );
  if (!columns.some((column) => column.name === "base"))
    db.exec("ALTER TABLE quotes ADD COLUMN base TEXT NOT NULL DEFAULT 'DOL'");
  for (const name of ["phone", "note", "reply", "status"]) {
    if (!columns.some((c) => c.name === name))
      db.exec(
        `ALTER TABLE quotes ADD COLUMN ${name} TEXT NOT NULL DEFAULT '${name === "status" ? "À traiter" : ""}'`,
      );
  }
  db.exec("DELETE FROM quotes WHERE created < datetime('now','-30 days')");
  return db;
}
