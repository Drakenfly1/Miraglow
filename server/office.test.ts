import { test } from "node:test";
import assert from "node:assert/strict";
import {
  sessionStarts,
  whatsapp,
  whatsappDestination,
} from "../src/models/office.ts";

test("Les pages successives comptent pour une seule visite avant 30 minutes d’inactivité", () => {
  const minute = 60_000;
  assert.deepEqual(sessionStarts([]), []);
  assert.deepEqual(sessionStarts([0, 25 * minute, 40 * minute, 70 * minute]), [
    0,
    70 * minute,
  ]);
});

test("Le lien de commande WhatsApp conserve les accents, montants et sauts de ligne", () => {
  const message = "Sérum & crème + SPF\n12 000 XAF";
  const route = new URL(whatsapp(message), "https://example.org");
  assert.equal(route.pathname + route.search, "/whatsapp");
  const link = new URL(
    whatsappDestination(
      "237657979006",
      decodeURIComponent(route.hash.slice(1)),
    ),
  );
  assert.equal(link.origin + link.pathname, "https://wa.me/237657979006");
  assert.equal(link.searchParams.get("text"), message);
});
