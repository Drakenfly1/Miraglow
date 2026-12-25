import { audiences } from "../models/extension";
import { Subscribe } from "./components/Showcase";
import { currencies, isCurrency, rates } from "../models/currency";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll } from "motion/react";
import {
  ShoppingBag,
  Heart,
  UserRound,
  Search,
  X,
  Menu,
  ChevronDown,
  ArrowUp,
  ArrowUpRight,
  Sparkle,
} from "lucide-react";
import {
  products,
  categories,
  labels,
  match,
  brands,
  byBrand,
  byCategory,
} from "../models/catalog";
import { useShop } from "../controllers/shop";
import { Details, Pack } from "./components/Product";
export function Logo() {
  return (
    <Link to="/" className="logo" aria-label="Miraglow">
      Mira<em>glow</em>
      <Sparkle fill="currentColor" />
    </Link>
  );
}
const links = [
  ["/", "Accueil"],
  ["/boutique", "Boutique"],
  ["/marques", "Marques"],
  ["/routine", "Routines"],
  ["/coffret", "Coffret"],
];
export function Header() {
  const { open, count, currency, choice, setCurrency } = useShop(),
    { scrollYProgress } = useScroll();
  const [menu, set] = useState(""),
    [up, show] = useState(false);
  const currencyPicker = (
    <label className="currency">
      {currency}
      <ChevronDown aria-hidden="true" />
      <select
        aria-label="Devise"
        value={choice}

        onChange={(event) => {
          const value = event.target.value;
          if (value === "auto" || isCurrency(value)) setCurrency(value);
        }}
      >
        <option value="auto">Automatique</option>
        {currencies.map((code) => (
          <option key={code} value={code}>
            {code === "EUR" ? "EUR (€)" : code === "DOL" ? "DOL ($)" : code}
          </option>
        ))}
      </select>
    </label>
  );
  const loc = useLocation();
  useEffect(() => {
    if (menu !== "mobile") return;
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Element && !e.target.closest("header")) set("");
    };
    const desktop = matchMedia("(min-width: 931px)");
    const close = () => set("");
    document.addEventListener("pointerdown", outside);
    desktop.addEventListener("change", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      desktop.removeEventListener("change", close);
    };
  }, [menu]);
  useEffect(() => {
    set("");
    open(null);
  }, [loc, open]);
  useEffect(() => {
    const scroll = () => show(scrollY > 600);
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  return (
    <header
      onMouseLeave={() => {
        if (menu !== "mobile") set("");
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") set("");
      }}
    >
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} />
      <div className="bar wrap">
        <button
          aria-label="Menu"
          aria-expanded={menu === "mobile"}
          className="mobile icon"
          onClick={() => set(menu ? "" : "mobile")}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <Logo />
        <nav>
          {links.map(([to, t], i) => (
            <NavLink
              key={to}
              to={to}
              onMouseEnter={() => set(i === 1 || i === 2 ? t : "")}
              onFocus={() => set(i === 1 || i === 2 ? t : "")}
            >
              {t}
              {(i === 1 || i === 2) && <ChevronDown />}
            </NavLink>
          ))}
        </nav>
        <div className="tools" onMouseEnter={() => set("")}>
          {currencyPicker}
          <button
            className="icon"
            aria-label="Recherche"
            onClick={() => {
              set("");
              open("recherche");
            }}
          >
            <Search />
          </button>
          <Link className="icon" aria-label="Favoris" to="/favoris">
            <Heart />
          </Link>
          <button
            className="icon account"
            aria-label="Profil"
            onClick={() => open("profil")}
          >
            <UserRound />
          </button>
          <Link className="icon" aria-label="Panier" to="/panier">
            <ShoppingBag />
            {count > 0 && <sup>{count}</sup>}
          </Link>
        </div>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.div
            key={menu}
            className="mega"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest("a,button")) set("");
            }}
          >
            {menu === "mobile" ? (
              <div className="mobileLinks">
                <Link to="/">Accueil</Link>
                <details name="sections">
                  <summary>
                    Boutique <ChevronDown />
                  </summary>
                  <Link to="/boutique">Toute la boutique</Link>
                  <div className="mobileAudiences">
                    {audiences.map((a) => (
                      <Link key={a} to={"/boutique?univers=" + a}>
                        {a}
                      </Link>
                    ))}
                  </div>
                  <Link to="/boutique?gamme=Parapharmacie">
                    Toute la parapharmacie
                  </Link>
                  <div className="mobileIndex">
                    {categories.map((c) => (
                      <Link key={c} to={byCategory(c)}>
                        {c}
                      </Link>
                    ))}
                  </div>
                </details>
                <details name="sections">
                  <summary>
                    Marques <ChevronDown />
                  </summary>
                  <Link to="/marques">Toutes les marques</Link>
                  <div className="mobileIndex">
                    {[...brands]
                      .sort((a, b) => a.localeCompare(b, "fr"))
                      .map((b) => (
                        <Link key={b} to={byBrand(b)}>
                          {b}
                        </Link>
                      ))}
                  </div>
                </details>
                {links.slice(3).map(([to, t]) => (
                  <Link key={to} to={to}>
                    {t}
                  </Link>
                ))}
                <Link to="/sur-mesure">
                  Recherche sur mesure <ArrowUpRight />
                </Link>
                <div className="mobileShortcuts">
                  <Link to="/favoris">
                    <Heart />
                    Favoris
                  </Link>
                  <button onClick={() => open("profil")}>
                    <UserRound />
                    Mon profil
                  </button>
                  {currencyPicker}
                </div>
              </div>
            ) : menu === "Marques" ? (
              <div className="wrap brandMenu">
                <div className="brandIndex">
                  <b>Nos marques</b>
                  {[...brands]
                    .sort((a, b) => a.localeCompare(b, "fr"))
                    .map((b) => (
                      <Link key={b} to={byBrand(b)} title={b}>
                        {b}
                      </Link>
                    ))}
                </div>
                <div className="brandPicks">
                  {["cerave-foaming", "dior-sauvage", "narta-invisible"]
                    .map((id) => products.find((p) => p.id === id))
                    .map(
                      (p) =>
                        p && (
                          <Link
                            key={p.id}
                            to={
                              p.category === "Déodorants"
                                ? byCategory(p.category)
                                : byBrand(p.brand)
                            }
                          >
                            <div>
                              <Pack p={p} />
                            </div>
                            <strong>
                              {p.category === "Déodorants"
                                ? p.category
                                : p.brand === "Dior"
                                  ? "Parfums Dior"
                                  : p.brand}
                            </strong>
                            <ArrowUpRight />
                          </Link>
                        ),
                    )}
                </div>
              </div>
            ) : (
              <div className="wrap">
                <div>
                  <b>Univers</b>
                  {audiences.map((a) => (
                    <Link key={a} to={"/boutique?univers=" + a}>
                      {a}
                    </Link>
                  ))}
                  <Link to="/sur-mesure">Recherche sur mesure</Link>
                  <b>Par catégorie</b>
                  <Link to="/boutique?gamme=Parapharmacie">
                    Toute la parapharmacie
                  </Link>
                  {categories.map((c) => (
                    <Link key={c} to={byCategory(c)}>
                      {c}
                    </Link>
                  ))}
                </div>
                <div>
                  <b>Par marque</b>
                  {brands.map((c) => (
                    <Link key={c} to={byBrand(c)}>
                      {c}
                    </Link>
                  ))}
                </div>
                <Link className="scene2" to="/boutique">
                  <span className="pill">
                    Tout voir <ArrowUpRight />
                  </span>
                </Link>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {up && (
        <button
          className="icon"
          id="up"
          aria-label="Retour en haut"
          onClick={() =>
            scrollTo({
              top: 0,
              behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <ArrowUp />
        </button>
      )}
    </header>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="footerJoin">
          <h2>La lettre Miraglow</h2>
          <Subscribe />
        </div>
        <div className="directory">
          <div>
            <strong>Accès rapide</strong>
            {links.map(([to, t]) => (
              <Link key={to} to={to}>
                {t}
              </Link>
            ))}
          </div>
          <div>
            <strong>Nos soins</strong>
            {[
              "Nettoyants",
              "Sérums",
              "Hydratants",
              "Solaires",
              "Maquillage",
            ].map((c) => (
              <Link key={c} to={byCategory(c)}>
                {c}
              </Link>
            ))}
          </div>
          <div>
            <strong>Nos marques</strong>
            {labels.slice(0, 5).map((b) => (
              <Link key={b} to={byBrand(b)}>
                {b}
              </Link>
            ))}
          </div>
          <div>
            <strong>Mon espace</strong>
            <Link to="/favoris">Mes favoris</Link>
            <Link to="/admin">Administration</Link>
            <Link to="/coffret">Mon coffret</Link>
            <Link to="/sur-mesure">Recherche sur mesure</Link>
            <Link to="/routine">Ma routine</Link>
          </div>
        </div>
        <p>Taux indicatifs · 1 $ ≈ {rates.DOL} XAF · 1 € = 655,957 XAF.</p>
        <Logo />
      </div>
    </footer>
  );
}
function SearchPanel() {
  const [q, set] = useState("");
  return (
    <>
      <h2>Rechercher</h2>
      <input
        type="search"
        autoFocus
        value={q}
        onChange={(e) => set(e.target.value)}
        placeholder="Marque, produit, ingrédient…"
      />
      {match(q).map((p) => (
        <Link key={p.id} className="line" to={"/produit/" + p.id}>
          <Pack p={p} />
          {p.brand} · {p.name}
          <ArrowUpRight />
        </Link>
      ))}
      {!match(q).length && (
        <Link className="pill" to={"/sur-mesure?q=" + encodeURIComponent(q)}>
          Confier ma recherche à Miraglow →
        </Link>
      )}
    </>
  );
}
export function Modal() {
  const { panel, open, profile, setProfile } = useShop();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (panel) ref.current?.showModal();
  }, [panel]);
  if (!panel) return null;
  return (
    <dialog
      key={typeof panel === "string" ? panel : panel.id}
      className={typeof panel === "object" ? "wide" : ""}
      aria-label={typeof panel === "string" ? panel : panel.name}
      ref={ref}
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === ref.current) open(null);
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
      >
        <button
          className="icon close"
          aria-label="Fermer"
          onClick={() => open(null)}
        >
          <X />
        </button>
        {typeof panel === "object" ? (
          <Details p={panel} preview />
        ) : panel === "recherche" ? (
          <SearchPanel />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setProfile(
                String(new FormData(e.currentTarget).get("name")).trim(),
              );
              open(null);
            }}
          >
            <h2>Bonjour {profile}</h2>
            <p>Profil enregistré uniquement sur cet appareil.</p>
            <input
              name="name"
              defaultValue={profile}
              placeholder="Votre prénom"
              maxLength={45}
            />
            <button className="pill">Enregistrer</button>
          </form>
        )}
      </motion.div>
    </dialog>
  );
}
