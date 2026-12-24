import { useState } from "react";
import { Link } from "react-router-dom";
import { Pause, Play, Leaf, Gift, Sparkles } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { inventory } from "../../models/catalog";
import { useShop } from "../../controllers/shop";
import { Reveal } from "./Product";
import { Visual } from "./Stories";

export function GlowEdit() {
  const { open, money } = useShop();
  const reduced = useReducedMotion();
  const [playing, play] = useState(!reduced);
  return (
    <>
      <div className="benefits">
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i}>
            <Leaf /> Soins artisanaux <Gift /> Coffrets sur mesure <Sparkles />{" "}
            Rituels personnalisés
          </span>
        ))}
      </div>
      <Reveal className="glowEdit">
        <h2>La sélection Miraglow</h2>
        <div className="tiles">
          <Link to="/boutique">
            <strong>Nos essentiels beauté</strong>
          </Link>
          {[0, 1, 3, 4].map((id, i) => {
            const p = inventory[id];
            if (p.hidden)
              return (
                <Link key={id} to="/boutique">
                  <Visual index={i} />
                  <strong>Explorer les soins</strong>
                </Link>
              );
            return (
              <button key={id} onClick={() => open(p)}>
                <span
                  className="visual"
                  style={{
                    backgroundImage: "url(/campaign.webp)",
                    backgroundPosition:
                      (id % 3) * 50 + "% " + Math.floor(id / 3) * 50 + "%",
                  }}
                />
                <strong>
                  {p.name}
                  <small>{money(p.price)}</small>
                  <em>Voir le produit</em>
                </strong>
              </button>
            );
          })}
          <button
            aria-label="Lire le rituel"
            onClick={() => {
              play(true);
              document
                .getElementById("daily")
                ?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
            }}
          >
            <Play />
          </button>
        </div>
      </Reveal>
      <section id="daily" className="daily" data-playing={playing}>
        <div />
        <div />
        <button
          aria-label={playing ? "Pause" : "Lecture"}
          onClick={() => play(!playing)}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <h2>Votre rituel d’éclat</h2>
        <p>
          Du nettoyage à l’hydratation, trois gestes pour prendre soin de votre
          peau.
        </p>
        <a className="pill" href="#routine">
          Découvrir le rituel
        </a>
      </section>
    </>
  );
}
