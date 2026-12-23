import { useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import { ShopProvider } from "./controllers/shop";
import { Header, Footer, Modal } from "./views/Layout";
import { Home, BrandList, Routine, Kit } from "./views/Home";
import { Catalog, Favorites, ProductPage, Missing } from "./views/Catalog";
import { find } from "./models/catalog";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "./styles/base.css";
import "./styles/shop.css";
import "./styles/home.css";
import "./styles/mobile.css";
import "./styles/collections.css";
import "./styles/showcase.css";
function App() {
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
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </BrowserRouter>,
);
