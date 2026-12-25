import { BrandEditor } from "./BrandEditor";
import { apiFetch } from "../../api";
import { international } from "../../models/quotes";
import { contactPhone } from "../../controllers/contact";
import { useState, useEffect } from "react";
import { ArrowUp, ArrowDown, Plus, Trash2 } from "lucide-react";
import { season, type Campaign, type Bundle } from "../../models/season";
import { products, find } from "../../models/catalog";
import { defaultPhone, save } from "../../models/office";
import { Holiday } from "../components/Holiday";

export function Merchandising() {
  const [draft, set] = useState(season),
    [message, status] = useState("");
  function update(p: Partial<Campaign>) {
    set({ ...draft, ...p });
    status("");
  }
  function edit(i: number, b: Partial<Bundle>) {
    update({
      bundles: draft.bundles.map((old, k) =>
        i === k ? { ...old, ...b } : old,
      ),
    });
  }
  function move(i: number, d: number) {
    const a = [...draft.bundles];
    a.splice(i + d, 0, ...a.splice(i, 1));
    update({ bundles: a });
  }
  return (
    <>
      <Contact />
      <BrandEditor />
      <form
        className="surface merch"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            draft.bundles.some(
              (b) =>
                !b.name.trim() ||
                new Set(b.ids).size !== b.ids.length ||
                b.ids.some((id) => !id),
            )
          ) {
            status(
              "Nommez chaque coffret et choisissez des produits différents.",
            );
            return;
          }
          try {
            save("showcase", draft);
            Object.assign(season, draft);
            status("Vitrine enregistrée dans ce navigateur.");
          } catch {
            status("Stockage indisponible.");
          }
        }}
      >
        <div className="actions">
          <h2>Campagne de Noël</h2>
          <label>
            <input
              type="checkbox"
              checked={draft.enabled}
              onChange={(e) => update({ enabled: e.target.checked })}
            />
            Afficher sur l’accueil
          </label>
        </div>
        <Holiday campaign={draft} preview />
        <div className="pair">
          <label>
            Style du compte à rebours
            <select
              value={draft.shape || "cercles"}
              onChange={(e) => update({ shape: e.target.value })}
            >
              <option value="cercles">Pastilles</option>
              <option value="blocs">Carrés arrondis</option>
            </select>
          </label>
          <label>
            Annonce après la date
            <input
              maxLength={42}
              value={draft.after ?? "Édition de Noël"}
              onChange={(e) => update({ after: e.target.value })}
            />
          </label>
        </div>
        <div className="pair">
          <div>
            {(
              [
                ["tag", "Annonce avant la date"],
                ["title", "Titre"],
                ["intro", "Description"],
                ["cta", "Texte du bouton"],
              ] as const
            ).map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  required
                  maxLength={key === "intro" ? 140 : 42}
                  value={draft[key]}
                  onChange={(e) => update({ [key]: e.target.value })}
                />
              </label>
            ))}
          </div>
          <div>
            <label>
              Fin du compte à rebours (heure locale)
              <input
                type="datetime-local"
                required
                value={draft.date}
                onChange={(e) => update({ date: e.target.value })}
              />
            </label>
            <label>
              Ambiance
              <select
                value={draft.theme}
                onChange={(e) => update({ theme: e.target.value })}
              >
                {["Sapin", "Grenat", "Prune"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Destination
              <select
                value={draft.destination}
                onChange={(e) => update({ destination: e.target.value })}
              >
                <option value="/coffret">Coffrets</option>
                <option value="/boutique">Boutique</option>
                <option value="/routine">Routines</option>
              </select>
            </label>
            <p>
              Le premier coffret visible illustre la bannière. Après la date, le
              compteur disparaît et la bannière reste affichée.
            </p>
          </div>
        </div>
        <div className="actions">
          <h2>Coffrets prêts à offrir</h2>
          <button
            type="button"
            onClick={() =>
              update({
                bundles: [
                  ...draft.bundles,
                  { name: "", enabled: true, ids: ["", ""] },
                ],
              })
            }
          >
            <Plus />
            Créer un coffret
          </button>
        </div>
        {draft.bundles.map((b, i) => (
          <fieldset key={i}>
            <legend>Coffret {i + 1}</legend>
            <div className="actions">
              <input
                aria-label="Nom du coffret"
                placeholder="Nom du coffret"
                required
                value={b.name}
                onChange={(e) => edit(i, { name: e.target.value })}
              />
              <label>
                <input
                  type="checkbox"
                  checked={b.enabled}
                  onChange={(e) => edit(i, { enabled: e.target.checked })}
                />
                Publié
              </label>
              <button
                type="button"
                aria-label="Monter"
                disabled={!i}
                onClick={() => move(i, -1)}
              >
                <ArrowUp />
              </button>
              <button
                type="button"
                aria-label="Descendre"
                disabled={i === draft.bundles.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
              <button
                type="button"
                aria-label="Supprimer le coffret"
                onClick={() =>
                  update({ bundles: draft.bundles.filter((_, j) => i !== j) })
                }
              >
                <Trash2 />
              </button>
            </div>
            {b.ids.map((id, j) => (
              <div className="bundlePick" key={j}>
                <select
                  aria-label={"Soin " + (j + 1)}
                  value={id}
                  required
                  onChange={(e) =>
                    edit(i, {
                      ids: b.ids.map((v, n) => (n === j ? e.target.value : v)),
                    })
                  }
                >
                  <option value="">Choisir un soin</option>
                  {id && !find(id) && (
                    <option value={id}>Produit masqué ou supprimé</option>
                  )}
                  {products.map((p) => (
                    <option
                      value={p.id}
                      key={p.id}
                      disabled={p.id !== id && b.ids.includes(p.id)}
                    >
                      {p.brand} · {p.name}
                      {p.stock === 0 ? " (épuisé)" : ""}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label="Retirer le soin"
                  disabled={b.ids.length <= 2}
                  onClick={() =>
                    edit(i, { ids: b.ids.filter((_, k) => k !== j) })
                  }
                >
                  <Trash2 />
                </button>
              </div>
            ))}
            {b.ids.length < 4 && (
              <button
                type="button"
                onClick={() => edit(i, { ids: [...b.ids, ""] })}
              >
                <Plus />
                Ajouter un soin
              </button>
            )}
            {b.ids.some((id) => id && !find(id)) && (
              <p>Ce coffret est masqué tant qu’un produit manque.</p>
            )}
          </fieldset>
        ))}
        <div className="actions">
          <button className="primary">Enregistrer la vitrine</button>
          <span role="status">{message}</span>
        </div>
      </form>
    </>
  );
}
function Contact() {
  const [number, setNumber] = useState(""),
    [notice, setNotice] = useState(""),
    [busy, working] = useState(true);
  useEffect(() => {
    let active = true;
    contactPhone(AbortSignal.timeout(10000))
      .then((phone) => {
        if (active) setNumber("+" + phone);
      })
      .catch(() => {
        if (active)
          setNotice(
            "Numéro actuel indisponible. Vérifiez la connexion au serveur.",
          );
      })
      .finally(() => {
        if (active) working(false);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <form
      className="surface merch"
      style={{ marginBottom: 20 }}
      onSubmit={async (e) => {
        e.preventDefault();
        const digits = international(number);
        if (!digits)
          return setNotice(
            "Saisissez un numéro international de 8 à 15 chiffres avec indicatif.",
          );
        const secret = e.currentTarget.elements.namedItem(
          "secret",
        ) as HTMLInputElement;
        working(true);
        setNotice("Enregistrement…");
        try {
          const response = await apiFetch("/api/admin/contact", {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
              Authorization: "Bearer " + secret.value.trim(),
            },
            body: JSON.stringify({ phone: digits }),
            signal: AbortSignal.timeout(12000),
          });
          if (response.status === 401)
            return setNotice("Clé privée incorrecte.");
          if (response.status === 429)
            return setNotice("Trop de tentatives. Réessayez dans une minute.");
          if (!response.ok || (await response.json()).phone !== digits)
            throw Error();
          setNumber("+" + digits);
          secret.value = "";
          setNotice(
            "Numéro enregistré pour toute la boutique. Les prochains messages seront adressés au +" +
              digits +
              ".",
          );
        } catch {
          setNotice(
            "Enregistrement non confirmé. Vérifiez le numéro en rechargeant la page.",
          );
        } finally {
          working(false);
        }
      }}
    >
      <h2>Commandes WhatsApp</h2>
      <label>
        Numéro avec indicatif international
        <input
          type="tel"
          disabled={busy}
          required
          value={number}
          onChange={(e) => {
            setNumber(e.target.value);
            setNotice("");
          }}
        />
      </label>
      <label>
        Clé privée administrateur
        <input type="password" autoComplete="off" name="secret" required />
      </label>
      <div className="actions">
        <button disabled={busy} className="primary">
          Enregistrer le numéro
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setNumber("+" + defaultPhone);
            setNotice("Enregistrez pour rétablir le numéro initial.");
          }}
        >
          Numéro initial
        </button>
      </div>
      <span role="status">{notice}</span>
    </form>
  );
}
