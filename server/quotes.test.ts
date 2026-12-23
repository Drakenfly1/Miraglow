import { test } from "node:test";
import assert from "node:assert/strict";
import { validate } from "./quotes.ts";
const email = "test@example.org",
  item = { id: "cerave-hydrating", qty: 2, price: 0 };
test("Le serveur recalcule le total avec ses propres prix", () =>
  assert.equal(validate({ email, items: [item] })?.total, 36));
test("Les demandes invalides sont rejetées", () => {
  for (const items of [
    [],
    [null],
    [item, item],
    [{ ...item, id: "inconnu" }],
    ...[0, 100, 1.5, "1"].map((qty) => [{ ...item, qty }]),
  ])
    assert.equal(validate({ email, items }), null);
  assert.equal(validate({ email: "a", items: [item] }), null);
});
