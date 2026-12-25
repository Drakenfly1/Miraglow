import { loadLogos } from "./controllers/logos";
import { retryOrders } from "./controllers/orders";
import { Loader } from "./views/components/Loader";
import { Bespoke } from "./views/components/Universes";
import { track } from "./models/track";
import { lazy, Suspense, useEffect, useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { ShopProvider } from "./controllers/ShopProvider";
import { Header, Footer, Modal } from "./views/Layout";
import { Home, Routine, Kit } from "./views/Home";
import { Catalog, Favorites, ProductPage, Missing } from "./views/Catalog";
import { BrandList } from "./views/components/Brand";
import { find } from "./models/catalog";

const Cart = lazy(() => import("./views/Cart"));
const Admin = lazy(() => import("./views/admin/Admin"));
export function App() {
  useEffect(retryOrders, []);
  useEffect(() => {
    void loadLogos();
    window.addEventListener("focus", loadLogos);
    return () => window.removeEventListener("focus", loadLogos);
  }, []);
  const { pathname } = useLocation();
  const office = /^\/(admin|dashboard|connexion)(\/|$)/.test(pathname);
  useEffect(() => {
    if (!office) return track();
  }, [office, pathname]);
  useEffect(() => {
    const refresh = (e: StorageEvent) => {
      if (e.key === "mg:catalog" || e.key === "mg:showcase") location.reload();
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);
  if (office)
    return (
      <Suspense fallback={<Loader />}>
        <Admin />
      </Suspense>
    );
  return <Store />;
}
function Store() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      "Miraglow — " +
      (find(pathname.split("/")[2])?.name ||
        pathname.slice(1) ||
        "Toutes les peaux, mille éclats");
  }, [pathname]);
  return (
    <ShopProvider>
      <Header />
      <motion.main
        key={pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <Routes>
          <Route
            path="/panier"
            element={
              <Suspense fallback={<Loader />}>
                <Cart />
              </Suspense>
            }
          />
          <Route path="/" element={<Home />} />
          <Route path="/sur-mesure" element={<Bespoke />} />
          <Route path="/boutique" element={<Catalog />} />
          <Route path="/produit/:id" element={<ProductPage />} />
          <Route path="/favoris" element={<Favorites />} />
          <Route path="/marques" element={<BrandList />} />
          <Route
            path="/routine"
            element={
              <>
                <Routine />
                <Kit />
              </>
            }
          />
          <Route path="/coffret" element={<Kit />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </motion.main>
      <Footer />
      <Modal />
    </ShopProvider>
  );
}
