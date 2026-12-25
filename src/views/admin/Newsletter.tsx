import { useEffect, useRef, useState } from "react";
import { Mail, Send, LockKeyhole, RefreshCw, Eye } from "lucide-react";
import { apiFetch } from "../../api";
import {
  initialLetter,
  themes,
  destinations,
  renderLetter,
  parseLetter,
  type Letter,
} from "../../models/newsletter";
import { read, save } from "../../models/office";
import "../../styles/newsletter.css";
type Stats = {
  count: number;
  configured: boolean;
  history: {
    id: string;
    subject: string;
    created: string;
    sent: number;
    pending: number;
  }[];
};
const url = "/api/admin/newsletter";
export function Newsletter() {
  const [draft, set] = useState<Letter>(
    () => parseLetter(read("letter", null)) ?? initialLetter,
  );
  const [stats, show] = useState<Stats>(),
    [busy, work] = useState(false),
    [message, say] = useState(""),
    [email, address] = useState("");
  const key = useRef("");
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      key.current = "";
    };
  }, []);
  function edit(field: keyof Letter, value: string) {
    const next = { ...draft, [field]: value };
    set(next);
    say("");
    try {
      save("letter", next);
    } catch {
      say("Brouillon non enregistré sur cet appareil.");
    }
  }
  async function request(body?: object) {
    const res = await apiFetch(url, {
      cache: "no-store",
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + key.current,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) {
      show(undefined);
      key.current = "";
      throw Error("Clé privée incorrecte.");
    }
    if (res.status === 409)
      throw Error(
        "Envoi en cours ou en attente de vérification. Actualisez dans une minute.",
      );
    if (res.status === 502)
      throw Error(
        "Envoi refusé par Resend. Vérifiez le domaine, la clé et le quota avant de reprendre.",
      );
    if (res.status === 429)
      throw Error("Trop de tentatives. Réessayez dans une minute.");
    if (!res.ok || res.headers.get("content-type")?.includes("text/html"))
      throw Error(
        "Service newsletter indisponible. Vérifiez le déploiement Supabase et les secrets Resend.",
      );
    return res;
  }
  async function refresh() {
    const data: Stats = await (await request()).json();
    show(data);
    return data;
  }
  async function run(
    action: "load" | "test" | "create" | "continue",
    id: string = crypto.randomUUID(),
  ) {
    if (busy) return;
    if ((action === "test" || action === "create") && !parseLetter(draft)) {
      say("Vérifiez les champs de la lettre.");
      return;
    }
    if (
      action === "create" &&
      !confirm(
        "Envoyer « " +
          draft.subject +
          " » à tous les abonnés actifs (" +
          stats?.count +
          ") ?",
      )
    )
      return;
    if (
      action === "continue" &&
      !confirm("Reprendre uniquement les envois restants de cette campagne ?")
    )
      return;
    work(true);
    say("");
    try {
      if (action === "load") {
        await refresh();
        return;
      }
      if (action === "test") {
        await request({ action, id, email: email.trim(), letter: draft });
        say("E-mail de test accepté par Resend.");
        return;
      }
      if (action === "create") await request({ action, id, letter: draft });
      while (mounted.current) {
        say("Envoi en cours… Gardez cet onglet ouvert.");
        const { done } = await (
          await request({ action: "continue", id })
        ).json();
        await refresh();
        if (done) {
          say("Campagne terminée. Consultez les livraisons dans Resend.");
          break;
        }
      }
    } catch (e) {
      say(e instanceof Error ? e.message : "Envoi interrompu.");
      if (stats && key.current) await refresh().catch(() => {});
    } finally {
      work(false);
    }
  }
  return (
    <div className="letterDesk">
      <section className="surface">
        {stats ? (
          <div className="actions">
            <h2>
              {stats.count} abonné{stats.count === 1 ? "" : "s"} actif
              {stats.count === 1 ? "" : "s"}
            </h2>
            <button disabled={busy} onClick={() => run("load")}>
              <RefreshCw />
              Actualiser
            </button>
            <button
              disabled={busy}
              onClick={() => {
                key.current = "";
                show(undefined);
                say("");
              }}
            >
              <LockKeyhole />
              Verrouiller
            </button>
          </div>
        ) : (
          <form
            className="letterUnlock"
            onSubmit={(e) => {
              e.preventDefault();
              key.current = String(
                new FormData(e.currentTarget).get("key"),
              ).trim();
              void run("load");
            }}
          >
            <label>
              Clé privée administrateur
              <input name="key" type="password" autoComplete="off" required />
            </label>
            <button disabled={busy} className="primary">
              <LockKeyhole />
              Déverrouiller les envois
            </button>
          </form>
        )}
        {stats && !stats.configured && (
          <p>
            Configurez RESEND_API_KEY et NEWSLETTER_FROM dans les secrets
            Supabase pour activer l’envoi.
          </p>
        )}
        {!stats && <p role="status">{message}</p>}
      </section>
      <div className="editGrid">
        <section className="surface">
          <h2>Composer la lettre</h2>
          <label>
            Objet de l’e-mail
            <input
              value={draft.subject}
              maxLength={120}
              onChange={(e) => edit("subject", e.target.value)}
            />
          </label>
          <label>
            Titre
            <input
              value={draft.title}
              maxLength={90}
              onChange={(e) => edit("title", e.target.value)}
            />
          </label>
          <label>
            Message
            <textarea
              rows={6}
              maxLength={1500}
              value={draft.message}
              onChange={(e) => edit("message", e.target.value)}
            />
          </label>
          <div className="pair">
            {(["theme", "path"] as const).map((field) => (
              <label key={field}>
                {field === "theme" ? "Palette" : "Destination"}
                <select
                  value={draft[field]}
                  onChange={(e) => edit(field, e.target.value)}
                >
                  {Object.entries(
                    field === "theme" ? themes : destinations,
                  ).map(([k, v]) => (
                    <option key={k} value={k}>
                      {field === "theme" ? k : v}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <label>
            Texte du bouton
            <input
              maxLength={45}
              value={draft.button}
              onChange={(e) => edit("button", e.target.value)}
            />
          </label>
          {stats && (
            <>
              <form
                className="letterUnlock"
                onSubmit={(e) => {
                  e.preventDefault();
                  void run("test");
                }}
              >
                <label>
                  Adresse de test
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={email}
                    onChange={(e) => address(e.target.value)}
                  />
                </label>
                <button disabled={busy || !stats.configured}>
                  <Mail />
                  Envoyer un test
                </button>
              </form>
              <button
                className="primary"
                disabled={busy || !stats.configured || !stats.count}
                onClick={() => run("create")}
              >
                <Send />
                Envoyer aux abonnés
              </button>
              <p role="status">{message}</p>
            </>
          )}
        </section>
        <section className="surface letterPreview">
          <h2>
            <Eye /> Aperçu
          </h2>
          <p>{draft.subject}</p>
          <iframe
            title="Aperçu de la newsletter"
            sandbox=""
            srcDoc={renderLetter(draft, location.origin, "test").html}
          />
        </section>
      </div>
      {stats && (
        <section className="surface">
          <h2>Campagnes récentes</h2>
          {!stats.history.length && <p>Aucune campagne lancée.</p>}
          {stats.history.map((c) => (
            <div className="actions" key={c.id}>
              <div>
                <strong>{c.subject}</strong>
                <br />
                <small>{new Date(c.created).toLocaleString("fr-FR")}</small>
              </div>
              <span>
                {c.sent} accepté(s) · {c.pending} en attente
              </span>
              {c.pending > 0 && (
                <button
                  disabled={busy || !stats.configured}
                  onClick={() => run("continue", c.id)}
                >
                  Reprendre
                </button>
              )}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
