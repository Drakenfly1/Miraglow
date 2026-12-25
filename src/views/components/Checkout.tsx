import { useMember } from "../../controllers/auth";
import { changes } from "../../models/catalog";
import { submitOrder } from "../../controllers/orders";
import { useState, useEffect } from "react";
import { MessageCircle } from "lucide-react";
import { useShop } from "../../controllers/shop";
import {
  localId,
  orders,
  save,
  whatsapp,
  type Order,
} from "../../models/office";
export function Checkout({ summary }: { summary: string }) {
  const member = useMember();
  const { profile, lines, total, currency } = useShop();
  const [order, set] = useState<Order>();
  const [sync, state] = useState("sending");
  useEffect(() => {
    if (!order) return;
    function check(e: Event) {
      if ((e as CustomEvent).detail === order?.id) state("sent");
    }
    window.addEventListener("order-synced", check);
    return () => window.removeEventListener("order-synced", check);
  }, [order]);
  function send(record: Order) {
    state("sending");
    submitOrder(record).then((ok) => state(ok ? "sent" : "failed"));
  }
  if (order)
    return (
      <div>
        <p role="status">
          Commande {order.id} ·{" "}
          {sync === "sent"
            ? "Enregistrée chez Miraglow."
            : sync === "sending"
              ? "Enregistrement en cours…"
              : "Enregistrement serveur impossible."}{" "}
          Finalisez l’envoi dans WhatsApp.
        </p>
        {sync === "failed" && (
          <button className="pill" onClick={() => send(order)}>
            Réessayer l’enregistrement
          </button>
        )}
        <a
          className="pill dark"
          href={whatsapp(order.message)}
          target="_blank"
          rel="noreferrer"
        >
          Rouvrir WhatsApp
        </a>
      </div>
    );
  return (
    <form
      className="mgCheckout"
      onSubmit={(e) => {
        e.preventDefault();
        const customer =
          String(new FormData(e.currentTarget).get("customer")).trim() ||
          "Client";
        const id = "MG-" + localId().toUpperCase();
        const message = [
          "Bonjour Miraglow, je souhaite commander.",
          customer,
          id,
          summary,
        ].join("\n");
        const record: Order = {
          id,
          customer,
          pending: true,
          owner: member?.id,
          message,
          date: Date.now(),
          status: "À confirmer",
          base: "XAF",
          total,
          currency,
          items: lines.map(({ product, qty }) => ({
            id: product.id,
            custom: !!changes[product.id],
            price: product.price,
            name: product.brand + " " + product.name,
            size: product.size,
            color: product.color,
            qty,
          })),
        };
        try {
          save("orders", [record, ...orders()]);
        } catch {
          // Le serveur peut enregistrer même si le stockage local est plein.
        }
        set(record);
        send(record);
        window.open(whatsapp(message), "_blank", "noopener,noreferrer");
      }}
    >
      <label>
        Prénom (facultatif)
        <input name="customer" maxLength={50} defaultValue={profile} />
      </label>
      <button className="pill dark">
        <MessageCircle />
        Commander sur WhatsApp
      </button>
      <small>
        Votre prénom et votre sélection seront transmis à Miraglow pour le suivi
        de la commande.
      </small>
    </form>
  );
}
