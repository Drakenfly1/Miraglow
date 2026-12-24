import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import {
  parseOrder,
  initOrders,
  listOrders,
  insertOrder,
  historicalOrder,
} from "./orders.ts";

const item = { id: "dior-sauvage", qty: 2, size: "100 ml", price: 1 };
const input = {
  id: "MG-" + "A".repeat(24),
  customer: "Essai",
  currency: "XAF",
  items: [item],
  status: "Livrée",
  total: 1,
};
test("La commande conserve la variante, le tarif serveur et le statut initial", () => {
  const o = parseOrder(input)!;
  assert.equal(o.total, 184000);
  assert.equal(o.status, "À confirmer");
  assert.match(o.message, /100 ml/);
  assert.equal(o.unverified, true);
  for (const items of [
    [],
    [item, item],
    [{ ...item, qty: 0 }],
    [{ ...item, size: "20 ml" }],
  ])
    assert.equal(parseOrder({ ...input, items }), null);
});
test("Une nouvelle tentative ne réinitialise pas une commande déjà traitée", () => {
  const db = new DatabaseSync(":memory:");
  initOrders(db);
  const o = parseOrder(input)!;
  assert.equal(insertOrder(db, o), 1);
  db.prepare("UPDATE orders SET status=?").run("Confirmée");
  assert.equal(insertOrder(db, o), 0);
  const rows = listOrders(db);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].status, "Confirmée");
  db.close();
});
test("Les anciennes demandes conservent leur date et les produits locaux sont signalés", () => {
  const old = {
    ...input,
    id: "MG-1234AAAA",
    date: 123456789,
    message: "Ancienne commande",
    total: 25,
  };
  assert.equal(historicalOrder(old)?.date, old.date);
  assert.equal(historicalOrder(old)?.total, 25 * 603);
  assert.equal(historicalOrder({ ...old, status: "inconnu" }), null);
  assert.equal(
    parseOrder({
      ...input,
      items: [
        { ...item, id: "local", name: "Savon", custom: true, price: 1500 },
      ],
    })?.unverified,
    true,
  );
});
