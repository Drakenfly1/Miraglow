import { apiFetch } from "../../api.ts";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  Camera,
  Leaf,
  Heart,
  Layers,
  HandHeart,
} from "lucide-react";
import { inventory as products, byCategory } from "../../models/catalog";
import { useShop } from "../../controllers/shop";
import { Visual } from "./Stories";
import { Details, Pack, Reveal } from "./Product";

export function Subscribe() {
  const [status, set] = useState("");
  return (
    <form
      className="subscribe"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = new FormData(form).get("email");
        set("En cours…");
        try {
          const r = await apiFetch("/api/newsletter", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email }),
          });
          if (!r.ok || r.status !== 201) throw Error();
          form.reset();
          set("Demande enregistrée. Un désabonnement antérieur reste valable.");
        } catch {
          set("Inscription impossible. Réessayez plus tard.");
        }
      }}
    >
      <div>
        <input
          aria-label="Adresse e-mail"
          required
          type="email"
          placeholder="Votre adresse e-mail"
          maxLength={254}
          name="email"
        />
        <button className="pill" disabled={status === "En cours…"}>
          S’inscrire
        </button>
      </div>
      <small role="status">
        {status ||
          "Je souhaite recevoir les nouveautés Miraglow par e-mail. Désabonnement à tout moment."}
      </small>
    </form>
  );
}
const benefits = [
  [
    Layers,
    "Des soins complémentaires",
    "Associez vos essentiels du matin et du soir.",
    "/routine",
  ],
  [
    Heart,
    "Vos coups de cœur",
    "Retrouvez les soins que vous avez aimés.",
    "/favoris",
  ],
  [
    Leaf,
    "Savoir-faire artisanal",
    "Explorez les savons au karité et au miel.",
    byCategory("Savons"),
  ],
  [
    HandHeart,
    "Un coffret à votre image",
    "Réunissez trois produits de votre choix.",
    "/coffret",
  ],
] as const;
const finishes = [
  ["Naturel", "Une touche de légèreté", 1, "brightness(1.06)"],
  ["Lumineux", "Une touche de lumière", 13, "brightness(1.17) saturate(1.1)"],
  ["Satiné", "Des reflets chaleureux", 5, "sepia(.18) brightness(1.12)"],
] as const;
function Compare() {
  const [index, select] = useState(1),
    [cut, move] = useState(50);
  const { open } = useShop();
  const visible = finishes.filter((f) => !products[f[2]].hidden);
  if (!visible.length) return null;
  const [name, title, id, filter] = visible[index] ?? visible[0],
    p = products[id];
  return (
    <Reveal className="comparison">
      <div className="panel">
        <h2>{title}</h2>
        <p>
          Fini {name.toLowerCase()} · {p.name}
        </p>
        <p>{p.description}</p>
        <small>
          Simulation de lumière sur un même portrait. Le rendu ne mesure pas
          l’efficacité du soin.
        </small>
      </div>
      <div className="mirror">
        <div
          className="portrait"
          style={{ clipPath: "inset(0 0 0 " + cut + "%)", filter }}
        />
        <span style={{ left: cut + "%" }}>
          <small>Avant</small>
          <ArrowLeftRight />
          <small>Après</small>
        </span>
        <input
          type="range"
          aria-label="Comparer les deux rendus"
          value={cut}
          onChange={(e) => move(+e.target.value)}
        />
        <button onClick={() => open(p)}>
          <Pack p={p} />
          <strong>{p.brand}</strong>
          <br />
          Voir le soin →
        </button>
      </div>
      <div className="finishes">
        {visible.map(([label, , tile], i) => (
          <button
            key={label}
            aria-pressed={id === tile}
            onClick={() => select(i)}
          >
            <Pack p={products[tile]} />
            {label}
          </button>
        ))}
      </div>
    </Reveal>
  );
}
export function Showcase() {
  const { open } = useShop();
  return (
    <>
      <Reveal>
        <h2>Pourquoi choisir Miraglow ?</h2>
        <p>Des gestes simples pour une routine qui vous ressemble.</p>
        <div className="grid benefits">
          {benefits.map(([Icon, title, text, url]) => (
            <Link key={title} to={url}>
              <Icon />
              <h3>{title}</h3>
              {text}
            </Link>
          ))}
        </div>
        {!products[0].hidden && <Details featured p={products[0]} />}
      </Reveal>
      <section className="letter center">
        {[0, 1, 2, 4, 5, 6].map((i) => (
          <Visual key={i} index={i} />
        ))}
        <h2>La lettre Miraglow</h2>
        <p>Nos conseils beauté et les dernières sélections de la boutique.</p>
        <Subscribe />
      </section>
      <Compare />
      <Reveal>
        <h2>Le journal Miraglow</h2>
        <p>Trois gestes pour commencer votre journée.</p>
        <div className="journal">
          {[
            [
              "Nettoyants",
              "Nettoyer sans dessécher",
              "Massez doucement sur peau humide, puis rincez à l’eau tiède.",
              3,
            ],
            [
              "Sérums",
              "Réveiller son éclat",
              "Appliquez votre sérum avant la crème hydratante.",
              1,
            ],
            [
              "Solaires",
              "Protéger sa peau au quotidien",
              "Terminez la routine du matin par une protection solaire à large spectre.",
              5,
            ],
          ].map(([cat, title, body, id]) => (
            <Link key={cat} to={byCategory(String(cat))}>
              <Visual index={Number(id)} />
              <div>
                <small>{cat} · Le matin</small>
                <h3>{title}</h3>
                {body}
              </div>
            </Link>
          ))}
        </div>
      </Reveal>
      <Reveal className="center">
        <small>LA SÉLECTION MIRAGLOW</small>
        <h2>Votre éclat en images</h2>
        <div className="portraits">
          {[0, 2, 3, 1, 7, 5, 6, 4, 8]
            .filter((i) => !products[i].hidden)
            .map((i) => (
              <button
                key={i}
                aria-label={products[i].name}
                onClick={() => open(products[i])}
              >
                <span
                  style={{
                    backgroundPosition:
                      (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
                  }}
                />
                <Camera />
              </button>
            ))}
        </div>
      </Reveal>
    </>
  );
}
