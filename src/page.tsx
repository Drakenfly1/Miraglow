import { useState, useEffect, type ReactNode } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { useShop } from "./store";
import { slides, photo, names, money, prices } from "./data";
import { Grid, Details, ProductTabs, Pic } from "./products";
function Reveal({
  children,
  ...props
}: {
  children: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <motion.section
      {...props}
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      {children}
    </motion.section>
  );
}
function Hero() {
  const [index, setIndex] = useState(0);
  const [paused, pause] = useState(false);
  const reduced = useReducedMotion();
  const slide = ((index % 3) + 3) % 3;
  useEffect(() => {
    if (paused || reduced) return;
    const timer = setInterval(() => {
      if (
        !document.hidden &&
        scrollY < innerHeight &&
        !document.querySelector("dialog")
      )
        setIndex((i) => i + 1);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused, reduced]);
  return (
    <div
      className="hero"
      onMouseEnter={() => pause(true)}
      onMouseLeave={() => pause(false)}
    >
      <motion.div
        id="slides"
        style={{ touchAction: "pan-y" }}
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 50)
            setIndex(index - Math.sign(info.offset.x));
        }}
      >
        {[-1, 0, 1].map((offset) => {
          const [pic, title, desc, label, url] =
            slides[(slide + offset + 3) % 3];
          return (
            <motion.div
              layout="position"
              key={index + offset}
              transition={{ duration: 0.65, ease: [0.2, 0.65, 0.3, 1] }}
              style={{ backgroundImage: "url(assets/" + pic + ".webp)" }}
            >
              {offset === 0 && (
                <motion.div
                  className="caption"
                  initial={{ opacity: 0.45, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.65 }}
                >
                  <h1>
                    {title.split("<br>")[0]}
                    <br />
                    {title.split("<br>")[1]}
                  </h1>
                  <p>{desc}</p>
                  <a className="pill dark" href={"#" + url}>
                    {label}
                  </a>
                </motion.div>
              )}
            </motion.div>
          );
        })}
      </motion.div>
      <div className="thumbs">
        {slides.map(([pic], i) => (
          <button
            key={pic}
            className={i === slide ? "active" : ""}
            onClick={() => setIndex(index + ((i - slide + 4) % 3) - 1)}
          >
            <Pic name={pic} alt={"Slide " + (i + 1)} />
          </button>
        ))}
      </div>
      <div className="arrows">
        {[-1, 1].map((d) => (
          <button
            key={d}
            aria-label={d === 1 ? "Next" : "Previous"}
            onClick={() => setIndex(index + d)}
          >
            <img
              src={"assets/arrow-" + (d === 1 ? "right" : "left") + ".svg"}
              alt=""
            />
          </button>
        ))}
      </div>
    </div>
  );
}
function Featured() {
  return (
    <Reveal className="wrap center" id="featured">
      <h2>Featured Products</h2>
      <p>
        A curated edit of bestsellers. From daily cleansers to glow-boosting
        serums, find the essentials
        <br /> that make your ritual simple and your skin happy.
      </p>
      <ProductTabs />
      <div className="arrows">
        <button aria-label="Previous" onClick={() => shift("products", -1)}>
          ←
        </button>
        <button aria-label="Next" onClick={() => shift("products", 1)}>
          →
        </button>
      </div>
    </Reveal>
  );
}
function Routine() {
  const [step, set] = useState(0);
  const { open } = useShop();
  return (
    <Reveal id="routine" className="wrap split">
      <div className="panel center">
        <h2>Build your routine</h2>
        <p>Start with the basics. Your glow begins here.</p>
        <div id="mini">
          {[
            [13, 1, 22],
            [7, 0, 20],
            [15, 16, 17],
          ][step].map((i) => (
            <button key={i} onClick={() => open(i)}>
              <Pic name={photo(i)} alt={names[i]} />
            </button>
          ))}
        </div>
        {["Hydrate and plump", "Brighten and glow", "Soothe and protect"].map(
          (v, i) => (
            <button
              key={v}
              data-action={"routine:" + i}
              className={step === i ? "active" : ""}
              onClick={() => set(i)}
            >
              <small>0{i + 1}</small>
              {v}
              <span>→</span>
            </button>
          ),
        )}
      </div>
      <div id="scene">
        <AnimatePresence>
          <motion.img
            key={step}
            alt=""
            src={"assets/routine" + step + ".webp"}
            initial={{ opacity: 0, scale: 1.07 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        </AnimatePresence>
      </div>
    </Reveal>
  );
}
function Kit() {
  const [items, set] = useState<number[]>([]);
  const { bag, setBag } = useShop();
  return (
    <Reveal className="wrap" id="kit">
      <h2>Build Your Glow Kit</h2>
      <p>Mix and match your favorites. Pick three products for your routine.</p>
      <div className="split">
        <div>
          <ProductTabs choose={(i) => items.length < 3 && set([...items, i])} />
        </div>
        <aside className="panel" id="bundle">
          <h2>Your routine</h2>
          {[0, 1, 2].map((j) => (
            <div className="item" key={j}>
              {j < items.length ? (
                <>
                  <Pic name={photo(items[j])} />
                  {names[items[j]]}
                  <button onClick={() => set(items.filter((_, k) => k !== j))}>
                    ×
                  </button>
                </>
              ) : (
                <>
                  <span />
                  Choose a product
                </>
              )}
            </div>
          ))}
          <h3>Total　{money(items.reduce((n, i) => n + prices[i], 0))}</h3>
          <button
            data-action="bundle"
            className="pill purple"
            disabled={items.length < 3}
            onClick={() => {
              setBag([
                ...bag,
                ...items.map((i) => ({ i, qty: 1, variant: "Glow Kit" })),
              ]);
              set([]);
            }}
          >
            Add to cart
          </button>
        </aside>
      </div>
    </Reveal>
  );
}
function Results() {
  const [skin, set] = useState(0),
    [pos, move] = useState(50);
  const { open } = useShop();
  return (
    <Reveal id="results" className="wrap split">
      <div className="panel">
        <h2>Real skin, real results</h2>
        <p>
          Dermatologist-tested improvement in hydration, texture and barrier.
        </p>
        ✓　Hydrated in 7 days
        <br />
        ✓　Blurs pores instantly
        <br />
        ✓　Softer, smoother glow
        <div className="row">
          <div>
            +42%<small>Hydration</small>
          </div>
          <div>
            +78%<small>Smoothness</small>
          </div>
          <div>
            +91%<small>Radiance</small>
          </div>
        </div>
      </div>
      <div>
        <div
          className="compare"
          style={{ "--pos": pos + "%" } as React.CSSProperties}
        >
          {[0, 1].map((j) => (
            <Pic
              key={j}
              name={skin ? ["", "green0", "key3"][skin] : "skin" + j}
            />
          ))}
          <div className="line">
            <span>‹ Before　 ◉　 After ›</span>
          </div>
          <input
            type="range"
            aria-label="Before and after"
            value={pos}
            onChange={(e) => move(+e.target.value)}
          />
          <button onClick={() => open(3)}>
            From $22.00 USD
            <br />
            Brightening Cleanser
            <br />
            <span className="pill">Choose options</span>
          </button>
        </div>
        <div className="tabs">
          {["Fair skin", "Light skin", "Deep skin"].map((v, i) => (
            <button
              key={v}
              className={skin === i ? "active" : ""}
              onClick={() => set(i)}
            >
              <Pic name={["skin0", "green0", "key3"][i]} />
              {v}
            </button>
          ))}
        </div>
      </div>
    </Reveal>
  );
}
function Clock() {
  const [end] = useState(
    () => Number(localStorage.end) || Date.now() + 373 * 86400000 + 21500000,
  );
  const [now, set] = useState(Date.now);
  useEffect(() => {
    localStorage.end = end;
    const id = setInterval(() => set(Date.now()), 1000);
    return () => clearInterval(id);
  }, [end]);
  const t = Math.max(0, Math.floor((end - now) / 1000));
  return (
    <div id="clock">
      {[
        Math.floor(t / 86400),
        Math.floor(t / 3600) % 24,
        Math.floor(t / 60) % 60,
        t % 60,
      ].map((v, i) => (
        <div key={i}>
          <b>{String(v).padStart(2, "0")}</b>
          {["Days", "Hours", "Min", "Sec"][i]}
        </div>
      ))}
    </div>
  );
}
function Subscribe() {
  const { apply } = useShop();
  const [done, set] = useState(false);
  return done ? (
    <p>Discount applied locally. Email delivery unavailable in demo.</p>
  ) : (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        apply(15);
        set(true);
      }}
    >
      <input
        type="email"
        required
        placeholder="Enter email"
        aria-label="Email"
      />
      <button className="pill">Subscribe</button>
    </form>
  );
}
function shift(id: string, direction: number) {
  const el = document.getElementById(id);
  if (!el || el.children.length < 2) return;
  const [a, b] = Array.from(el.children);
  el.scrollBy({
    left:
      direction *
      (b.getBoundingClientRect().left - a.getBoundingClientRect().left),
    behavior: "smooth",
  });
}
const menus: Record<string, React.ReactNode> = {
  Shop: (
    <div className="wrap columns">
      <div>
        <a className="bold" href="#all">
          Favorites
        </a>
        <a className="" href="#lipstick">
          Lip Sleeping Mask
        </a>
        <a className="" href="#sun">
          Tinted Moisturizer SPF
        </a>
        <a className="" href="#eyes">
          Vitamin C Brightening Drops
        </a>
        <a className="" href="#body">
          Carbon Fiber Hood
        </a>
        <a className="bold" href="#eyes">
          Eye Care
        </a>
        <a className="" href="#cleanser">
          Gentle Foaming Cleanser
        </a>
        <a className="" href="#eyes">
          Azelaic Acid Serum
        </a>
        <a className="" href="#body">
          Jade Gua Sha Tool
        </a>
        <a className="" href="#body">
          Rose Quartz Facial Roller
        </a>
      </div>
      <div>
        <a className="bold" href="#sale">
          Exclusive Deals
        </a>
        <a className="" href="#cleanser">
          Micellar Cleansing Water
        </a>
        <a className="" href="#moisturizer">
          Barrier Repair Cream
        </a>
        <a className="" href="#toner">
          Rosewater Toner
        </a>
        <a className="" href="#body">
          Performance Radiator
        </a>
        <a className="" href="#toner">
          Calm Root Serum
        </a>
        <a className="bold" href="#trend">
          New &amp; Noteworthy
        </a>
        <a className="" href="#eyes">
          Vitamin C + E Serum
        </a>
        <a className="" href="#sun">
          Daily SPF 40 Stick
        </a>
        <a className="" href="#moisturizer">
          Ceramide Night Cream
        </a>
      </div>
      <div>
        <a className="bold" href="#trend">
          Trending Now
        </a>
        <a className="" href="#body">
          Retinol Renewal Oil
        </a>
        <a className="" href="#lipstick">
          Overnight Lipstick
        </a>
        <a className="" href="#cleanser">
          Petal Cleansing Balm
        </a>
        <a className="" href="#toner">
          Niacinamide Serum
        </a>
        <a className="bold" href="#routine">
          Daily Rituals
        </a>
        <a className="" href="#mask">
          Overnight Recovery Mask
        </a>
        <a className="" href="#eyes">
          Peptide Eye Cream
        </a>
        <a className="" href="#cleanser">
          Exfoliating Enzyme
        </a>
        <a className="" href="#toner">
          Hyaluronic Acid Serum
        </a>
      </div>
      <a href="#all">
        <b>Your Glow Starts Here</b>
        <img loading="lazy" src="assets/shop.webp" alt="" />
        New Arrivals — 20% Off
        <br />
        <u>Shop now</u>
      </a>
    </div>
  ),
  Collections: (
    <div className="wrap columns">
      <div>
        <a className="bold" href="#trend">
          Trending Now
        </a>
        <a className="" href="#body">
          Retinol Renewal Oil
        </a>
        <a className="" href="#lipstick">
          Overnight Lipstick
        </a>
        <a className="" href="#cleanser">
          Petal Cleansing Balm
        </a>
        <a className="" href="#toner">
          Niacinamide Serum
        </a>
        <a className="bold" href="#routine">
          Daily Rituals
        </a>
        <a className="" href="#mask">
          Overnight Recovery Mask
        </a>
        <a className="" href="#eyes">
          Peptide Eye Cream
        </a>
        <a className="" href="#cleanser">
          Exfoliating Enzyme
        </a>
        <a className="" href="#toner">
          Hyaluronic Acid Serum
        </a>
      </div>
      <a href="#cleanser">
        <img loading="lazy" src="assets/menu0.webp" alt="" />
        Glow Essentials
      </a>
      <a href="#body">
        <img loading="lazy" src="assets/menu1.webp" alt="" />
        Renewal Ritual Bundle
      </a>
      <a href="#kit">
        <img loading="lazy" src="assets/menu2.webp" alt="" />
        Barrier &amp; Glow Bundle
      </a>
    </div>
  ),
  Pages: (
    <div className="wrap columns">
      <a href="#routine">ROUTINE</a>
      <a href="#ingredients">INGREDIENTS</a>
      <a href="#results">RESULTS</a>
      <a href="#reviews">REVIEWS</a>
      <a href="#contact">CONTACT</a>
    </div>
  ),
};
export function Header() {
  const { bag, open } = useShop();
  const [menu, set] = useState("");
  return (
    <header
      onMouseLeave={() => set("")}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) set("");
      }}
    >
      <div className="wrap bar">
        <button
          className="mobile"
          data-menu="Shop"
          onMouseEnter={() => {
            if (innerWidth > 760) set("Shop");
          }}
          onClick={() => set(menu ? "" : "Shop")}
          aria-label="Menu"
        >
          <img src="assets/menu.svg" />
        </button>
        <a className="logo" href="#home" aria-label="Olvena"></a>
        <nav>
          <a onMouseEnter={() => set("")} href="#home">
            Home
          </a>
          <button
            data-menu="Shop"
            onMouseEnter={() => {
              if (innerWidth > 760) set("Shop");
            }}
            onClick={() => set("Shop")}
          >
            Shop
          </button>
          <button
            data-menu="Collections"
            onMouseEnter={() => {
              if (innerWidth > 760) set("Collections");
            }}
            onClick={() => set("Collections")}
          >
            Collections
          </button>
          <button
            data-menu="Pages"
            onMouseEnter={() => {
              if (innerWidth > 760) set("Pages");
            }}
            onClick={() => set("Pages")}
          >
            Pages
          </button>
          <a href="#contact">Contact</a>
        </nav>
        <div className="tools" onMouseEnter={() => set("")}>
          <button onClick={() => open("search")} aria-label="Search">
            <img src="assets/search.svg" />
          </button>
          <button onClick={() => open("profile")} aria-label="Account">
            <img src="assets/user-round.svg" />
          </button>
          <button onClick={() => open("cart")} aria-label="Shopping bag">
            <img src="assets/shopping-basket.svg" />
            <sup>{bag.reduce((n, item) => n + item.qty, 0) || ""}</sup>
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menu && (
          <motion.div
            id="mega"
            key={menu}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {menus[menu]}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
export function Home() {
  const { open, discount, apply } = useShop();
  const [key, setKey] = useState(1);
  return (
    <main id="home">
      <Hero />
      <Reveal className="wrap">
        <div className="row">
          <div>
            <h2>Shop by category</h2>
            <p>
              Browse our care by what your skin needs. From cleansers to
              glow-boosters, find
              <br /> your daily favorites in one place
            </p>
          </div>
          <div className="arrows">
            <button aria-label="Previous" onClick={() => shift("cats", -1)}>
              <img src="assets/arrow-left.svg" alt="" />
            </button>
            <button aria-label="Next" onClick={() => shift("cats", 1)}>
              <img src="assets/arrow-right.svg" alt="" />
            </button>
          </div>
        </div>
        <div className="track" id="cats">
          <a href="#cleanser">
            <b>Cleansers</b>
            <span>→</span>
            <p>Soft wash, fresh skin.</p>
            <img loading="lazy" src="assets/cat0.webp" alt="" />
          </a>
          <a href="#body">
            <b>Body Care</b>
            <span>→</span>
            <p>Soft lips, smooth skin head to toe.</p>
            <img loading="lazy" src="assets/cat1.webp" alt="" />
          </a>
          <a href="#mask">
            <b>Face Mask</b>
            <span>→</span>
            <p>Weekly treat for instant freshness.</p>
            <img loading="lazy" src="assets/cat2.webp" alt="" />
          </a>
          <a href="#sun">
            <b>Sunscreen</b>
            <span>→</span>
            <p>Light protection, every day.</p>
            <img loading="lazy" src="assets/cat3.webp" alt="" />
          </a>
          <a href="#toner">
            <b>Toner</b>
            <span>→</span>
            <p>Your skin’s calm reset.</p>
            <img loading="lazy" src="assets/cat4.webp" alt="" />
          </a>
          <a href="#lipstick">
            <b>Lipstick</b>
            <span>→</span>
            <p>A touch of color.</p>
            <img loading="lazy" src="assets/p12.webp" alt="" />
          </a>
          <a href="#eyes">
            <b>Eye Care</b>
            <span>→</span>
            <p>Brighten and refresh.</p>
            <img loading="lazy" src="assets/p18.webp" alt="" />
          </a>
        </div>
      </Reveal>
      <Featured />
      <div className="marquee">
        ✧　　 Cruelty-free　　 ✧　　 Clean formulas　　 ✧　　 Dermatologist
        tested　　 ✧　　 Gentle on skin　　 ✧　　 Cruelty-free　　 ✧　　 Clean
        formulas　　 ✧　　 Dermatologist tested　　 ✧　　 Gentle on skin　　
        ✧　　 Cruelty-free　　 ✧　　 Clean formulas　　 ✧　　 Dermatologist
        tested　　 ✧　　 Gentle on skin　　 ✧　　 Cruelty-free　　 ✧　　 Clean
        formulas　　 ✧　　 Dermatologist tested　　 ✧　　 Gentle on skin　　
        ✧　　 Cruelty-free　　 ✧　　 Clean formulas　　 ✧　　 Dermatologist
        tested　　 ✧　　 Gentle on skin　　 ✧　　 Cruelty-free　　 ✧　　 Clean
        formulas　　 ✧　　 Dermatologist tested　　 ✧　　 Gentle on
        skin　　{" "}
      </div>
      <Reveal className="wrap center" id="edit">
        <h2>The Glow Edit</h2>
        <p>
          Everything your routine needs, from everyday cleanse to overnight
          repair.
        </p>
        <div className="mosaic">
          <a href="#all">
            <img loading="lazy" src="assets/edit0.webp" alt="" />
            <strong>Glowing Skin Season - Up To 40% Off</strong>
          </a>
          <a href="#body">
            <img loading="lazy" src="assets/edit1.webp" alt="" />
            <strong>New arrivals</strong>
          </a>
          <a href="#eyes">
            <img loading="lazy" src="assets/edit2.webp" alt="" />
            <strong>Super Glow Vitamin C Serum</strong>
          </a>
          <a href="#lipstick">
            <img loading="lazy" src="assets/edit3.webp" alt="" />
            <strong>Lipstick</strong>
          </a>
          <a href="#kit">
            <img loading="lazy" src="assets/edit4.webp" alt="" />
            <strong>Gift sets for every skin type</strong>
          </a>
          <a href="#video">
            <img loading="lazy" src="assets/edit5.webp" alt="" />
            <strong>Self-Care Week - Buy Serum Get Toner 20% Off</strong>
            <em>▶</em>
          </a>
        </div>
      </Reveal>
      <Reveal id="video" className="center">
        <video autoPlay loop muted playsInline src="assets/ritual.webm"></video>
        <div>
          <h2>Your Daily Glow Routine</h2>
          <p>
            From cleanser to moisturizer — learn the 3 steps that keep your skin
            glowing.
          </p>
          <a className="pill" href="#routine">
            Shop The Ritual
          </a>
        </div>
      </Reveal>
      <Routine />
      <Reveal className="wrap" id="trend">
        <div className="row">
          <div>
            <h2>Trending now</h2>
            <p>
              This curated collection delivers soft, clean, and effective care
              for everyday glow.
            </p>
          </div>
          <div className="arrows">
            <button aria-label="Previous" onClick={() => shift("trending", -1)}>
              <img src="assets/arrow-left.svg" alt="" />
            </button>
            <button aria-label="Next" onClick={() => shift("trending", 1)}>
              <img src="assets/arrow-right.svg" alt="" />
            </button>
          </div>
        </div>
        <div id="trending" className="track">
          <Grid ids={[6, 7, 8, 9, 10, 11, 14, 12]} />
        </div>
      </Reveal>
      <Reveal className="wrap" id="sale">
        <div className="panel center">
          Don’t Miss Out!<h2>Glow Sale Ends Tonight</h2>
          <p>Hurry, 20% Off ends in</p>
          <Clock />
          <button className="pill purple" onClick={() => apply(20)}>
            {discount === 20 ? "20% applied" : "Claim My Discount"}
          </button>
        </div>
      </Reveal>
      <Kit />
      <Reveal id="ingredients">
        <div className="wrap">
          <h2>Key ingredients</h2>
          <p>
            Every formula starts with ingredients chosen for how they feel on
            your skin.
          </p>
        </div>
        <div className="keys">
          <a
            href="#body"
            onMouseEnter={() => setKey(0)}
            className={key === 0 ? "active" : ""}
          >
            <img loading="lazy" src="assets/key0.webp" alt="" />
            <strong>
              Nourish Your Skin
              <br />
              <span className="pill">Explore now</span>
            </strong>
            <b>01</b>
          </a>
          <a
            href="#cleanser"
            onMouseEnter={() => setKey(1)}
            className={key === 1 ? "active" : ""}
          >
            <img loading="lazy" src="assets/key1.webp" alt="" />
            <strong>
              Calm The Redness
              <br />
              <span className="pill">Explore now</span>
            </strong>
            <b>02</b>
          </a>
          <a
            href="#toner"
            onMouseEnter={() => setKey(2)}
            className={key === 2 ? "active" : ""}
          >
            <img loading="lazy" src="assets/key2.webp" alt="" />
            <strong>
              Restore Balance
              <br />
              <span className="pill">Explore now</span>
            </strong>
            <b>03</b>
          </a>
          <a
            href="#eyes"
            onMouseEnter={() => setKey(3)}
            className={key === 3 ? "active" : ""}
          >
            <img loading="lazy" src="assets/key3.webp" alt="" />
            <strong>
              Lock The Glow
              <br />
              <span className="pill">Explore now</span>
            </strong>
            <b>04</b>
          </a>
        </div>
      </Reveal>
      <Reveal className="wrap center" id="morning">
        <h2>The morning routine</h2>
        <p>
          Everything you need for a fresh start, from first cleanse to final
          glow.
        </p>
        <div className="split">
          <div className="still">
            <img loading="lazy" src="assets/morning.webp" alt="" />
            <button className="spot s0" onClick={() => open(9)}>
              +
            </button>
            <button className="spot s1" onClick={() => open(0)}>
              +
            </button>
            <button className="spot s2" onClick={() => open(14)}>
              +
            </button>
          </div>
          <div>
            <div id="pair" className="track">
              <Grid ids={[24, 14, 5, 0]} />
            </div>
            <div className="arrows">
              <button aria-label="Previous" onClick={() => shift("pair", -1)}>
                <img src="assets/arrow-left.svg" alt="" />
              </button>
              <button aria-label="Next" onClick={() => shift("pair", 1)}>
                <img src="assets/arrow-right.svg" alt="" />
              </button>
            </div>
          </div>
        </div>
      </Reveal>
      <Reveal className="wrap" id="benefits">
        <h2>Why Olvena Loves Your Skin</h2>
        <p>Clean, gentle, and made for glow every day.</p>
        <div className="grid">
          <div>
            <img src="assets/truck.svg" alt="" />
            <b>Free &amp; Fast Delivery</b>Free delivery over $50. Your glow
            arrives in 2–3 days.
          </div>
          <div>
            <img src="assets/shield-check.svg" alt="" />
            <b>100% Secure Checkout</b>Your payment is safe with us. We never
            store your card info.
          </div>
          <div>
            <img src="assets/messages-square.svg" alt="" />
            <b>Chat With Experts</b>Stuck? Chat with our team. We actually know
            what niacinamide is.
          </div>
          <div>
            <img src="assets/box.svg" alt="" />
            <b>30-Day Free Returns</b>Not your match? Send it back in 30 days.
            No questions asked.
          </div>
        </div>
      </Reveal>
      <Reveal className="wrap split" id="daily">
        <div className="grid">
          <img loading="lazy" src="assets/green0.webp" alt="" />
          <img loading="lazy" src="assets/green1.webp" alt="" />
          <img loading="lazy" src="assets/p7.webp" alt="" />
          <img loading="lazy" src="assets/routine2.webp" alt="" />
        </div>
        <div className="panel" id="detail">
          <Details i={24} />
        </div>
      </Reveal>
      <Reveal id="subscribe" className="center">
        <h2>Get 15% Off Your First Order</h2>
        <p>
          Be the first to know about new arrivals, exclusive offers, and glow
          tips.
        </p>
        <Subscribe />
        <img loading="lazy" src="assets/p12.webp" alt="" />
        <img loading="lazy" src="assets/p18.webp" alt="" />
        <img loading="lazy" src="assets/p1.webp" alt="" />
        <img loading="lazy" src="assets/p14.webp" alt="" />
        <img loading="lazy" src="assets/p6.webp" alt="" />
        <img loading="lazy" src="assets/p2.webp" alt="" />
      </Reveal>
      <Results />
      <Reveal className="wrap" id="reviews">
        <h2>Loved by real skin</h2>
        <p>Loved by 15,000+ real beauties. No filters, just honest reviews.</p>
        <div className="track" id="quotes">
          <div className="panel">
            <img loading="lazy" src="assets/menu0.webp" alt="" /> ☆ ☆ ☆ ☆
            ☆　5.00
            <p>
              My skin has never felt this soft. The serum sinks in fast and my
              face stays hydrated all day.
            </p>
            <b>Sarah J.</b>
          </div>
          <div className="panel">
            <img loading="lazy" src="assets/menu1.webp" alt="" /> ☆ ☆ ☆ ☆
            ☆　5.00
            <p>
              Finally a routine that does not irritate my skin. Gentle, calming
              and it smells amazing.
            </p>
            <b>Sofia L.</b>
          </div>
          <div className="panel">
            <img loading="lazy" src="assets/menu2.webp" alt="" /> ☆ ☆ ☆ ☆
            ☆　5.00
            <p>
              The cleanser is so gentle but leaves my skin perfectly clean. It
              is now a staple in my routine.
            </p>
            <b>Jessica W.</b>
          </div>
        </div>
        <div className="arrows">
          <button aria-label="Previous" onClick={() => shift("quotes", -1)}>
            <img src="assets/arrow-left.svg" alt="" />
          </button>
          <button aria-label="Next" onClick={() => shift("quotes", 1)}>
            <img src="assets/arrow-right.svg" alt="" />
          </button>
        </div>
      </Reveal>
    </main>
  );
}
export function Footer() {
  const { open } = useShop();
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="row">
          <h2>Subscribe For Exclusive Discounts.</h2>
          <Subscribe />
        </div>
        <div className="columns">
          <div>
            <b>Quick links</b>
            <a href="#home">Home Page</a>
            <a href="#all">All Products</a>
            <a href="mailto:hello@example.com">Contact Us</a>
            <a href="#benefits">About Us</a>
          </div>
          <div>
            <b>Help &amp; Support</b>
            <button onClick={() => open("search")}>Search</button>
            <a href="#routine">Build your routine</a>
            <a href="#reviews">Reviews</a>
            <a href="#results">Results</a>
          </div>
          <div>
            <b>Our collection</b>
            <a href="#body">Lip &amp; Body Care</a>
            <a href="#cleanser">Cleanser</a>
            <a href="#eyes">Eye Care</a>
            <a href="#toner">Toner</a>
            <a href="#moisturizer">Moisturizer</a>
          </div>
          <div>
            Email address<b>hello@example.com</b>Mon-Fri, 8am-5pm ET
            <b>+1 (555) 010-0110</b>
          </div>
        </div>
        <img src="assets/logo.webp" alt="Olvena" />
      </div>
    </footer>
  );
}
