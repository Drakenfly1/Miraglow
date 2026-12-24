import { apiFetch } from "../../api.ts";
import { useState } from "react";
import { FileText, MessageCircle, RefreshCw } from "lucide-react";
import { type RequestRow, stages } from "../../models/quotes";
import { formatPrice, rates } from "../../models/currency";

export function Quotes() {
  const [key, setKey] = useState(""),
    [rows, setRows] = useState<RequestRow[]>(),
    [error, fail] = useState(""),
    [filter, choose] = useState(""),
    [query, search] = useState(""),
    [busy, loading] = useState(false);
  async function load() {
    loading(true);
    fail("");
    try {
      const res = await apiFetch("/api/admin/quotes", {
        headers: { Authorization: "Bearer " + key.trim() },
      });
      if (res.status === 401) {
        setRows(undefined);
        fail("Clé incorrecte.");
        return;
      }
      if (!res.ok) throw Error();
      setRows(await res.json());
    } catch {
      fail(
        "Registre indisponible. Vérifiez le serveur et la configuration de MIRAGLOW_QUOTES_KEY.",
      );
    } finally {
      loading(false);
    }
  }
  const list = rows?.filter(
    (q) =>
      (!filter || q.status === filter) &&
      [q.reference, q.phone, q.email, q.note]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="surface requests">
      {!rows ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <h2>Accès aux demandes</h2>
          <p>
            Les coordonnées clients sont protégées. En développement, exécutez{" "}
            <code>npm run quotes:key</code> dans un second terminal à la racine
            du projet. Si une clé personnalisée est active, utilisez celle du
            serveur.
          </p>
          <label>
            Clé privée des devis
            <input
              type="password"
              required
              value={key}
              onChange={(e) => setKey(e.target.value)}
            />
          </label>
          <button className="primary" disabled={busy}>
            Ouvrir le registre
          </button>
        </form>
      ) : (
        <>
          <div className="actions">
            <h2>
              {rows.filter((q) => q.status === stages[0]).length} à traiter
            </h2>
            <button disabled={busy} onClick={load}>
              <RefreshCw /> Actualiser
            </button>
            <button
              onClick={() => {
                setRows(undefined);
                setKey("");
                search("");
                choose("");
                fail("");
              }}
            >
              Verrouiller
            </button>
          </div>
          <div className="pair">
            <input
              aria-label="Recherche de devis"
              placeholder="Référence, téléphone ou message"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <select
              aria-label="Filtrer les devis"
              value={filter}
              onChange={(e) => choose(e.target.value)}
            >
              <option value="">Tous les statuts</option>
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          {!list?.length && <p>Aucune demande à afficher.</p>}
          {list?.map((q) => (
            <Request
              key={q.reference}
              row={q}
              token={key.trim()}
              updated={(next) =>
                setRows((old) =>
                  old?.map((r) => (r.reference === next.reference ? next : r)),
                )
              }
            />
          ))}
        </>
      )}
      <p role="alert">{error}</p>
    </section>
  );
}
function Request({
  row: q,
  token,
  updated,
}: {
  row: RequestRow;
  token: string;
  updated: (r: RequestRow) => void;
}) {
  const price = (n: number) => formatPrice(n * rates[q.base], q.currency);
  const [status, change] = useState(q.status),
    [reply, edit] = useState(
      q.reply ||
        (!q.items.length
          ? "Bonjour, merci pour votre recherche sur mesure Miraglow " +
            q.reference +
            ". Pouvez-vous préciser votre ville de livraison ?"
          : [
              "Bonjour, voici votre devis Miraglow " + q.reference,
              ...q.items.map(
                (i) => i.qty + " × " + i.name + " — " + price(i.price * i.qty),
              ),
              "Total hors livraison • " + price(q.total),
              "Pouvez-vous confirmer votre ville de livraison ?",
            ].join("\n")),
    ),
    [info, notify] = useState(""),
    [saving, save] = useState(false);
  return (
    <details>
      <summary>
        <FileText />
        <b>{q.reference}</b>
        <span>{q.phone ? "+" + q.phone : q.email}</span>
        <span>{q.items.length ? price(q.total) : "Sur mesure"}</span>
        <strong>{q.status}</strong>
      </summary>
      <p>
        {new Date(q.created.replace(" ", "T") + "Z").toLocaleString("fr-FR")}
      </p>
      {q.items.map((i) => (
        <p key={i.name}>
          {i.qty} × {i.name} · {price(i.price * i.qty)}
        </p>
      ))}
      {q.note && <blockquote>{q.note}</blockquote>}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          save(true);
          try {
            const res = await apiFetch(
              "/api/admin/quotes/" + encodeURIComponent(q.reference),
              {
                method: "PATCH",
                headers: {
                  Authorization: "Bearer " + token,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ reply, status }),
              },
            );
            if (!res.ok) throw Error();
            updated({ ...q, status, reply });
            notify("Réponse et statut enregistrés.");
          } catch {
            notify("Échec de l’enregistrement. Vérifiez l’accès au registre.");
          } finally {
            save(false);
          }
        }}
      >
        <label>
          Suivi
          <select
            value={status}
            onChange={(e) => {
              change(e.target.value as RequestRow["status"]);
              notify("");
            }}
          >
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Réponse au client
          <textarea
            maxLength={3000}
            required
            value={reply}
            onChange={(e) => {
              edit(e.target.value);
              notify("");
            }}
          />
        </label>
        <div className="actions">
          <button className="primary" disabled={saving}>
            Enregistrer
          </button>
          {q.phone ? (
            reply.trim() && (
              <a
                className="primary"
                target="_blank"
                rel="noreferrer"
                href={
                  "https://wa.me/" +
                  q.phone +
                  "?text=" +
                  encodeURIComponent(reply)
                }
              >
                <MessageCircle /> Répondre sur WhatsApp
              </a>
            )
          ) : (
            <small>Ancienne demande sans numéro WhatsApp.</small>
          )}
        </div>
        <small>
          Confirmez l’envoi dans WhatsApp puis enregistrez le statut « Répondu
          ».
        </small>
        <p role="status">{info}</p>
      </form>
    </details>
  );
}
