import { apiFetch } from "../../api.ts";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Check, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { motion } from "motion/react";
import { audiences } from "../../models/extension";
import { international } from "../../models/quotes";
import { whatsapp } from "../../models/office";
import { useShop } from "../../controllers/shop";
import "../../styles/universes.css";

export function Universes() {
  return (
    <section className="wrap worlds">
      <h2>À chacun son rituel</h2>
      <div>
        {audiences.map((a, i) => (
          <Link key={a} to={"/boutique?univers=" + a}>
            <span style={{ backgroundPosition: i * 50 + "% center" }} />
            <strong>
              {a}
              <ArrowUpRight />
            </strong>
          </Link>
        ))}
      </div>
    </section>
  );
}
export function Bespoke() {
  const [params] = useSearchParams();
  const [who, setWho] = useState(params.get("univers") || "Tous"),
    [need, setNeed] = useState((params.get("q") || "").slice(0, 280)),
    [budget, setBudget] = useState(""),
    [number, setNumber] = useState(""),
    [error, fail] = useState(""),
    [busy, loading] = useState(false),
    [result, finish] = useState<{ ref: string; text: string }>();
  const { currency } = useShop();
  const i = audiences.findIndex((a) => a === who);
  return (
    <section className="wrap bespoke">
      <div
        className="wishPhoto"
        style={
          i < 0
            ? {}
            : {
                backgroundImage: "url(/univers.webp)",
                backgroundPosition: i * 50 + "% center",
                backgroundSize: "300% 100%",
              }
        }
      >
        <span>
          <Sparkles /> Miraglow sur mesure
        </span>
      </div>
      {result ? (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
        >
          <Check />
          <h2>
            {result.ref ? "Demande enregistrée" : "Continuez sur WhatsApp"}
          </h2>
          <p>
            {result.ref
              ? "Référence " +
                result.ref +
                " · Notre équipe pourra vous répondre sur WhatsApp."
              : "Le registre est indisponible. Envoyez votre demande directement à Miraglow."}
          </p>
          <p>{result.text}</p>
          <a
            className="pill dark"
            target="_blank"
            rel="noreferrer"
            href={whatsapp(result.text)}
          >
            <MessageCircle /> Envoyer sur WhatsApp
          </a>
          <Link to="/boutique">Retour à la boutique →</Link>
        </motion.div>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const phone = international(number);
            if (need.trim().length < 3)
              return fail("Précisez le produit ou le besoin recherché.");
            if (!phone)
              return fail(
                "Ajoutez votre indicatif et vérifiez le numéro WhatsApp.",
              );
            const note = [
              "Pour • " + who,
              need.trim(),
              budget.trim() && "Budget • " + budget.trim() + " " + currency,
            ]
              .filter(Boolean)
              .join("\n");
            loading(true);
            fail("");
            let ref = "";
            try {
              const res = await apiFetch("/api/quotes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  kind: "custom",
                  items: [],
                  phone,
                  note,
                  currency,
                }),
              });
              if (res.ok) ref = (await res.json()).reference;
            } catch {
              /* partage direct */
            }
            finish({
              ref,
              text: [
                "Bonjour Miraglow, je cherche un produit hors catalogue.",
                ref,
                note,
                "WhatsApp +" + phone,
              ]
                .filter(Boolean)
                .join("\n"),
            });
            loading(false);
          }}
        >
          <h2>On le cherche pour vous</h2>
          <p>
            Une marque introuvable ou une envie sans référence précise ?
            Décrivez-la, même sans connaître le nom du produit.
          </p>
          <div className="worldTabs">
            {["Tous", ...audiences].map((a) => (
              <button
                key={a}
                type="button"
                aria-pressed={who === a}
                onClick={() => setWho(a)}
              >
                {a}
              </button>
            ))}
          </div>
          <label>
            Je recherche
            <textarea
              required
              maxLength={280}
              value={need}
              onChange={(e) => setNeed(e.target.value)}
              placeholder="Un parfum boisé discret, un gel douche sans parfum…"
            />
          </label>
          <div className="wishFields">
            <label>
              Budget en {currency} (facultatif)
              <input
                type="number"
                min="0"
                step="0.01"
                max="999999999"
                placeholder="Montant maximum"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </label>
            <label>
              WhatsApp avec indicatif
              <input
                type="tel"
                required
                autoComplete="tel"
                maxLength={28}
                placeholder="+237 6 00 00 00 00"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
              />
            </label>
          </div>
          <small>
            Sans engagement. Miraglow conserve cette demande et votre numéro
            pendant 30 jours pour vous répondre sur WhatsApp.
          </small>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy} className="pill dark">
            {busy ? "Enregistrement…" : "Confier ma recherche"} <ArrowUpRight />
          </button>
        </form>
      )}
    </section>
  );
}
