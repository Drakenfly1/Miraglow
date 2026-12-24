import { test } from "node:test";
import assert from "node:assert/strict";
import { keepSubject } from "../src/controllers/studio.ts";

test("Le masque conserve le produit et ses contours doux, sans relier les bords opposés", () => {
  const alpha = [0, 0, 0, 255, 250, 255, 0, 0, 0, 210, 0, 0];
  const pixels = new Uint8ClampedArray(alpha.flatMap((a) => [10, 20, 30, a]));
  keepSubject(pixels, 4);
  assert.deepEqual(
    [...pixels.filter((_, i) => i % 4 === 3)],
    [0, 0, 0, 0, 250, 255, 0, 0, 0, 210, 0, 0],
  );
});
