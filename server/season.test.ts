import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults, resolveBundle } from "../src/models/season.ts";

test("Les coffrets publiés contiennent des références distinctes et disponibles dans le catalogue", () => {
  for (const bundle of defaults.bundles)
    assert.equal(resolveBundle(bundle).length, bundle.ids.length);
  const bundle = defaults.bundles[0];
  for (const invalid of [
    { ...bundle, enabled: false },
    { ...bundle, ids: [...bundle.ids, "introuvable"] },
    { ...bundle, ids: [bundle.ids[0], bundle.ids[0]] },
  ]) {
    assert.deepEqual(resolveBundle(invalid), []);
  }
});
