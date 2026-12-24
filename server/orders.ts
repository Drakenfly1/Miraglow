import type { DatabaseSync } from "node:sqlite";
import type { Order } from "../src/models/office.ts";
export { parseOrder, historicalOrder } from "./orders-validation.ts";
export function initOrders(db: DatabaseSync) {
  db.exec(`CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY, created INTEGER NOT NULL, status TEXT NOT NULL, payload TEXT NOT NULL
 ); CREATE INDEX IF NOT EXISTS orders_created ON orders(created DESC)`);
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
