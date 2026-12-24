import { apiFetch } from "../../api.ts";
import { useState } from "react";
import { useShop } from "../../controllers/shop";
import { international } from "../../models/quotes";
import { whatsapp } from "../../models/office";
export function Quote({ summary }: { summary: string }) {
  const { lines, currency } = useShop();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [result, setResult] = useState<{ reference: string; text: string }>();
  if (result)
    return (
      <div className="quote" role="status">
        <p>
          {result.reference ? (
            <>
              Demande enregistrée sous la référence <b>{result.reference}</b>.
              Transmettez-la aussi à Miraglow dans WhatsApp.
            </>
          ) : (
            "Enregistrement serveur indisponible. Envoyez directement votre demande dans WhatsApp."
          )}
        </p>
        <a
          className="pill dark"
          target="_blank"
          rel="noreferrer"
          href={whatsapp(result.text)}
        >
          Envoyer sur WhatsApp
        </a>
        <button onClick={() => setResult(undefined)}>Retour</button>
      </div>
    );
  return (
    <details className="quote">
      <summary>Demander un devis</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const data = new FormData(e.currentTarget),
            phone = international(String(data.get("phone"))),
            note = String(data.get("note")).trim();
          if (!phone) {
            setError(
              "Indiquez un numéro avec indicatif international, de 8 à 15 chiffres.",
            );
            return;
          }
          setBusy(true);
          setError("");
          let reference = "";
          try {
            const response = await apiFetch("/api/quotes", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                phone,
                note,
                currency,
                items: lines.map(({ product, qty }) => ({
                  id: product.id,
                  size: product.size,
                  color: product.color,
                  qty,
                })),
              }),
            });
            if (response.ok) reference = (await response.json()).reference;
          } catch {
            /* WhatsApp reste disponible sans serveur */
          } finally {
            setBusy(false);
          }
          setResult({
            reference,
            text: [
              "Bonjour Miraglow, je souhaite un devis.",
              reference,
              summary,
              note,
              "Mon WhatsApp +" + phone,
            ]
              .filter(Boolean)
              .join("\n"),
          });
        }}
      >
        <label>
          Votre WhatsApp avec indicatif
          <input
            required
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="+237 6 00 00 00 00"
            maxLength={28}
          />
        </label>
        <label>
          Précisions (facultatif)
          <textarea
            name="note"
            maxLength={500}
            placeholder="Ville de livraison, délai souhaité…"
          />
        </label>
        <p>
          Miraglow conserve votre numéro, votre message et votre sélection sur
          son serveur pendant 30 jours pour vous répondre sur WhatsApp.
          Nettoyage au prochain accès au registre.
        </p>
        <button className="pill" disabled={busy}>
          {busy ? "Enregistrement…" : "Enregistrer et préparer WhatsApp"}
        </button>
        <p role="alert">{error}</p>
      </form>
    </details>
  );
}
