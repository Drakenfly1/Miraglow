import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Eye,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
} from "lucide-react";
import { type Product, byBrand, money } from "../../models/catalog";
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
  return (
    <span
      role="img"
      aria-label={p.brand + " " + p.name}
      className="pack"
      style={{
        backgroundPosition:
          (p.tile % 3) * 50 + "% " + Math.floor(p.tile / 3) * 50 + "%",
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
export function Card({
  p,
  choose,
}: {
  p: Product;
  choose?: (p: Product) => void;
}) {
  const { open, add } = useShop();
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
        <div className="photo">
          <Pack p={p} />
        </div>
        <small>{p.brand}</small>
        <h3>{p.name}</h3>
        <b>{money(p.price)}</b>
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
        aria-label={"Ajouter " + p.name}
        onClick={() => (choose ? choose(p) : add([p]))}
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
  p,
  preview = false,
}: {
  p: Product;
  preview?: boolean;
}) {
  const [qty, set] = useState(1);
  const { add } = useShop();
  return (
    <div className="details split">
      <div className="photo">
        <Pack p={p} />
        <Favorite p={p} />
      </div>
      <div className="panel">
        <Link to={byBrand(p.brand)}>
          {p.brand} <ArrowUpRight />
        </Link>
        <h2>{p.name}</h2>
        <b>
          {money(p.price)} · {p.size}
        </b>
        <p>{p.description}</p>
        <div className="row">
          <Quantity qty={qty} change={(d) => set(qty + d)} />
          <button className="pill" onClick={() => add([p], qty)}>
            <ShoppingBag />
            Ajouter au panier
          </button>
        </div>
        <p className="note">
          Illustration générée. Prix indicatif, disponibilité à confirmer.
        </p>
        {preview && (
          <Link to={"/produit/" + p.id}>Voir la fiche complète →</Link>
        )}
      </div>
    </div>
  );
}
