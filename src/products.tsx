import { useState } from "react";
import { motion } from "motion/react";
import {
  names,
  prices,
  money,
  groups,
  titles,
  photo,
  category,
  sizesFor,
  cats,
} from "./data";
import { useShop } from "./store";
export function Pic({ name, alt = "" }: { name: string; alt?: string }) {
  return <img loading="lazy" src={"assets/" + name + ".webp"} alt={alt} />;
}
export function Grid({
  ids,
  choose,
}: {
  ids: number[];
  choose?: (i: number) => void;
}) {
  const { open } = useShop();
  return ids.map((i) => {
    const show = () => (choose ? choose(i) : open(i));
    return (
      <motion.article
        layout="position"
        key={i}
        className="product"
        whileHover={{ y: -2 }}
      >
        <button className="photo" onClick={show}>
          <Pic name={photo(i)} alt={names[i]} />
          {[3, 4, 11, 22, 24].includes(i) && (
            <small className={"badge b" + i}>
              {i === 3 ? "Best seller" : i === 11 ? "New" : "Sale"}
            </small>
          )}
          <span className="eye">
            <img src="assets/eye.svg" alt="" />
          </span>
          <span className="choose">
            {choose ? "Add to routine" : "Choose options"}
          </span>
        </button>
        <div className="info">
          <small>{titles[category(i)].toUpperCase()}</small>
          <button onClick={show}>{names[i]}</button>From {money(prices[i])}
        </div>
      </motion.article>
    );
  });
}
export function Details({ i }: { i: number }) {
  const { bag, setBag } = useShop();
  const [qty, setQty] = useState(1);
  const [values, setValues] = useState([0, 0]);
  const choices = [
    sizesFor(i),
    i === 24
      ? ["Pump Bottle", "Eco Refill Pouch", "Glass Bottle"]
      : ["Single", "Duo Set"],
  ];
  const add = () =>
    setBag([
      ...bag,
      {
        i,
        qty,
        variant: choices.map((opts, j) => opts[values[j]]).join(" / "),
      },
    ]);
  return (
    <div className="details">
      <h2>{names[i]}</h2>
      <b>{money(prices[i])}</b>
      <p>
        {i === 24
          ? "Green Tea Daily Gel Cleanser is a refreshing, clarifying gel made for oily and combination skin. Enriched with green tea, gentle BHAs and calming botanicals."
          : i === 10
            ? "Shea Body Butter is a rich, concentrated body butter for dry and rough skin. Shea butter gives deep nourishment and leaves skin feeling soft and comfortable."
            : titles[category(i)] + " · Olvena"}
      </p>
      <hr />
      ●　70 items in stock
      <hr />
      {choices.map((opts, j) => (
        <div className="variants" key={j}>
          <p>{j ? "Pack" : "Size"}</p>
          {opts.map((opt, n) => (
            <button
              key={opt}
              className={values[j] === n ? "active" : ""}
              onClick={() => setValues(values.map((v, k) => (k === j ? n : v)))}
            >
              {opt}
            </button>
          ))}
        </div>
      ))}
      <div className="row">
        <button onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
        <output>{qty}</output>
        <button data-action="plus" onClick={() => setQty(qty + 1)}>
          +
        </button>
        <button data-action="add" className="pill purple" onClick={add}>
          ＋　Add to cart
        </button>
      </div>
      {i === 24 && (
        <button className="pill" onClick={add}>
          Buy it now
        </button>
      )}
    </div>
  );
}
export function Quick({ i }: { i: number }) {
  const pics = [
    photo(i),
    category(i) === "lipstick"
      ? "edit3"
      : i === 24
        ? "green1"
        : i === 10
          ? "routine0"
          : "cat0",
    "edit5",
  ];
  const [pic, setPic] = useState(pics[0]);
  return (
    <div className="split quick">
      <div>
        <div id="big" key={pic}>
          <Pic name={pic} />
        </div>
        {pics.map((n) => (
          <button key={n} onClick={() => setPic(n)}>
            <Pic name={n} alt={n} />
          </button>
        ))}
      </div>
      <Details i={i} />
    </div>
  );
}
export function ProductTabs({ choose }: { choose?: (i: number) => void }) {
  const items = choose
    ? ["lipstick", "toner", "cleanser"]
    : ["cleanser", "toner", "moisturizer", "lipstick"];
  const [tab, setTab] = useState(items[0]);
  return (
    <>
      <div className="tabs">
        {items.map((k) => (
          <button
            key={k}
            className={tab === k ? "active" : ""}
            onClick={() => setTab(k)}
          >
            <Pic
              name={
                ["cat0", "cat1", "cat2", "cat3", "cat4", "edit3", "p18"][
                  cats.indexOf(k)
                ] || "routine2"
              }
            />
            {titles[k]}
          </button>
        ))}
      </div>
      <div
        key={tab}
        className={choose ? "grid" : "track"}
        id={choose ? "picks" : "products"}
      >
        <Grid ids={groups[tab]} choose={choose} />
      </div>
    </>
  );
}
export function Catalog({ group }: { group: string }) {
  const [size, setSize] = useState(""),
    [limit, setLimit] = useState(28),
    [sort, setSort] = useState(0);
  const all = groups[group];
  const ids = all.filter(
    (i) => prices[i] <= limit && (!size || sizesFor(i).includes(size)),
  );
  if (sort) ids.sort((a, b) => (sort === 1 ? 1 : -1) * (prices[a] - prices[b]));
  return (
    <main id="catalog" className="wrap">
      <div className="banner">
        <h1>{titles[group]}</h1>Home　›　{titles[group]}
        {group === "eyes" && (
          <p>
            Eye creams and treatments made for the delicate under-eye area. Help
            reduce the look of puffiness, dark circles and fine lines.
          </p>
        )}
      </div>
      <div className="split">
        <aside>
          <details open>
            <summary>Product type</summary>
            {Object.keys(titles).map((k) => (
              <a key={k} href={"#" + k}>
                {k === group ? "☑" : "□"}　{titles[k]} ({groups[k].length})
              </a>
            ))}
          </details>
          <details open className="sizes">
            <summary>Size</summary>
            {[...new Set(all.flatMap(sizesFor))].map((v) => (
              <button
                key={v}
                className={size === v ? "active" : ""}
                onClick={() => setSize(v === size ? "" : v)}
              >
                {v}
              </button>
            ))}
          </details>
          <details open>
            <summary>Price</summary>
            <input
              type="range"
              min="14"
              max="28"
              aria-label="Maximum price"
              value={limit}
              onChange={(e) => setLimit(+e.target.value)}
            />
            <p>Up to {money(limit)}</p>
          </details>
        </aside>
        <div>
          <div className="row">
            <span>
              Showing {ids.length} of {all.length} results
            </span>
            <select
              aria-label="Sort by"
              onChange={(e) => setSort(e.target.selectedIndex)}
            >
              <option>Featured</option>
              <option>Price, low to high</option>
              <option>Price, high to low</option>
            </select>
          </div>
          <div className="grid">
            <Grid ids={ids} />
          </div>
        </div>
      </div>
    </main>
  );
}
