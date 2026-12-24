import { useState } from "react";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, Reveal } from "./Product";
import {
  find,
  inventory as products,
  byCategory,
  themes,
} from "../../models/catalog";
import { useShop } from "../../controllers/shop";
export function Visual({ index }: { index: number }) {
  return (
    <span
      aria-hidden
      className="visual"
      style={{
        backgroundPosition:
          (index % 3) * 50 + "% " + Math.floor(index / 3) * 50 + "%",
      }}
    />
  );
}
export function Pager({ move }: { move: (d: number) => void }) {
  return (
    <div className="pager">
      {[-1, 1].map((d) => (
        <button
          key={d}
          onClick={() => move(d)}
          aria-label={d < 0 ? "Reculer" : "Avancer"}
        >
          {d < 0 ? <ArrowLeft /> : <ArrowRight />}
        </button>
      ))}
    </div>
  );
}
export function Categories() {
  return (
    <Reveal>
      <div className="heading">
        <div>
          <h2>Explorer par catégorie</h2>
          <p>
            Du savon artisanal au sérum ciblé, choisissez le soin qui vous
            convient.
          </p>
        </div>
        <Pager
          move={(d) => {
            const el = document.getElementById("categories")!;
            el.scrollBy({
              left:
                d *
                (el.children[1].getBoundingClientRect().x -
                  el.children[0].getBoundingClientRect().x),
              behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
                ? "instant"
                : "smooth",
            });
          }}
        />
      </div>
      <div id="categories">
        {Object.entries(themes).map(([c, [index, text]]) => (
          <Link key={c} to={byCategory(c)}>
            <h3>
              {c}
              <ArrowRight />
            </h3>
            <p>{text}</p>
            <Visual index={index} />
          </Link>
        ))}
      </div>
    </Reveal>
  );
}
const stories = [
  ["Aloe vera", "Une texture gel pour hydrater le corps.", "aloe"],
  ["Céramides", "Un rituel doux pour la barrière cutanée.", "cerave-hydrating"],
  ["Niacinamide", "Une routine pour les peaux mixtes.", "ordinary-niacinamide"],
  ["Karité", "Une texture enveloppante pour les zones sèches.", "karite"],
];
export function Ingredients() {
  const [active, set] = useState(stories.findIndex((s) => find(s[2])));
  if (active < 0) return null;
  return (
    <Reveal className="ingredients">
      <h2>Ingrédients clés</h2>
      <p>Découvrez les ingrédients au cœur de nos soins.</p>
      <div className="panels">
        {stories.map(
          ([name, desc, id], i) =>
            find(id) && (
              <div
                key={id}
                className={
                  "story " +
                  (active === i ? "expanded " : "") +
                  (i === 2 ? "scene1" : "")
                }
                onMouseEnter={() => set(i)}
                onFocus={() => set(i)}
              >
                {i !== 2 && <Visual index={[6, 7, 0, 4][i]} />}
                <button
                  aria-label={name}
                  aria-expanded={active === i}
                  onClick={() => set(i)}
                >
                  0{i + 1}
                </button>
                <div>
                  <h2>{name}</h2>
                  <p>{desc}</p>
                  <Link className="pill" to={"/produit/" + id}>
                    Découvrir
                  </Link>
                </div>
              </div>
            ),
        )}
      </div>
    </Reveal>
  );
}
export function Morning() {
  const [current, set] = useState(0),
    { open } = useShop();
  const picks = [products[9], products[2], products[6]].filter(
    (p) => !p.hidden,
  );
  if (!picks.length) return null;
  return (
    <Reveal className="center morning">
      <h2>La routine du matin</h2>
      <p>Nettoyer, appliquer un sérum et protéger sa peau.</p>
      <div className="split">
        <div className="shelf">
          <Visual index={8} />
          {picks.map((p, i) => (
            <button
              className="icon"
              aria-label={p.name}
              aria-pressed={current === i}
              style={{
                left: [21, 51, 78][i] + "%",
                top: [60, 32, 65][i] + "%",
              }}
              key={p.id}
              onMouseEnter={() => set(i)}
              onClick={() => {
                set(i);
                open(p);
              }}
            >
              <Plus />
            </button>
          ))}
        </div>
        <div className="duo">
          <div className="grid">
            {[0, 1].slice(0, picks.length).map((d) => (
              <Card
                key={picks[(current + d) % picks.length].id}
                p={picks[(current + d) % picks.length]}
              />
            ))}
          </div>
          <Pager
            move={(d) => set((current + d + picks.length) % picks.length)}
          />
        </div>
      </div>
    </Reveal>
  );
}
