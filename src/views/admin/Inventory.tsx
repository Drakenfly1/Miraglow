import { audiences, suits } from "../../models/extension";
import { Pagination } from "../components/Pagination";
import { useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  Search,
  Pencil,
  PackageSearch,
} from "lucide-react";
import {
  inventory as products,
  allCategories as categories,
  normalize,
} from "../../models/catalog";
import { formatPrice } from "../../models/currency";
import { read, save } from "../../models/office";
import { Pack } from "../components/Product";

const initial = { grid: true, columns: 4, stock: true, category: true };
export function Inventory() {
  const [prefs, set] = useState(() => read("layout", initial));
  function update(p: Partial<typeof initial>) {
    const next = { ...prefs, ...p };
    set(next);
    save("layout", next);
  }
  const [query, search] = useState(""),
    [target, setTarget] = useState(""),
    [category, filter] = useState(""),
    [state, chooseState] = useState(""),
    [sort, order] = useState(""),
    [config, toggle] = useState(false);
  const list = products.filter(
    (p) =>
      suits(p, target) &&
      (!state ||
        (state === "hidden" && p.hidden) ||
        (state === "visible" && !p.hidden) ||
        (state === "empty" && p.stock === 0) ||
        (state === "promo" && (p.badge || p.previousPrice))) &&
      (!category || category === p.category) &&
      normalize([p.name, p.brand, p.category].join(" ")).includes(
        normalize(query),
      ),
  );
  if (sort === "nom") list.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  if (sort === "prix") list.sort((a, b) => a.price - b.price);
  if (sort === "stock")
    list.sort((a, b) => (a.stock ?? Infinity) - (b.stock ?? Infinity));
  if (sort === "récent") list.reverse();
  return (
    <section className="inventory">
      <div className="invHead">
        <div className="invSearch">
          <Search />
          <input
            type="search"
            aria-label="Rechercher un produit"
            placeholder="Produit ou marque"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </div>
        <select
          aria-label="Univers"
          value={target}
          onChange={(e) => setTarget(e.target.value)}
        >
          <option value="">Tous les univers</option>
          {audiences.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select
          aria-label="Catégorie"
          value={category}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">Toutes les catégories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Trier"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option value="">Ordre du catalogue</option>
          <option value="récent">Derniers ajouts</option>
          <option value="nom">Nom A – Z</option>
          <option value="prix">Prix croissant</option>
          <option value="stock">Stock faible</option>
        </select>
        <select
          aria-label="Statut"
          value={state}
          onChange={(e) => chooseState(e.target.value)}
        >
          <option value="">Tous les statuts</option>
          <option value="visible">En ligne</option>
          <option value="hidden">Désactivés</option>
          <option value="empty">Rupture de stock</option>
          <option value="promo">Promotions</option>
        </select>
        <div className="invViews">
          <button
            aria-label="Grille"
            title="Grille"
            aria-pressed={prefs.grid}
            onClick={() => update({ grid: true })}
          >
            <LayoutGrid />
          </button>
          <button
            aria-label="Liste"
            title="Liste"
            aria-pressed={!prefs.grid}
            onClick={() => update({ grid: false })}
          >
            <List />
          </button>
          <button
            aria-label="Personnaliser"
            title="Personnaliser"
            aria-expanded={config}
            onClick={() => toggle(!config)}
          >
            <SlidersHorizontal />
          </button>
        </div>
      </div>
      {config && (
        <div className="invPrefs">
          {prefs.grid && (
            <label>
              Colonnes · {prefs.columns}
              <input
                type="range"
                min="2"
                max="6"
                value={prefs.columns}
                onChange={(e) => update({ columns: +e.target.value })}
              />
            </label>
          )}
          <label>
            <input
              type="checkbox"
              checked={prefs.category}
              onChange={(e) => update({ category: e.target.checked })}
            />{" "}
            Catégorie
          </label>
          <label>
            <input
              type="checkbox"
              checked={prefs.stock}
              onChange={(e) => update({ stock: e.target.checked })}
            />{" "}
            Stock
          </label>
          <button onClick={() => update(initial)}>Réinitialiser</button>
        </div>
      )}
      <div className="invCount" aria-live="polite">
        {list.length} produit{list.length !== 1 ? "s" : ""}
      </div>
      {!list.length && (
        <div className="empty">
          <PackageSearch />
          <p>Aucun produit trouvé.</p>
          <button
            onClick={() => {
              setTarget("");
              filter("");
              chooseState("");
              search("");
            }}
          >
            Effacer les filtres
          </button>
        </div>
      )}
      <Pagination
        key={JSON.stringify([query, target, category, state, sort])}
        items={list}
        scope="adminSize"
      >
        {(slice) => (
          <div
            className={prefs.grid ? "invGrid" : "invList"}
            style={{ "--cols": prefs.columns } as CSSProperties}
          >
            {slice.map((p) => (
              <Link
                className="invItem"
                to={"/dashboard/catalogue/" + p.id}
                key={p.id}
              >
                <div className="invImage">
                  <Pack p={p} />
                </div>
                <div className="invName">
                  <small>
                    {p.brand}
                    {prefs.category && " · " + p.category}
                  </small>
                  <strong>{p.name}</strong>
                  {p.hidden && <small className="hiddenTag">Désactivé</small>}
                  {p.badge && <small className="promoTag">{p.badge}</small>}
                </div>
                <div className="invPrice">
                  {formatPrice(p.price, "XAF")}{" "}
                  {p.previousPrice && (
                    <del>{formatPrice(p.previousPrice, "XAF")}</del>
                  )}
                </div>
                {prefs.stock && (
                  <span
                    className="invStock"
                    data-low={(p.stock ?? Infinity) < 5}
                  >
                    {p.stock === undefined
                      ? "Stock non suivi"
                      : p.stock === 0
                        ? "Épuisé"
                        : p.stock + " en stock"}
                  </span>
                )}
                <span className="invEdit">
                  <Pencil />
                </span>
              </Link>
            ))}
          </div>
        )}
      </Pagination>
    </section>
  );
}
