import { apiFetch } from "../../api.ts";
import { OrderAccess, useRegistry } from "./OrderAccess";
import { TrafficPanel, useTraffic } from "./Traffic";
import { audiences, audience, type Audience } from "../../models/extension";
import { Quotes } from "./Quotes";
import { Merchandising } from "./Merchandising";
import { Inventory } from "./Inventory";
import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  FileText,
  Gift,
  LayoutDashboard,
  Boxes,
  ShoppingBag,
  LogOut,
  ArrowUpRight,
  ArrowRight,
  Users,
  Camera,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Download,
  ChevronRight,
  Activity,
  Flower2,
  PackageCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import { motion } from "motion/react";
import {
  inventory as products,
  normalize,
  allCategories as categories,
  changes,
  originals,
  type Product,
} from "../../models/catalog";
import {
  read,
  localId,
  states,
  save,
  whatsapp,
  type Order,
} from "../../models/office";
import { formatPrice } from "../../models/currency";
import { Pack } from "../components/Product";
import { Studio } from "./Studio";
import "../../styles/admin.css";
const tabs = [
  ["/dashboard", "Vue d’ensemble", LayoutDashboard],
  ["/dashboard/catalogue", "Catalogue", Boxes],
  ["/dashboard/commandes", "Commandes", ShoppingBag],
  ["/dashboard/devis", "Devis", FileText],
  ["/dashboard/vitrine", "Vitrine & contact", Gift],
  ["/dashboard/studio", "Studio photo", Camera],
] as const;
const brand = (
  <div className="mgMark">
    Miraglow<sup>✦</sup>
  </div>
);
function Login() {
  const go = useNavigate(),
    [visible, toggle] = useState(false);
  return (
    <div className="office mgLogin">
      <div>
        <Link to="/">{brand}</Link>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sessionStorage.setItem("mg:demo", "1");
            go("/dashboard", { replace: true });
          }}
        >
          <small>ESPACE DE GESTION</small>
          <h1>Bon retour</h1>
          <p>Retrouvez votre boutique Miraglow.</p>
          <label>
            Adresse e-mail
            <input placeholder="vous@miraglow.fr" autoComplete="off" />
          </label>
          <label>
            Mot de passe
            <div className="password">
              <input
                type={visible ? "text" : "password"}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <button
                type="button"
                aria-label="Afficher ou masquer le mot de passe"
                onClick={() => toggle(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          <button className="primary">
            Se connecter <ArrowRight />
          </button>
          <p>
            Mode démo · Cliquez sans saisir d’identifiants. Cet espace n’est pas
            sécurisé.
          </p>
        </form>
        <Link to="/">
          Retour à la boutique <ArrowUpRight />
        </Link>
      </div>
      <div className="loginImage">
        <h2>
          Toutes les peaux,
          <br />
          <em>mille éclats.</em>
        </h2>
      </div>
    </div>
  );
}
function Editor({ item }: { item?: Product }) {
  const [colorsEnabled, enableColors] = useState(!!item?.colors?.length);
  const [options, updateOptions] = useState(item?.formats ?? []);
  const [sold, setSold] = useState(item?.stock === 0);
  const [image, useImage] = useState(item?.image),
    [error, fail] = useState("");
  function commit(next: typeof changes) {
    try {
      save("catalog", next);
      location.assign("/dashboard/catalogue");
    } catch {
      fail("Stockage local saturé. Réduisez le nombre de photos.");
    }
  }
  const isBase = originals.some((p) => p.id === item?.id);
  return (
    <form
      className="editGrid"
      onSubmit={(e) => {
        e.preventDefault();
        if (!item && !image) {
          fail("Importez une photo, puis cliquez sur Utiliser la photo.");
          return;
        }
        const data = new FormData(e.currentTarget),
          field = (k: string) => String(data.get(k) ?? "").trim();
        const id = item?.id ?? localId();
        const p: Product = {
          id,
          image,
          tile: item?.tile ?? 40,
          brand: field("brand"),
          name: field("name"),
          size: field("size"),
          formats: options.map((o) => ({ ...o, size: o.size.trim() })),
          colors: colorsEnabled
            ? field("colors")
                .split(";")
                .map((c) => c.trim())
                .filter(Boolean)
            : undefined,
          description: field("description"),
          category: field("category"),
          audience: field("audience") as Audience,
          base: "XAF",
          price: +field("price"),
          hidden: !data.has("published"),
          badge: field("badge"),
          stock: sold ? 0 : field("stock") ? +field("stock") : undefined,
          actives: field("actives"),
          fresh: data.has("fresh"),
          previousPrice: +field("previous") || undefined,
        };
        if (
          !p.name ||
          !p.brand ||
          (p.previousPrice && p.previousPrice <= p.price)
        ) {
          fail("Vérifiez le nom, la marque et le prix avant réduction.");
          return;
        }
        const sizes = [p.size, ...(p.formats ?? []).map((f) => f.size)].map(
          (s) => s.toLowerCase().replace(/\s/g, ""),
        );
        if (
          sizes.includes("") ||
          new Set(sizes).size !== sizes.length ||
          options.some((o) => !Number.isSafeInteger(o.price) || o.price < 1)
        ) {
          fail(
            "Vérifiez les formats et leur prix. Chaque format doit être unique.",
          );
          return;
        }
        if (
          colorsEnabled &&
          (!p.colors?.length ||
            new Set(p.colors.map((c) => c.toLowerCase())).size !==
              p.colors.length)
        ) {
          fail("Indiquez au moins un coloris, sans doublon.");
          return;
        }
        commit({ ...changes, [id]: p });
      }}
    >
      <div className="surface fields">
        <h2>{item ? "Modifier le produit" : "Nouveau produit"}</h2>
        {image ? (
          <img src={image} alt="Photo retenue" />
        ) : (
          item && <Pack p={item} />
        )}
        <label>
          Univers
          <select
            name="audience"
            defaultValue={item ? audience(item) : "Mixte"}
          >
            <option value="Mixte">Homme et Femme</option>
            {audiences.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </label>
        <label>
          Nom du produit
          <input required name="name" defaultValue={item?.name} />
        </label>
        <div className="pair">
          <label>
            Marque
            <input required name="brand" defaultValue={item?.brand} />
          </label>
          <label>
            Catégorie
            <select name="category" defaultValue={item?.category}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="pair">
          <label>
            Prix (XAF)
            <input
              required
              type="number"
              step="1"
              min="1"
              name="price"
              defaultValue={item?.price}
            />
          </label>
          <label>
            Ancien prix (XAF)
            <input
              type="number"
              step="1"
              min="1"
              name="previous"
              defaultValue={item?.previousPrice}
            />
          </label>
        </div>
        <div className="pair">
          <label>
            Stock disponible
            <input
              name="stock"
              disabled={sold}
              type="number"
              min="0"
              placeholder="Non suivi"
              defaultValue={item?.stock || ""}
            />
          </label>
          <label>
            Format principal
            <input
              required
              name="size"
              placeholder="100 ml"
              defaultValue={item?.size}
            />
          </label>
        </div>
        <div className="variantEditor">
          <strong>Formats supplémentaires</strong>
          {options.map((o, i) => (
            <div key={i}>
              <label>
                Format
                <input
                  required
                  placeholder="50 ml"
                  value={o.size}
                  onChange={(e) =>
                    updateOptions(
                      options.map((v, j) =>
                        i === j ? { ...v, size: e.target.value } : v,
                      ),
                    )
                  }
                />
              </label>
              <label>
                Prix (XAF)
                <input
                  required
                  type="number"
                  min={1}
                  value={o.price || ""}
                  onChange={(e) =>
                    updateOptions(
                      options.map((v, j) =>
                        i === j ? { ...v, price: Number(e.target.value) } : v,
                      ),
                    )
                  }
                />
              </label>
              <button
                type="button"
                aria-label={"Retirer le format " + o.size}
                onClick={() => updateOptions(options.filter((_, j) => j !== i))}
              >
                ×
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => updateOptions([...options, { size: "", price: 0 }])}
          >
            <Plus /> Ajouter un format
          </button>
          <label>
            <input
              type="checkbox"
              checked={colorsEnabled}
              onChange={(e) => enableColors(e.target.checked)}
            />
            Proposer des coloris
          </label>
          <label
            hidden={!colorsEnabled}
            style={{ display: colorsEnabled ? undefined : "none" }}
          >
            Coloris disponibles (séparés par un point-virgule)
            <input
              name="colors"
              disabled={!colorsEnabled}
              required
              placeholder="Rouge cerise ; Rose nude"
              defaultValue={item?.colors?.join("; ")}
            />
          </label>
        </div>
        <label>
          Description
          <textarea
            name="description"
            rows={3}
            defaultValue={item?.description}
          />
        </label>
        <label>
          Actifs
          <input name="actives" defaultValue={item?.actives} />
        </label>
        <label>
          Libellé promotionnel
          <input
            name="badge"
            maxLength={24}
            placeholder="Ex. Édition de Noël"
            defaultValue={item?.badge}
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="published"
            defaultChecked={!item?.hidden}
          />{" "}
          Visible en boutique
        </label>
        <label>
          <input
            type="checkbox"
            checked={sold}
            onChange={(e) => setSold(e.target.checked)}
          />{" "}
          Rupture de stock
        </label>
        <label>
          <input
            type="checkbox"
            name="fresh"
            defaultChecked={item?.fresh ?? true}
          />{" "}
          Nouveauté
        </label>
        {error && <p role="alert">{error}</p>}
        <div className="actions">
          <button className="primary">Enregistrer</button>
          <Link to="/dashboard/catalogue">Annuler</Link>
          {item && changes[item.id] && (
            <button
              type="button"
              onClick={() => {
                if (
                  confirm(
                    isBase
                      ? "Rétablir la fiche initiale ?"
                      : "Supprimer ce produit ?",
                  )
                ) {
                  const next = { ...changes };
                  delete next[item.id];
                  commit(next);
                }
              }}
            >
              {isBase ? "Restaurer" : "Supprimer"}
            </button>
          )}
        </div>
      </div>
      <div className="surface">
        <h2>Studio photo</h2>
        <Studio
          apply={(url) => {
            useImage(url);
            fail("");
          }}
        />
        {image && (
          <p role="status">Photo sélectionnée · Enregistrez la fiche.</p>
        )}
      </div>
    </form>
  );
}
function Sales({
  rows,
  update,
  short = false,
}: {
  rows: Order[];
  update: ReturnType<typeof useRegistry>["update"];
  short?: boolean;
}) {
  const [status, filter] = useState(""),
    [query, set] = useState("");
  const list = rows.filter(
    (o) =>
      (!status || o.status === status) &&
      normalize(o.customer + " " + o.id).includes(normalize(query)),
  );
  return (
    <section className="surface sales">
      <div className="actions">
        <h2>{short ? "Dernières commandes" : "Suivi des commandes"}</h2>
        {short ? (
          <Link to="/dashboard/commandes">Tout voir →</Link>
        ) : (
          <>
            <input
              type="search"
              placeholder="Client ou référence"
              onChange={(e) => set(e.target.value)}
            />
            <select
              aria-label="Filtrer par état"
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">Tous les états</option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(
                  new Blob([JSON.stringify(list, null, 2)], {
                    type: "application/json",
                  }),
                );
                a.download = "commandes.json";
                a.click();
                setTimeout(() => URL.revokeObjectURL(a.href), 1000);
              }}
            >
              <Download />
              Exporter
            </button>
          </>
        )}
      </div>
      {!list.length && (
        <div className="empty">
          <PackageCheck />
          <h3>
            Aucune commande{" "}
            {query || status ? "correspondante" : "pour le moment"}
          </h3>
          <p>Les commandes initiées depuis le panier apparaîtront ici.</p>
        </div>
      )}
      {list.map((o) => (
        <details key={o.id}>
          <summary className="mgLine">
            <div>
              <b>
                {o.customer} · {o.id}
              </b>
              <small>{new Date(o.date).toLocaleString("fr-FR")}</small>
            </div>
            <span>{o.status}</span>
            <strong>
              {formatPrice(
                o.base === "XAF" ? o.total : Math.round(o.total * 603),
                o.currency,
              )}
            </strong>
            <ChevronRight />
          </summary>
          {o.unverified && (
            <strong>Montant à vérifier · import ou produit personnalisé</strong>
          )}
          <p style={{ whiteSpace: "pre-line" }}>{o.message}</p>
          <div className="actions">
            <select
              value={o.status}
              aria-label="État de la commande"
              onChange={(e) => update(o, e.target.value as Order["status"])}
            >
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <a href={whatsapp(o.message)} target="_blank" rel="noreferrer">
              Rouvrir WhatsApp ↗
            </a>
          </div>
        </details>
      ))}
    </section>
  );
}
function Overview({
  rows,
  update,
  shared,
}: {
  rows: Order[];
  update: ReturnType<typeof useRegistry>["update"];
  shared: boolean;
}) {
  const traffic = useTraffic();
  const cards = [
    [
      traffic.remote ? "Visites · site" : "Visites · navigateur",
      traffic.data?.visits ?? "—",
      Activity,
    ],
    [
      traffic.remote ? "En ligne" : "Actif ici",
      traffic.data?.active ?? "—",
      Users,
    ],
    [
      shared ? "À confirmer" : "Commandes privées",
      shared ? rows.filter((o) => o.status === states[0]).length : "—",
      ShoppingBag,
    ],
    ["Produits", products.length, Boxes],
  ] as const;
  return (
    <>
      <div className="metrics">
        {cards.map(([label, value, Icon]) => (
          <div key={label}>
            <Icon />
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <div className="overview">
        <TrafficPanel state={traffic} />{" "}
        <Link className="promoStudio" to="/dashboard/studio">
          <Camera />
          <div>
            <h2>Studio photo</h2>
            <span>
              Sublimez vos produits <ArrowUpRight />
            </span>
          </div>
        </Link>
      </div>
      {products.some((p) => p.stock !== undefined && p.stock < 5) && (
        <section className="surface" style={{ marginBottom: 20 }}>
          <h2>Stock faible</h2>
          {products
            .filter((p) => p.stock !== undefined && p.stock < 5)
            .map((p) => (
              <Link
                key={p.id}
                className="mgLine"
                to={"/dashboard/catalogue/" + p.id}
              >
                <Pack p={p} />
                <div>
                  {p.brand} · {p.name}
                </div>
                <b>{p.stock} en stock</b>
                <ChevronRight />
              </Link>
            ))}
        </section>
      )}
      {shared ? (
        <Sales short rows={rows.slice(0, 4)} update={update} />
      ) : (
        <Link className="primary" to="/dashboard/commandes">
          Ouvrir l’historique des commandes →
        </Link>
      )}
    </>
  );
}
export default function Admin() {
  const path = useLocation().pathname,
    go = useNavigate();
  const [compact, collapse] = useState(() => read("compact", false));
  const [, tick] = useState(0),
    refresh = () => tick((n) => n + 1);
  useEffect(() => {
    document.title = "Miraglow · Administration";
    window.scrollTo(0, 0);
  }, [path]);
  useEffect(() => {
    const timer = setInterval(refresh, 5000);
    window.addEventListener("storage", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const registry = useRegistry(
    !!sessionStorage.getItem("mg:demo") && path !== "/connexion",
  );
  if (!sessionStorage.getItem("mg:demo") || path === "/connexion")
    return <Login />;
  if (path === "/admin") return <Navigate to="/dashboard" replace />;
  const page = path.split("/")[2],
    id = path.split("/")[3];
  const rows = registry.rows ?? [];
  function logout() {
    registry.lock();
    sessionStorage.removeItem("mg:demo");
    void apiFetch("/api/traffic/logout", {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
    go("/connexion", { replace: true });
  }
  return (
    <div className={"office mgShell" + (compact ? " compact" : "")}>
      <aside>
        <div className="sideHead">
          <div className="sideLogo" aria-label="Miraglow">
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="24" fill="#caf6ae" />
              <path
                d="M9 34h8m-5 0 2-20 10 20 9-20 2 20h4m-9 0h5"
                stroke="#193928"
                fill="none"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <path
                fill="#193928"
                d="M11 13h6l9 17-2 5zm20 1h5l2 20h-5zM24 5q.5 7 6 7-6 1-6 7-1-6-6-7 5 0 6-7"
              />
            </svg>
            {brand}
          </div>
          <button
            aria-expanded={!compact}
            className="collapse"
            aria-label={compact ? "Développer le menu" : "Réduire le menu"}
            onClick={() => {
              collapse(!compact);
              save("compact", !compact);
            }}
          >
            {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
          </button>
        </div>
        <small>ADMINISTRATION</small>
        {tabs.map(([url, label, Icon]) => (
          <NavLink
            title={label}
            aria-label={label}
            key={url}
            end={url === "/dashboard"}
            to={url}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sideActive"
                    className="sideActive"
                    transition={{ type: "spring", stiffness: 370, damping: 32 }}
                  />
                )}
                <span className="sideIcon">
                  <Icon />
                </span>
                <span className="navText">{label}</span>
              </>
            )}
          </NavLink>
        ))}
        <a
          title="Voir la boutique"
          aria-label="Voir la boutique"
          className="shopLink"
          href="/"
          target="_blank"
          rel="noreferrer"
        >
          <span className="sideIcon">
            <ArrowUpRight />
          </span>
          <span className="navText">Voir la boutique</span>
        </a>
        <button
          className="desktopLogout"
          title="Déconnexion"
          aria-label="Déconnexion"
          onClick={logout}
        >
          <span className="sideIcon">
            <LogOut />
          </span>
          <span className="navText">Déconnexion</span>
        </button>
      </aside>
      <div className="mgMain">
        <div className="mgTop">
          <span>
            <i />{" "}
            {page === "devis" ? "Registre privé · serveur" : "Administration"}
          </span>
          <div>
            <Flower2 /> Miraglow
          </div>
        </div>
        <motion.div
          key={path}
          initial={{ opacity: 0, y: 9 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="mgTitle">
            <h1>
              {tabs.find(([url]) => url === path)?.[1] ?? "Fiche produit"}
            </h1>
            {!id && page !== "devis" && page !== "studio" && (
              <Link className="primary" to="/dashboard/catalogue/nouveau">
                <Plus />
                Ajouter un produit
              </Link>
            )}
          </div>
          {page === "devis" ? (
            <Quotes />
          ) : page === "vitrine" ? (
            <Merchandising />
          ) : page === "studio" || id ? (
            <Editor item={products.find((p) => p.id === id)} />
          ) : page === "catalogue" ? (
            <Inventory />
          ) : page === "commandes" ? (
            <>
              <OrderAccess registry={registry} />
              {registry.rows && <Sales rows={rows} update={registry.update} />}
            </>
          ) : (
            <>
              <Overview
                rows={rows}
                shared={!!registry.rows}
                update={registry.update}
              />
              <button className="mobileLogout" onClick={logout}>
                <LogOut />
                Déconnexion
              </button>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}
