import { useState, useEffect, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig, motion } from "motion/react";
import { Shop, useShop, type Item, type Panel } from "./store";
import { names, prices, money, photo, groups } from "./data";
import { Catalog, Quick, Pic } from "./products";
import { Home, Header, Footer } from "./page";
import "../style.css";
function Cart() {
  const { bag, setBag, discount, open } = useShop();
  return (
    <>
      <h2>Your bag</h2>
      {bag.length ? (
        bag.map(({ i, qty, variant }, j) => (
          <div className="item" key={j}>
            <Pic name={photo(i)} />
            <div>
              {names[i]}
              <p>
                {variant} × {qty}
              </p>
            </div>
            {money(prices[i] * qty)}
            <button onClick={() => setBag(bag.filter((_, k) => k !== j))}>
              ×
            </button>
          </div>
        ))
      ) : (
        <p>Your bag is empty.</p>
      )}
      <h3>
        Total {discount > 0 && "(−" + discount + "%)"}　
        {money(
          bag.reduce((n, item) => n + item.qty * prices[item.i], 0) *
            (1 - discount / 100),
        )}
      </h3>
      <button className="pill" onClick={() => open(null)}>
        Continue shopping
      </button>
    </>
  );
}
function Search() {
  const [query, setQuery] = useState("");
  const { open } = useShop();
  const matches = groups.all.filter((i) =>
    names[i].toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <h2>Search</h2>
      <input
        id="query"
        type="search"
        placeholder="Search products"
        autoFocus
        onChange={(e) => setQuery(e.target.value)}
      />
      {matches.length
        ? matches.map((i) => (
            <button className="item" key={i} onClick={() => open(i)}>
              <Pic name={photo(i)} />
              {names[i]}
            </button>
          ))
        : "No results"}
    </>
  );
}
function Modal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { open } = useShop();
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === ref.current) open(null);
      }}
    >
      <button className="close" onClick={() => open(null)}>
        ×
      </button>
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {children}
      </motion.div>
    </dialog>
  );
}
function App() {
  const [route, setRoute] = useState(location.hash.slice(1));
  const [panel, open] = useState<Panel>(null);
  const [bag, save] = useState<Item[]>(() =>
    JSON.parse(localStorage.bag || "[]"),
  );
  const [discount, setDiscount] = useState(Number(localStorage.discount || 0));
  const [up, setUp] = useState(false);
  const listing = Object.hasOwn(groups, route);
  useEffect(() => {
    const hash = () => {
      setRoute(location.hash.slice(1));
      open(null);
    };
    const scroll = () => setUp(scrollY > 400);
    window.addEventListener("hashchange", hash);
    window.addEventListener("scroll", scroll);
    return () => {
      window.removeEventListener("hashchange", hash);
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  useEffect(() => {
    if (listing || !route || route === "home") scrollTo(0, 0);
    else document.getElementById(route)?.scrollIntoView();
  }, [route, listing]);
  function setBag(items: Item[]) {
    save(items);
    localStorage.bag = JSON.stringify(items);
    open("cart");
  }
  function apply(n: number) {
    localStorage.discount = Math.max(n, discount);
    setDiscount(Math.max(n, discount));
  }
  return (
    <Shop.Provider value={{ bag, setBag, discount, apply, open }}>
      <Header />
      <div hidden={listing}>
        <Home />
      </div>
      {listing && <Catalog key={route} group={route} />}
      <Footer />
      {up && (
        <button
          id="up"
          aria-label="Back to top"
          onClick={() => scrollTo({ top: 0, behavior: "smooth" })}
        >
          <img src="assets/arrow-up.svg" alt="" />
        </button>
      )}
      {panel !== null && (
        <Modal key={panel}>
          {typeof panel === "number" ? (
            <Quick i={panel} />
          ) : panel === "cart" ? (
            <Cart />
          ) : panel === "search" ? (
            <Search />
          ) : (
            <>
              <h2>Your profile</h2>
              <p>Local guest profile</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  localStorage.profile = new FormData(e.currentTarget).get(
                    "name",
                  );
                  open(null);
                }}
              >
                <input
                  name="name"
                  required
                  maxLength={60}
                  placeholder="Your name"
                  defaultValue={localStorage.profile || ""}
                />
                <button className="pill">Save</button>
              </form>
            </>
          )}
        </Modal>
      )}
    </Shop.Provider>
  );
}
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <App />
  </MotionConfig>,
);
