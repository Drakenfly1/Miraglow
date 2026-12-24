import type { DatabaseSync } from "node:sqlite";
import { find } from "../src/models/catalog.ts";
import { variant } from "../src/models/variants.ts";
import { formatPrice, isCurrency } from "../src/models/currency.ts";
import { states, type Order } from "../src/models/office.ts";

export function initOrders(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, created INTEGER NOT NULL, status TEXT NOT NULL, payload TEXT NOT NULL
 ); CREATE INDEX IF NOT EXISTS orders_created ON orders(created DESC)`);
}

function text(s: unknown, max: number): s is string {
  return (
    typeof s === "string" &&
    !!s.trim() &&
    s.length <= max &&
    !/[\x00-\x1f\x7f]/.test(s)
  );
}
export function parseOrder(input: unknown, now = Date.now()): Order | null {
  if (!input || typeof input !== "object") return null;
  const { id, customer, currency, items } = input as Record<string, unknown>;
  if (
    !text(id, 27) ||
    !/^MG-[A-F0-9]{24}$/.test(id) ||
    !text(customer, 50) ||
    !isCurrency(currency) ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 200
  )
    return null;
  const summary = ["Bonjour Miraglow, je souhaite commander.", customer, id];
  const lines: Order["items"] = [];
  const seen = new Set<string>();
  let total = 0,
    unverified = false;
  for (const item of items) {
    if (
      !item ||
      !text(item.id, 100) ||
      !Number.isInteger(item.qty) ||
      item.qty < 1 ||
      item.qty > 99 ||
      !text(item.size, 100) ||
      (item.color !== undefined && !text(item.color, 100))
    )
      return null;
    const key = JSON.stringify([item.id, item.size, item.color]);
    if (seen.has(key)) return null;
    seen.add(key);
    const base = find(item.id);
    const product = base && variant(base, item.size, item.color);
    if (!product && item.custom !== true) return null;
    const name = product ? product.brand + " " + product.name : item.name;
    const price = product ? product.price : item.price;
    if (
      !text(name, 240) ||
      !Number.isSafeInteger(price) ||
      price < 1 ||
      price > 1000000000
    )
      return null;
    if (!product || price !== item.price) unverified = true;
    const { qty, size, color } = item;
    const details = [size, color].filter(Boolean).join(" · ");
    lines.push({ id: item.id, qty, size, color, price, name });
    total += price * qty;
    summary.push(
      qty +
        " × " +
        name +
        " (" +
        details +
        ") — " +
        formatPrice(price * qty, currency),
    );
  }
  summary.push("Total hors livraison : " + formatPrice(total, currency));
  return {
    id,
    customer,
    currency,
    items: lines,
    total,
    status: states[0],
    base: "XAF",
    date: now,
    message: summary.join("\n"),
    unverified,
  };
}

export function insertOrder(db: DatabaseSync, order: Order) {
  return db
    .prepare(
      "INSERT INTO orders(id,created,status,payload) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING",
    )
    .run(order.id, order.date, order.status, JSON.stringify(order)).changes;
}
export function listOrders(db: DatabaseSync): Order[] {
  return db
    .prepare(
      "SELECT status,payload FROM orders ORDER BY created DESC,rowid DESC",
    )
    .all()
    .map((row) => ({ ...JSON.parse(String(row.payload)), status: row.status }));
}

// Only the authenticated administrator can import historical browser records.
export function historicalOrder(input: unknown): Order | null {
  if (!input || typeof input !== "object") return null;
  const o = input as Order;
  if (
    !text(o.id, 27) ||
    !/^MG-[A-F0-9]{8}$/.test(o.id) ||
    !text(o.customer, 50) ||
    !states.includes(o.status) ||
    !isCurrency(o.currency) ||
    !Number.isSafeInteger(o.date) ||
    o.date <= 0 ||
    o.date > Date.now() + 86400000 ||
    typeof o.message !== "string" ||
    o.message.length > 30000 ||
    !Number.isFinite(o.total) ||
    o.total <= 0 ||
    !Array.isArray(o.items) ||
    !o.items.length
  )
    return null;
  const items: Order["items"] = [];
  for (const item of o.items) {
    if (
      !item ||
      !text(item.id, 100) ||
      !Number.isInteger(item.qty) ||
      item.qty < 1 ||
      item.qty > 99
    )
      return null;
    items.push({
      id: item.id,
      qty: item.qty,
      size: typeof item.size === "string" ? item.size : undefined,
      color: typeof item.color === "string" ? item.color : undefined,
    });
  }
  return {
    id: o.id,
    customer: o.customer,
    date: o.date,
    status: o.status,
    currency: o.currency,
    total: o.base === "XAF" ? o.total : Math.round(o.total * 603),
    base: "XAF",
    items,
    message: o.message,
    unverified: true,
  };
}
