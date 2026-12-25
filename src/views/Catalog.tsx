import { formats } from "../models/variants";
import { audiences, audience, suits } from "../models/extension";
import { Pagination } from "./components/Pagination";
import { Link, useSearchParams, useParams } from "react-router-dom";
import { Search } from "lucide-react";
import {
  products,
  family,
  families,
  match,
  find,
  categories,
  brands,
} from "../models/catalog";
import { useShop } from "../controllers/shop";
import { Grid, Details, Reveal } from "./components/Product";
export function Catalog() {
  const ceiling = Math.ceil(
    Math.max(18090, ...products.flatMap((p) => formats(p).map((f) => f.price))),
  );
  const { money } = useShop();
  const [params, set] = useSearchParams();
  const read = (k: string) => params.get(k) || "";
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (["univers", "marque", "gamme", "q", "maxXaf"].includes(key)) {
      const possible = match(next.get("q") || "").filter(
        (p) =>
          suits(p, next.get("univers") || "") &&
          (!next.get("gamme") || family(p) === next.get("gamme")) &&
          formats(p).some(
            (f) => f.price <= Number(next.get("maxXaf") || ceiling),
          ),
      );
      if (!possible.some((p) => p.brand === next.get("marque")))
        next.delete("marque");
      if (
        !possible.some(
          (p) =>
            (!next.get("marque") || p.brand === next.get("marque")) &&
            p.category === next.get("categorie"),
        )
      )
        next.delete("categorie");
    }
    set(next, { replace: true });
  }
  const limit = Number(read("maxXaf") || ceiling);
  const pool = match(read("q")).filter(
    (p) =>
      (!read("nouveautes") || p.fresh) &&
      suits(p, read("univers")) &&
      (!read("gamme") || family(p) === read("gamme")) &&
      formats(p).some((f) => f.price <= limit),
  );
  const branded = pool.filter(
    (p) => !read("marque") || p.brand === read("marque"),
  );
  const availableCategories = categories.filter((c) =>
    branded.some((p) => p.category === c),
  );
  const availableBrands = brands
    .filter((b) => pool.some((p) => p.brand === b))
    .sort((a, b) => a.localeCompare(b, "fr"));
  const items = branded.filter(
    (p) => !read("categorie") || p.category === read("categorie"),
  );
  const minimum = (p: (typeof items)[number]) =>
    Math.min(...formats(p).map((f) => f.price));
  if (read("univers") && !read("tri")) {
    const rank = (p: (typeof items)[number]) =>
      Number(audience(p) === read("univers")) * 2 + Number(p.fresh === true);
    items.sort((a, b) => rank(b) - rank(a));
  }
  if (read("tri"))
    items.sort(
      (a, b) => (read("tri") === "asc" ? 1 : -1) * (minimum(a) - minimum(b)),
    );
  return (
    <Reveal>
      <h1>
        {read("marque") ||
          read("categorie") ||
          (read("nouveautes")
            ? "Nouveautés"
            : read("univers")
              ? "Univers " + read("univers")
              : "La boutique")}
      </h1>
      <div className="worldTabs">
        <button
          aria-pressed={!!read("nouveautes")}
          onClick={() => {
            const next = new URLSearchParams(params);
            if (read("nouveautes")) next.delete("nouveautes");
            else {
              next.set("nouveautes", "1");
              next.delete("marque");
              next.delete("categorie");
            }
            set(next);
          }}
        >
          Nouveautés
        </button>
        {["", ...audiences].map((a) => (
          <button
            key={a}
            aria-pressed={read("univers") === a}
            onClick={() => update("univers", a)}
          >
            {a || "Tous"}
          </button>
        ))}
        <Link to={"/sur-mesure?" + params.toString()}>
          Produit introuvable ? →
        </Link>
      </div>
      <div className="filters">
        <label>
          <Search />
          <input
            aria-label="Rechercher"
            placeholder="Rechercher"
            value={read("q")}
            onChange={(e) => update("q", e.target.value)}
          />
        </label>
        {[availableBrands, availableCategories, families].map((list, i) => {
          const k = ["marque", "categorie", "gamme"][i];
          return (
            <select
              aria-label={k}
              key={k}
              value={read(k)}
              onChange={(e) => update(k, e.target.value)}
            >
              <option value="">
                {["Toutes les marques", "Catégories", "Toutes les gammes"][i]}
              </option>
              {list.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          );
        })}
        <select
          aria-label="Trier"
          value={read("tri")}
          onChange={(e) => update("tri", e.target.value)}
        >
          <option value="">Sélection</option>
          <option value="asc">Prix croissant</option>
          <option value="desc">Prix décroissant</option>
        </select>
        <label>
          Max {money(Number(read("maxXaf") || ceiling))}
          <input
            type="range"
            aria-valuetext={money(Number(read("maxXaf") || ceiling))}
            min="0"
            max={ceiling}
            value={read("maxXaf") || ceiling}
            onChange={(e) => update("maxXaf", e.target.value)}
          />
        </label>
        <button onClick={() => set({})}>Réinitialiser</button>
      </div>
      {read("marque") && (
        <div className="worldTabs brandTypes">
          {["", ...availableCategories].map((c) => (
            <button
              key={c}
              aria-pressed={c === read("categorie")}
              onClick={() => update("categorie", c)}
            >
              {c || "Tout"} ·{" "}
              {branded.filter((p) => !c || p.category === c).length}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite">
        {items.length} résultat{items.length !== 1 ? "s" : ""}
      </p>
      <Pagination key={params.toString()} items={items} scope="shopSize">
        {(slice) => <Grid items={slice} />}
      </Pagination>
    </Reveal>
  );
}
export function ProductPage() {
  const { id } = useParams(),
    p = find(id || "");
  if (!p) return <Missing />;
  return (
    <>
      <section className="wrap">
        <Details key={id} p={p} />
      </section>
      <Reveal>
        <h2>Pour compléter votre routine</h2>
        <Grid
          items={products
            .filter(
              (v) =>
                v !== p &&
                (audience(p) === "Mixte"
                  ? audience(v) !== "Enfants"
                  : suits(v, audience(p))),
            )
            .slice(0, 4)}
        />
      </Reveal>
    </>
  );
}
export function Favorites() {
  const { favorites } = useShop();
  return (
    <Reveal>
      <h1>Mes favoris</h1>
      {favorites.length ? (
        <Grid items={products.filter((p) => favorites.includes(p.id))} />
      ) : (
        <p>
          Utilisez le cœur pour enregistrer vos soins.{" "}
          <Link to="/boutique">Explorer la boutique →</Link>
        </p>
      )}
    </Reveal>
  );
}
export function Missing() {
  return (
    <Reveal>
      <h1>Page introuvable</h1>
      <Link className="pill" to="/">
        Retour à l’accueil
      </Link>
    </Reveal>
  );
}
