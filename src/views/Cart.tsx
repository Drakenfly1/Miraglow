import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ShoppingBag, ArrowLeft, Trash2, Copy, Download } from "lucide-react";
import { label as variantLabel } from "../models/variants";
import { changes } from "../models/catalog";
import { useShop } from "../controllers/shop";
import { Pack, Quantity } from "./components/Product";
import { Checkout } from "./components/Checkout";
import { Quote } from "./components/Quote";
export default function Cart() {
  const { lines, total, change, clearBag, count, money } = useShop();
  const [copied, set] = useState(false);
  const summary = [
    "Miraglow · Demande de disponibilité",
    ...lines.map(
      ({ product: p, qty }) =>
        qty +
        " × " +
        p.brand +
        " " +
        p.name +
        " (" +
        variantLabel(p) +
        ") — " +
        money(p.price * qty),
    ),
    "Total hors livraison : " + money(total),
  ].join("\n");
  const email = import.meta.env.VITE_ORDER_EMAIL;
  return (
    <section className="wrap basket">
      <div className="basketHead">
        <h1>
          Mon panier <small>{count}</small>
        </h1>
        {count > 0 && (
          <button
            onClick={() => {
              clearBag();
              set(false);
            }}
          >
            <Trash2 /> Vider le panier
          </button>
        )}
      </div>
      {!lines.length ? (
        <div className="emptyBag">
          <ShoppingBag />
          <h2>Votre panier est vide</h2>
          <Link className="pill dark" to="/boutique">
            Découvrir la boutique
          </Link>
        </div>
      ) : (
        <div className="basketGrid">
          <div>
            {lines.map(({ product: p, qty, key }) => (
              <motion.div layout key={key} className="line">
                <Pack p={p} />
                <div>
                  <Link to={"/produit/" + p.id}>
                    {p.brand} · {p.name}
                  </Link>
                  <small>{variantLabel(p)}</small>
                  <Quantity
                    qty={qty}
                    change={(d) => {
                      set(false);
                      change(key, d);
                    }}
                  />
                </div>
                <b>{money(p.price * qty)}</b>
                <button
                  aria-label={"Retirer " + p.name}
                  onClick={() => {
                    set(false);
                    change(key, -qty);
                  }}
                >
                  <Trash2 />
                </button>
              </motion.div>
            ))}
            <Link to="/boutique" className="pill">
              <ArrowLeft />
              Continuer mes achats
            </Link>
          </div>
          <aside>
            <h2>Récapitulatif</h2>
            <p className="heading">
              Livraison <span>À convenir</span>
            </p>
            <h3 className="heading">
              Total <span>{money(total)}</span>
            </h3>
            <Checkout key={summary} summary={summary} />
            {!lines.some((l) => changes[l.product.id]) && (
              <Quote summary={summary} key={"quote" + summary} />
            )}
            <div className="row">
              {email && (
                <a
                  className="pill dark"
                  href={
                    "mailto:" +
                    email +
                    "?subject=Miraglow&body=" +
                    encodeURIComponent(summary)
                  }
                >
                  Demander un devis
                </a>
              )}
              {navigator.clipboard && (
                <button
                  className="pill"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(summary);
                      set(true);
                    } catch {
                      window.prompt("Copiez votre sélection", summary);
                    }
                  }}
                >
                  <Copy />
                  {copied ? "Copié" : "Copier"}
                </button>
              )}
              <a
                className="pill"
                download="miraglow.txt"
                href={
                  "data:text/plain;charset=utf-8," + encodeURIComponent(summary)
                }
              >
                <Download />
                Télécharger
              </a>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
}
