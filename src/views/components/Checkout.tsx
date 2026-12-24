import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { useShop } from "../../controllers/shop";
import {
  localId,
  orders,
  save,
  phone,
  whatsapp,
  type Order,
} from "../../models/office";
export function Checkout({ summary }: { summary: string }) {
  const { profile, lines, total, currency } = useShop();
  const [order, set] = useState<Order>();
  const [error, fail] = useState(false);
  if (order)
    return (
      <div>
        <p role="status">
          Commande {order.id} enregistrée sur cet appareil. Envoyez le message
          dans WhatsApp pour la transmettre à Miraglow.
        </p>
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
        const id = "MG-" + localId().slice(0, 8).toUpperCase();
        const message = [
          "Bonjour Miraglow, je souhaite commander.",
          customer,
          id,
          summary,
        ].join("\n");
        const record: Order = {
          id,
          customer,
          message,
          date: Date.now(),
          status: "À confirmer",
          base: "XAF",
          total,
          currency,
          items: lines.map(({ product, qty }) => ({
            id: product.id,
            size: product.size,
            color: product.color,
            qty,
          })),
        };
        try {
          save("orders", [record, ...orders()]);
        } catch {
          fail(true);
          return;
        }
        set(record);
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
        Enregistrée dans ce navigateur. Confirmez l’envoi au +{phone()} dans
        WhatsApp.
      </small>
      {error && (
        <p role="alert">
          Stockage plein ou indisponible. Libérez de l’espace puis réessayez.
        </p>
      )}
    </form>
  );
}
