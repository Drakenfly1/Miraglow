import { useEffect, useState } from "react";
import { contactPhone } from "../../controllers/contact";
import { whatsappDestination } from "../../models/office";
import { Loader } from "./Loader";

export function WhatsApp() {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    async function open() {
      try {
        const text = decodeURIComponent(location.hash.slice(1));
        if (!text) throw Error();
        const phone = await contactPhone(AbortSignal.timeout(10000));
        if (active) location.replace(whatsappDestination(phone, text));
      } catch {
        if (active) setFailed(true);
      }
    }
    void open();
    return () => {
      active = false;
    };
  }, []);
  if (!failed) return <Loader />;
  return (
    <main className="wrap empty" role="alert">
      <h2>WhatsApp indisponible</h2>
      <p>Impossible de vérifier le numéro de Miraglow. Aucun message envoyé.</p>
      <button className="pill dark" onClick={() => location.reload()}>
        Réessayer
      </button>
    </main>
  );
}
