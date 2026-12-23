import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

test("Le portrait du comparateur et du journal est un WebP fixe", () => {
  const image = readFileSync(new URL("../public/portrait-glow.webp", import.meta.url));
  assert.equal(image.toString("ascii", 8, 12), "WEBP");
  // Le bit ANIMATION de l’en-tête étendu VP8X doit rester à zéro.
  const header = image.toString("ascii", 12, 16);
  assert.ok(["VP8 ", "VP8L", "VP8X"].includes(header));
  if (header === "VP8X") assert.equal(image[20] & 0x02, 0);
});
