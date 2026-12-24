import { test } from "node:test";
import assert from "node:assert/strict";
import { formatPrice, regionalCurrency } from "../src/models/currency.ts";
test("La zone XAF prime sur le fuseau et la devise de repli est le franc CFA", () => {
  for (const code of ["CM", "CG", "CF", "GQ", "GA", "TD"])
    assert.equal(regionalCurrency(code, "Europe/Paris"), "XAF");
  assert.equal(regionalCurrency(undefined, "UTC"), "XAF");
  assert.equal(regionalCurrency(undefined, "Africa/Douala"), "XAF");
  assert.equal(regionalCurrency("CD"), "EUR");
  assert.equal(regionalCurrency("SN"), "EUR");
  assert.equal(regionalCurrency(undefined, "Africa/Nairobi"), "EUR");
  assert.equal(regionalCurrency("FR"), "DOL");
  assert.equal(regionalCurrency(undefined, "America/New_York"), "DOL");
});
test("Les prix sont convertis depuis le XAF", () => {
  assert.equal(formatPrice(603, "DOL"), "1,00 $");
  assert.equal(formatPrice(656, "EUR"), "1,00 €");
  assert.equal(formatPrice(603, "XAF"), "603 XAF");
});
