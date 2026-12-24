import { formats, variant } from "../models/variants";
import { Universes, Bespoke } from "./components/Universes";
import { GlowEdit } from "./components/GlowEdit";
import { Showcase } from "./components/Showcase";
import { Brand } from "./components/Brand";
import { Ingredients, Morning, Categories, Visual } from "./components/Stories";
import { labels, themes } from "../models/catalog";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, Pause, Play, Check, X } from "lucide-react";
import { Holiday, GiftPacks } from "./components/Holiday";
import { inventory, products, byBrand, type Product } from "../models/catalog";
import { useShop } from "../controllers/shop";
import { Card, Grid, Pack, Reveal } from "./components/Product";
const slides = [
  [
    "Toutes les peaux,",
    "mille éclats.",
    "Des soins choisis pour les peaux noires et métissées.",
    "Découvrir les soins",
    "/boutique",
  ],
  [
    "Un rituel,",
    "votre rythme.",
    "Trois gestes pour prendre soin de votre peau.",
    "Créer ma routine",
    "/routine",
  ],
  [
    "Votre beauté,",
    "vos nuances.",
    "Découvrez les marques de la sélection Miraglow.",
    "Voir les marques",
    "/marques",
  ],
];
function Hero() {
  const [n, set] = useState(0),
    [paused, pause] = useState(false),
    [hover, setHover] = useState(false);
  const reduced = useReducedMotion(),
    i = ((n % 3) + 3) % 3;
  useEffect(() => {
    if (reduced || paused || hover) return;
    const timer = setInterval(() => {
      if (
        !document.hidden &&
        !document.querySelector("dialog") &&
        scrollY < innerHeight
      )
        set((v) => v + 1);
    }, 6500);
    return () => clearInterval(timer);
  }, [paused, hover, reduced]);
  return (
    <div
      className="hero"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {[-1, 0, 1].map((d) => {
        const j = (i + d + 3) % 3,
          s = slides[j];
        return (
          <motion.div
            key={n + d}
            layout="position"
            transition={{ duration: 0.72, ease: [0.22, 0.7, 0.25, 1] }}
            className={"slide scene" + j}
            onPanEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 55)
                set(n - Math.sign(info.offset.x));
            }}
          >
            {d === 0 && (
              <motion.div
                className="caption"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55 }}
              >
                <h1>
                  {s[0]}
                  <br />
                  <em>{s[1]}</em>
                </h1>
                <p>{s[2]}</p>
                <Link className="pill dark sweep" to={s[4]}>
                  <span>{s[3]}</span>
                  <span aria-hidden="true">{s[3]}</span>
                </Link>
              </motion.div>
            )}
          </motion.div>
        );
      })}
      <div className="dots">
        {slides.map((s, j) => (
          <button
            key={j}
            aria-label={s[0]}
            aria-pressed={j === i}
            className={"scene" + j}
            onClick={() => set(n + ((j - i + 4) % 3) - 1)}
          />
        ))}
      </div>
      <div className="slideControls">
        {!reduced && (
          <button
            aria-label={paused ? "Lecture" : "Pause"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
        <button aria-label="Précédente" onClick={() => set(n - 1)}>
          <ArrowLeft />
        </button>
        <button aria-label="Suivante" onClick={() => set(n + 1)}>
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
const routines = [
  {
    title: "Hydrater en douceur",
    text: "Un nettoyage doux, une crème riche et une protection solaire pour le matin.",
    ids: [0, 7, 6],
  },
  {
    title: "Cibler les brillances",
    text: "Nettoyez le visage, appliquez quelques gouttes de niacinamide puis la gelée hydratante. Le matin, terminez par un SPF.",
    ids: [0, 2, 1],
  },
  {
    title: "Nourrir le soir",
    text: "Après le nettoyage, appliquez votre crème puis quelques gouttes d’huile de rose musquée.",
    ids: [0, 7, 5],
  },
];
const availableRoutines = routines.filter((r) =>
  r.ids.every((i) => !inventory[i].hidden),
);
export function Routine() {
  const [r, set] = useState(0);
  const { add, open, money } = useShop();
  if (!availableRoutines.length) return null;
  const { text, ids } = availableRoutines[r],
    items = ids.map((i) => inventory[i]);
  return (
    <Reveal id="routine" className="split routine">
      <div className="panel">
        <h2>Composez votre routine</h2>{" "}
        <motion.div
          key={r}
          className="row"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {items.map((p) => (
            <button aria-label={p.name} key={p.id} onClick={() => open(p)}>
              <Pack p={p} />
            </button>
          ))}
          <button
            className="pill dark"
            disabled={items.some((p) => p.stock === 0)}
            onClick={() => add(items)}
          >
            {items.some((p) => p.stock === 0)
              ? "Indisponible"
              : "Ajouter les 3"}{" "}
            · {money(items.reduce((n, p) => n + p.price, 0))}
          </button>
        </motion.div>
        {availableRoutines.map((a, i) => (
          <button
            className="step"
            aria-pressed={i === r}
            onClick={() => set(i)}
            key={i}
          >
            <span>0{i + 1}</span>
            <span className="routineTitle">
              {a.title}
              {i === r && <small>{text}</small>}
            </span>
            <ArrowRight />
          </button>
        ))}
      </div>
      <div className="routinePhoto">
        <Visual index={[1, 3, 2][routines.indexOf(availableRoutines[r])]} />
      </div>{" "}
    </Reveal>
  );
}
function Pills({
  values,
  active,
  select,
}: {
  values: string[];
  active: string;
  select: (c: string) => void;
}) {
  return (
    <div className="tabs picks">
      {values.map((v) => (
        <button key={v} aria-pressed={v === active} onClick={() => select(v)}>
          {v === "Lèvres" && !inventory[36].hidden ? (
            <Pack p={inventory[36]} />
          ) : (
            <Visual index={themes[v]?.[0] ?? 1} />
          )}
          {v}
        </button>
      ))}
    </div>
  );
}
export function Kit() {
  const choices = Array.from(new Set(products.map((p) => p.category)));
  const [category, select] = useState(
    choices.includes("Sérums") ? "Sérums" : choices[0],
  );
  const [items, set] = useState<Product[]>([]);
  function configure(p: Product, size: string, color?: string) {
    const base = products.find((v) => v.id === p.id)!;
    const selected = variant(base, size, color);
    if (selected) set(items.map((v) => (v.id === p.id ? selected : v)));
  }
  const { add, money } = useShop();
  return (
    <Reveal id="kit">
      <GiftPacks />
      <h2>Composer mon coffret</h2>
      <p>Sélectionnez trois produits différents avec le bouton +.</p>
      <div className="kit">
        <div>
          <Pills values={choices} active={category} select={select} />
          <Grid
            items={products.filter(
              (p) =>
                p.category === category && !items.some((v) => v.id === p.id),
            )}
            choose={(p) => {
              if (items.length < 3) set([...items, variant(p)!]);
            }}
          />
          {products.every(
            (p) => p.category !== category || items.some((v) => v.id === p.id),
          ) && <p>Changez de catégorie pour compléter votre coffret.</p>}
        </div>
        <aside className="panel">
          <h3>Mon coffret · {items.length}/3</h3>
          <AnimatePresence>
            {items.map((p) => (
              <motion.div
                className="line"
                key={p.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
              >
                <Pack p={p} />
                <div className="kitChoices">
                  {p.name}
                  {p.formats?.length ? (
                    <select
                      aria-label={"Format " + p.name}
                      value={p.size}
                      onChange={(e) => configure(p, e.target.value, p.color)}
                    >
                      {formats(products.find((v) => v.id === p.id)!).map(
                        (f) => (
                          <option key={f.size} value={f.size}>
                            {f.size} · {money(f.price)}
                          </option>
                        ),
                      )}
                    </select>
                  ) : (
                    <small>{p.size}</small>
                  )}
                  {p.colors?.length ? (
                    <select
                      aria-label={"Coloris " + p.name}
                      value={p.color}
                      onChange={(e) => configure(p, p.size, e.target.value)}
                    >
                      {p.colors.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  ) : null}
                </div>
                <button
                  aria-label={"Retirer " + p.name}
                  onClick={() => set(items.filter((v) => v !== p))}
                >
                  <X />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          {Array.from({ length: 3 - items.length }, (_, i) => (
            <div className="placeholder" key={i}>
              <span />
              <i />
            </div>
          ))}
          <p>
            {items.length === 3
              ? "Coffret complet. Retirez un produit pour le remplacer."
              : "Encore " + (3 - items.length) + " à choisir"}
          </p>
          <button
            disabled={items.length !== 3}
            className="pill dark"
            onClick={() => {
              add(items);
              set([]);
            }}
          >
            <Check />
            Ajouter · {money(items.reduce((n, p) => n + p.price, 0))}
          </button>
        </aside>
      </div>
    </Reveal>
  );
}
const edits: Record<string, number[]> = {
  Nettoyants: [0, 9, 10, 11, 27, 35],
  "Sérums & huiles": [2, 13, 5, 17, 15, 22],
  Hydratants: [1, 7, 14, 21, 24, 30],
  Lèvres: [36, 37, 38, 39, 3, 31],
};
function Essentials() {
  const [tab, set] = useState("Lèvres"),
    [page, go] = useState(0);
  const ids = edits[tab].filter((i) => !inventory[i].hidden);
  const pages = Math.ceil(ids.length / 2);
  return (
    <Reveal className="center essentials">
      <h2>Les essentiels Miraglow</h2>
      <p>
        Du nettoyage du matin à la dernière touche de couleur, retrouvez les
        essentiels qui accompagnent votre routine beauté.
      </p>
      <Pills
        values={Object.keys(edits)}
        active={tab}
        select={(v) => {
          set(v);
          go(0);
        }}
      />
      <motion.div
        className="grid"
        key={tab + page}
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 45)
            pages && go((page + pages - Math.sign(info.offset.x)) % pages);
        }}
      >
        {!ids.length && <p>Aucun produit disponible.</p>}
        {[0, 1, 2, 3].slice(0, ids.length).map((offset) => (
          <Card
            key={offset}
            p={inventory[ids[(page * 2 + offset) % ids.length]]}
          />
        ))}
      </motion.div>
      <div className="pages">
        {[0, 1, 2].slice(0, pages).map((i) => (
          <button
            key={i}
            aria-label={tab + " · page " + (i + 1)}
            aria-pressed={page === i}
            onClick={() => go(i)}
          />
        ))}
      </div>
    </Reveal>
  );
}
export function Home() {
  return (
    <>
      <Hero />
      <Universes />

      <Categories />
      <Essentials />
      <div
        className="ribbon"
        aria-label="Nos marques"
        style={{ "--count": labels.length } as React.CSSProperties}
      >
        {[...labels, ...labels].map((b, i) => (
          <Link key={i} to={byBrand(b)}>
            <Brand name={b} />
          </Link>
        ))}
      </div>
      <Bespoke />
      <GlowEdit />
      <Routine />
      <Reveal className="lavender">
        <div className="heading">
          <h2>Les tendances du moment</h2>
          <Link to="/boutique">
            La boutique <ArrowRight />
          </Link>
        </div>
        <div className="grid">
          {[8, 5, 7, 6]
            .filter((i) => !inventory[i].hidden)
            .map((i) => (
              <Card key={i} p={inventory[i]} />
            ))}
        </div>
      </Reveal>
      <Holiday />
      <Kit />
      <Ingredients />
      <Morning />
      <Showcase />
    </>
  );
}
