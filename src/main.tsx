import { Unsubscribe } from "./views/components/Unsubscribe";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "motion/react";
import { lazy, Suspense } from "react";
import { WhatsApp } from "./views/components/WhatsApp";
import { Loader } from "./views/components/Loader";
const App = lazy(() => import("./App").then((m) => ({ default: m.App })));
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/bodoni-moda/wght-italic.css";
import "./styles/base.css";
import "./styles/shop.css";
import "./styles/home.css";
import "./styles/mobile.css";
import "./styles/collections.css";
import "./styles/showcase.css";
import "./styles/season.css";

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<Loader />}>
        {location.pathname === "/desabonnement" ? (
          <Unsubscribe />
        ) : location.pathname === "/whatsapp" ? (
          <WhatsApp />
        ) : (
          <App />
        )}
      </Suspense>
    </MotionConfig>
  </BrowserRouter>,
);
