import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initialLetter,
  parseLetter,
  renderLetter,
} from "../src/models/newsletter.ts";
test("La lettre refuse les liens externes, textes vides et injections dans l’objet", () => {
  for (const edit of [
    { path: "https://example.org" },
    { theme: "constructor" },
    { subject: "A\nB" },
    { title: " " },
    { message: "x".repeat(1501) },
  ])
    assert.equal(parseLetter({ ...initialLetter, ...edit }), null);
});
test("La lettre échappe le contenu et inclut la boutique et le désabonnement", () => {
  const letter = parseLetter({
    ...initialLetter,
    message: "<script>A & B</script>",
  })!;
  const { html, text } = renderLetter(letter, "https://example.org", "unique");
  assert.ok(html.includes("&lt;script&gt;A &amp; B"));
  for (const v of [html, text]) {
    assert.ok(v.includes("https://example.org/desabonnement#unique"));
    assert.ok(v.includes("https://example.org/boutique?nouveautes=1"));
  }
});
