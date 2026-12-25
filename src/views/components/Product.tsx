import { whatsapp } from "../../models/office";
import { formats, variant, label } from "../../models/variants";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Eye,
  Leaf,
  Star,
  ShieldCheck,
  MessageCircle,
  Truck,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { type Product, byBrand, themes } from "../../models/catalog";
import { useShop } from "../../controllers/shop";
export function Reveal({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <motion.section
      id={id}
      className={"wrap " + className}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -4%" }}
      transition={{ duration: 0.55, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
}
export function Pack({ p }: { p: Product }) {
  if (p.image)
    return <img className="pack customPack" alt={p.name} src={p.image} />;
  if (p.tile >= 36 && p.tile < 45)
    return (
      <span
        role="img"
        aria-label={p.brand + " " + p.name}
        className="pack lipstick"
        style={{
          backgroundPosition:
            (p.tile % 2) * 100 + "% " + (p.tile >= 38 ? 100 : 0) + "%",
        }}
      />
    );
  return (
    <span
      role="img"
      aria-label={p.brand + " " + p.name}
      className="pack"
      style={{
        backgroundImage:
          "url(/" +
          [
            "products",
            "dermo",
            "artisan",
            "pharma",
            "lips",
            "daily",
            "selection",
            "parfums",
          ][Math.floor(p.tile / 9)] +
          ".webp)",
        backgroundPosition:
          (p.tile % 3) * 50 + "% " + Math.floor((p.tile % 9) / 3) * 50 + "%",
      }}
    />
  );
}
function Favorite({ p }: { p: Product }) {
  const { favorites, toggle } = useShop();
  const loved = favorites.includes(p.id);
  return (
    <motion.button
      className="icon like"
      aria-label={"Favori " + p.name}
      aria-pressed={loved}
      onClick={() => toggle(p.id)}
      whileTap={{ scale: 0.78 }}
    >
      <Heart fill={loved ? "currentColor" : "none"} />
    </motion.button>
  );
}
function Lifestyle({ p }: { p: Product }) {
  const i = p.tile < 9 ? p.tile : themes[p.category][0];
  return (
    <span
      aria-hidden
      className="lifestyle"
      style={{
        backgroundImage:
          p.tile < 9 ? "url(/campaign.webp)" : "url(/editorial.webp)",
        backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
      }}
    />
  );
}
export function Card({
  p,
  choose,
}: {
  p: Product;
  choose?: (p: Product) => void;
}) {
  const { open, add, money } = useShop();
  return (
    <motion.article
      className="card"
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
    >
      <Link to={"/produit/" + p.id}>
        <div className={"photo tone" + p.tile}>
          <Pack p={p} />
          {!p.image && p.tile < 9 && <Lifestyle p={p} />}
          <span className="discover">Voir le produit</span>
        </div>
        <span className="flags">
          {p.stock === 0 && <span>Épuisé</span>}
          {p.badge ? (
            <span>{p.badge}</span>
          ) : (
            p.previousPrice && <span>Promo</span>
          )}
          {p.fresh && <span className="fresh">Nouveau</span>}
        </span>
        <div className="cardText">
          <small>
            {p.brand} · {p.category}
          </small>
          <h3>{p.name}</h3>
          <span className="variantHint">
            {formats(p)
              .map((f) => f.size)
              .join(" · ")}
            {p.colors?.length
              ? " • " +
                (p.colors.length === 1
                  ? p.colors[0]
                  : p.colors.length + " coloris")
              : ""}
          </span>
          <b>
            {p.formats?.length ? "Dès " : ""}
            {money(Math.min(...formats(p).map((f) => f.price)))}{" "}
            {!p.formats?.length && p.previousPrice && (
              <del>{money(p.previousPrice)}</del>
            )}
          </b>
        </div>
      </Link>
      <Favorite p={p} />
      <button
        aria-label={"Aperçu " + p.name}
        className="icon quick"
        onClick={() => open(p)}
      >
        <Eye />
      </button>
      <motion.button
        whileTap={{ scale: 0.85 }}
        className="icon plus"
        disabled={p.stock === 0}
        aria-label={"Ajouter " + p.name}
        onClick={() =>
          choose
            ? choose(p)
            : p.formats?.length || p.colors?.length
              ? open(p)
              : add([p])
        }
      >
        <Plus />
      </motion.button>
    </motion.article>
  );
}
export function Grid({
  items,
  choose,
}: {
  items: Product[];
  choose?: (p: Product) => void;
}) {
  return (
    <div className="grid">
      {items.map((p) => (
        <Card key={p.id} p={p} choose={choose} />
      ))}
    </div>
  );
}
export function Quantity({
  qty,
  change,
}: {
  qty: number;
  change: (delta: number) => void;
}) {
  return (
    <div className="quantity">
      <button
        aria-label="Diminuer"
        disabled={qty <= 1}
        onClick={() => change(-1)}
      >
        <Minus />
      </button>
      {qty}
      <button
        aria-label="Augmenter"
        disabled={qty >= 99}
        onClick={() => change(1)}
      >
        <Plus />
      </button>
    </div>
  );
}
export function Details({
  p: base,
  featured = false,
  preview = false,
}: {
  p: Product;
  featured?: boolean;
  preview?: boolean;
}) {
  const [size, pick] = useState(base.size),
    [color, tint] = useState(base.colors?.[0]);
  const p = variant(base, size, color) ?? variant(base)!;
  const [qty, set] = useState(1);
  const { add, money } = useShop();
  const purchase = useRef<HTMLDivElement>(null);
  const [sticky, show] = useState(false);
  useEffect(() => {
    if (preview || featured) return;
    function update() {
      show((purchase.current?.getBoundingClientRect().bottom ?? Infinity) < 70);
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, [preview, featured]);
  const buy = (
    <>
      <Quantity qty={qty} change={(d) => set(qty + d)} />
      <button
        className="pill"
        disabled={p.stock === 0}
        onClick={() => add([p], qty)}
      >
        <ShoppingBag />
        {p.stock === 0 ? "Épuisé" : "Ajouter au panier"}
      </button>
    </>
  );
  return (
    <>
      <div className="details split">
        <div className={preview ? "previewPack" : "gallery"}>
          <div className={"photo tone" + p.tile}>
            <Pack p={p} />
          </div>
          {!preview && (
            <>
              <Lifestyle p={p} />
              <span className="still">
                <Pack p={p} />
              </span>
              <div className="detailCrop">
                <Pack p={p} />
              </div>
            </>
          )}
          <Favorite p={p} />
        </div>
        <div className="panel">
          <Link to={byBrand(p.brand)}>
            {p.brand} <ArrowUpRight />
          </Link>
          <h2>{p.name}</h2>
          {p.badge && <span className="promoTag">{p.badge}</span>}
          <b>
            {money(p.price)}{" "}
            {p.previousPrice && <del>{money(p.previousPrice)}</del>} · {p.size}
          </b>
          <p>{p.description}</p>
          <div className="variantOptions">
            <strong>Format</strong>
            <div>
              {formats(base).map((f) => (
                <button
                  key={f.size}
                  aria-pressed={p.size === f.size}
                  onClick={() => pick(f.size)}
                >
                  {f.size}
                </button>
              ))}
            </div>
            {base.colors?.length ? (
              <>
                <strong>Coloris</strong>
                <div>
                  {base.colors.map((c) => (
                    <button
                      key={c}
                      aria-pressed={p.color === c}
                      onClick={() => tint(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </>
            ) : null}
          </div>
          <div className="row" ref={purchase}>
            {buy}
          </div>
          {!preview && !featured && (
            <div className="purchaseInfo">
              {p.stock !== 0 && (
                <div className="purchaseTotal" aria-live="polite">
                  <span>
                    Sous-total · {qty} × {label(p)}
                  </span>
                  <strong>{money(qty * p.price)}</strong>
                </div>
              )}
              <div>
                <Truck />
                <span>
                  <b>Livraison</b>Les frais et le délai sont à confirmer avec
                  Miraglow selon votre adresse.
                </span>
              </div>
              <a
                target="_blank"
                rel="noreferrer"
                href={whatsapp(
                  "Bonjour Miraglow, j’ai une question sur " +
                    p.brand +
                    " " +
                    p.name +
                    " (" +
                    label(p) +
                    ").",
                )}
              >
                <MessageCircle />
                <span>
                  <b>Une question sur ce produit ?</b>Écrire sur WhatsApp
                </span>
                <ArrowUpRight />
              </a>
            </div>
          )}
          {(preview || featured) && (
            <Link className="pill" to={"/produit/" + p.id}>
              Voir la fiche complète →
            </Link>
          )}
        </div>
      </div>

      {!preview && !featured && <ProductInfo p={p} />}
      {sticky && (
        <motion.div
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          className="stickyBuy"
        >
          <div className="wrap">
            <Pack p={p} />
            <strong>
              {p.name}
              <br />
              {money(p.price)}
            </strong>
            <span>{label(p)}</span>
            {buy}
          </div>
        </motion.div>
      )}
    </>
  );
}
function ProductInfo({ p }: { p: Product }) {
  const [tab, set] = useState(0);
  const [note, save] = useState(
    () => localStorage.getItem("miraglow:note:" + p.id) || "",
  );
  const [writing, edit] = useState(false);
  const icons = [Leaf, ShieldCheck, Star, MessageCircle];
  return (
    <div className="productInfo">
      <div className="infoTabs">
        {["Description", "Conseils", "Ingrédients clés", "Mon avis"].map(
          (t, i) => {
            const Icon = icons[i];
            return (
              <button key={t} aria-pressed={tab === i} onClick={() => set(i)}>
                <Icon />
                {t}
              </button>
            );
          },
        )}
      </div>
      <motion.div
        key={tab}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {tab === 0 && (
          <>
            <h3>
              {p.brand} · {p.name}
            </h3>
            <p>{p.description}</p>
          </>
        )}
        {tab === 1 && (
          <>
            <h3>Avant utilisation</h3>
            <p>
              Respectez les indications du fabricant. Testez le soin sur une
              petite zone avant la première utilisation. En cas d’irritation,
              arrêtez l’utilisation.
            </p>
            {p.category === "Exfoliants" || p.id === "cerave-sa" ? (
              <p>
                Évitez d’associer plusieurs exfoliants et protégez votre peau du
                soleil.
              </p>
            ) : null}
          </>
        )}
        {tab === 2 && (
          <>
            <div className="row">
              {p.actives.split(", ").map((a) => (
                <b key={a}>
                  <Leaf /> {a}
                </b>
              ))}
            </div>
            <p>
              Liste indicative. Vérifiez la composition complète sur l’emballage
              avant usage.
            </p>
          </>
        )}
        {tab === 3 && (
          <>
            <p>{note || "Aucun avis personnel pour le moment."}</p>
            <small>Votre avis reste sur cet appareil.</small>
            {writing ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const value = String(
                    new FormData(e.currentTarget).get("note"),
                  ).trim();
                  localStorage.setItem("miraglow:note:" + p.id, value);
                  save(value);
                  edit(false);
                }}
              >
                <textarea
                  name="note"
                  aria-label="Mon avis"
                  defaultValue={note}
                  maxLength={600}
                />
                <button className="pill dark">Enregistrer</button>
              </form>
            ) : (
              <button className="pill dark" onClick={() => edit(true)}>
                {note ? "Modifier" : "Écrire un avis"}
              </button>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
}
