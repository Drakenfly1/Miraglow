import { test } from "node:test";
import assert from "node:assert/strict";
import { validLogo } from "./brand-validation.ts";

test("Une marque du catalogue accepte un logo intégré ou une restauration", () => {
  assert.ok(validLogo("CeraVe", "data:image/webp;base64,UklGRg=="));
  assert.ok(validLogo("Dior", null));
  assert.equal(validLogo("inconnue", null), false);
  for (const image of [
    "https://example.org/logo.png",
    "data:image/svg+xml;base64,AAAA",
    "data:image/png;base64," + "A".repeat(64000),
  ])
    assert.equal(validLogo("Dior", image), false);
});
