import { useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { ShopProvider } from "./controllers/ShopProvider";
import { Header, Footer, Modal } from "./views/Layout";
import { Home, Routine, Kit } from "./views/Home";
import { Catalog, Favorites, ProductPage, Missing } from "./views/Catalog";
import { BrandList } from "./views/components/Brand";
import { find } from "./models/catalog";

export function App() {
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
          <Route path="/" element={<Home />} />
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
