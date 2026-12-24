import { isCurrency } from "../src/models/currency.ts";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { find, products } from "../src/models/catalog.ts";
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
  db.exec("DELETE FROM quotes WHERE created < datetime('now','-30 days')");
  return db;
}
export function validate(input: unknown) {
  if (
    !input ||
    typeof input !== "object" ||
    !("email" in input) ||
    !("items" in input)
  )
    return null;
  const currency = "currency" in input ? input.currency : "XAF";
  if (!isCurrency(currency)) return null;
  const { email, items } = input;
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !/^\S+@[^@\s]+\.[^@\s]+$/.test(email) ||
    /[\x00-\x1f\x7f]/.test(email)
  )
    return null;
  if (
    !Array.isArray(items) ||
    items.length < 1 ||
    items.length > products.length
  )
    return null;
  const seen = new Set<string>();
  let total = 0;
  const lines = [];
  for (const item of items) {
    const p = find(item?.id);
    if (
      !p ||
      !Number.isInteger(item.qty) ||
      item.qty < 1 ||
      item.qty > 99 ||
      seen.has(p.id)
    )
      return null;
    seen.add(p.id);
    total += p.price * item.qty;
    lines.push({
      id: p.id,
      name: p.brand + " " + p.name,
      qty: item.qty,
      price: p.price,
    });
  }
  return { email, lines, total, currency };
}
