import { test } from "node:test";
import assert from "node:assert/strict";
import { products, themes, find, family } from "../src/models/catalog.ts";
import { validate } from "./quotes.ts";
test("Les références sont uniques et disposent toutes d’un visuel et d’une catégorie", () => {
  assert.equal(new Set(products.map((p) => p.id)).size, products.length);
  for (const p of products) {
    assert.equal(find(p.id), p);
    assert.ok(themes[p.category]);
    assert.ok(p.tile >= 0 && p.tile < 40);
    assert.ok(p.actives && p.description);
  }
});
test("Tous les produits sont disponibles pour un devis, y compris les propositions artisanales", () => {
  for (const p of products)
    assert.equal(
      validate({ email: "test@example.org", items: [{ id: p.id, qty: 2 }] })
        ?.total,
      p.price * 2,
    );
  assert.equal(products.filter((p) => family(p) === "Artisanat").length, 9);
  assert.ok(
    products.some(
      (p) => family(p) === "Parapharmacie" && p.category === "Gels",
    ),
  );
});
