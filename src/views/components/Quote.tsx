import { useState, useEffect } from "react";
import { useShop } from "../../controllers/shop";
export function Quote() {
  const { lines, currency } = useShop();
  const [enabled, enable] = useState(false),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState(""),
    [reference, setRef] = useState("");
  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((v) => enable(v.quotes === true))
      .catch(() => enable(false));
  }, []);
  if (!enabled) return null;
  if (reference)
    return (
      <p role="status">
        Demande enregistrée sous la référence <b>{reference}</b>. Conservez ce
        numéro. Aucune commande ni aucun paiement n’a été effectué.
      </p>
    );
  return (
    <details className="quote">
      <summary>Demander un devis</summary>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const email = new FormData(e.currentTarget).get("email");
          setBusy(true);
          try {
            const response = await fetch("/api/quotes", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email,
                currency,
                items: lines.map(({ product, qty }) => ({
                  id: product.id,
                  qty,
                })),
              }),
            });
            if (!response.ok) throw Error();
            setRef((await response.json()).reference);
          } catch {
            setMessage(
              "Enregistrement impossible. Réessayez plus tard ou téléchargez votre sélection.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Adresse de réponse
          <input
            type="email"
            name="email"
            required
            maxLength={254}
            placeholder="nom@exemple.com"
          />
        </label>
        <p>
          Votre e-mail et cette sélection seront enregistrés sur le serveur
          Miraglow pour traiter votre demande. Nettoyage après 30 jours lors du
          prochain accès au registre.
        </p>
        <button className="pill" disabled={busy}>
          {busy ? "Enregistrement…" : "Envoyer la demande"}
        </button>
        <p role="alert">{message}</p>
      </form>
    </details>
  );
}
