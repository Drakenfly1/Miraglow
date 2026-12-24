import { test } from "node:test";
import assert from "node:assert/strict";
import { validate } from "./quotes.ts";
const email = "test@example.org",
  item = { id: "cerave-hydrating", qty: 2, price: 0 };
test("Le serveur recalcule le total avec ses propres prix", () =>
  assert.equal(validate({ email, items: [item] })?.total, 21708));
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

test("La devise d’affichage ne modifie pas le prix de référence", () => {
  const quote = validate({ email, items: [item], currency: "XAF" });
  assert.equal(quote?.currency, "XAF");
  assert.equal(quote?.total, 21708);
  assert.equal(validate({ email, items: [item], currency: "GBP" }), null);
});

test("Les devis WhatsApp acceptent le format international sans e-mail", () => {
  const request = {
    phone: "+237 600 000 000",
    note: " Douala ",
    items: [item],
  };
  assert.equal(validate(request)?.phone, "237600000000");
  assert.equal(validate(request)?.note, "Douala");
  assert.equal(validate({ ...request, note: "a".repeat(501) }), null);
  for (const phone of [
    "",
    "abc",
    "123",
    "001234567890123456",
    "12345678?text=test",
  ])
    assert.equal(validate({ ...request, phone }), null);
});

test("Les demandes sur mesure sont distinctes des paniers vides", () => {
  const request = {
    kind: "custom",
    phone: "+237 600 000 000",
    note: "Brume de douche",
    items: [],
  };
  assert.equal(validate(request)?.note, request.note);
  for (const invalid of [
    { phone: "" },
    { note: " " },
    { kind: "cart" },
    { items: [item] },
  ])
    assert.equal(validate({ ...request, ...invalid }), null);
});

test("Les formats du même parfum gardent leurs tarifs et leurs lignes", () => {
  const small = { id: "dior-sauvage", size: "60 ml", qty: 1 };
  const large = { ...small, size: "100 ml", price: 1 };
  const result = validate({ email, items: [small, large] });
  assert.equal(result?.total, 159000);
  assert.equal(result?.lines.length, 2);
  assert.equal(validate({ email, items: [{ ...small, size: "3 ml" }] }), null);
  assert.equal(validate({ email, items: [{ ...large, color: "Rose" }] }), null);
});

test("Les teintes différentes peuvent coexister sans autoriser les doublons", () => {
  const a = { id: "kiko-hydra", qty: 1, color: "03 Pearly Apricot" };
  const b = { ...a, color: "17 Pearly Mauve" };
  assert.equal(validate({ email, items: [a, b] })?.lines.length, 2);
  assert.equal(validate({ email, items: [a, a] }), null);
  assert.equal(validate({ email, items: [{ ...a, color: "inconnu" }] }), null);
});
