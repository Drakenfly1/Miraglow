import { Brand, labels, BrandList } from "./components/Brand";
export { BrandList };
import { Ingredients, Morning, Categories, Visual } from "./components/Stories";
import { themes } from "../models/catalog";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  Check,
  X,
} from "lucide-react";
import {
  products,
  byCategory,
  byBrand,
  money,
  type Product,
} from "../models/catalog";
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
                <Link className="pill dark" to={s[4]}>
                  {s[3]} <ArrowUpRight />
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
export function Routine() {
  const [r, set] = useState(0);
  const { add, open } = useShop();
  const { text, ids } = routines[r],
    items = ids.map((i) => products[i]);
  return (
    <Reveal className="split routine">
      <div className="panel">
        <h2>Votre routine</h2>
        <p>{text}</p>
        {routines.map((a, i) => (
          <button
            className="step"
            aria-pressed={i === r}
            onClick={() => set(i)}
            key={i}
          >
            <span>0{i + 1}</span>
            {a.title}
            <ArrowRight />
          </button>
        ))}
      </div>
      <div className={"scene" + [1, 0, 2][r]}>
        <motion.div
          key={r}
          className="row"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {items.map((p) => (
            <button key={p.id} onClick={() => open(p)}>
              <Pack p={p} />
            </button>
          ))}
          <button className="pill dark" onClick={() => add(items)}>
            Ajouter les 3 · {money(items.reduce((n, p) => n + p.price, 0))}
          </button>
        </motion.div>
      </div>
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
          <Visual index={themes[v]?.[0] ?? 8} />
          {v}
        </button>
      ))}
    </div>
  );
}
export function Kit() {
  const [category, select] = useState("Sérums");
  const [items, set] = useState<Product[]>([]);
  const { add } = useShop();
  return (
    <Reveal id="kit">
      <h2>Composer mon coffret</h2>
      <p>Sélectionnez trois produits différents avec le bouton +.</p>
      <div className="kit">
        <div>
          <Pills
            values={[
              "Sérums",
              "Huiles",
              "Gels",
              "Savons",
              "Hydratants",
              "Nettoyants",
              "Brumes",
              "Lèvres",
            ]}
            active={category}
            select={select}
          />
          <Grid
            items={products.filter(
              (p) => p.category === category && !items.includes(p),
            )}
            choose={(p) => {
              if (items.length < 3) set([...items, p]);
            }}
          />
          {products.every(
            (p) => p.category !== category || items.includes(p),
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
                {p.name}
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
export function Home() {
  const [tab, set] = useState("Sélection");
  return (
    <>
      <Hero />
      <Categories />
      <Reveal className="center">
        <h2>Les essentiels Miraglow</h2>
        <p>Nos incontournables, du nettoyage à la protection solaire.</p>
        <Pills
          values={["Sélection", "Gels", "Huiles", "Hydratants", "Savons"]}
          active={tab}
          select={set}
        />
        <Grid
          items={
            tab === "Sélection"
              ? products.slice(0, 4)
              : products.filter((p) => p.category === tab).slice(0, 4)
          }
        />
      </Reveal>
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
      <Reveal className="center">
        <h2>Le journal beauté</h2>
        <p>Trois gestes pour commencer votre journée.</p>
        <div className="editorial">
          {[
            "Nettoyer sans dessécher",
            "Réveiller son éclat",
            "Protéger sa peau",
          ].map((text, i) => (
            <Link
              className={"scene" + [2, 1, 0][i]}
              key={text}
              to={byCategory(["Nettoyants", "Sérums", "Solaires"][i])}
            >
              <strong>
                {text} <ArrowUpRight />
              </strong>
            </Link>
          ))}
        </div>
      </Reveal>
      <Routine />
      <Reveal className="lavender">
        <div className="heading">
          <h2>À découvrir</h2>
          <Link to="/boutique">
            La boutique <ArrowRight />
          </Link>
        </div>
        <div className="grid">
          {[8, 5, 7, 6].map((i) => (
            <Card key={i} p={products[i]} />
          ))}
        </div>
      </Reveal>
      <Kit />
      <Ingredients />
      <Morning />
    </>
  );
}
