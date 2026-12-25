import { apiFetch } from "../api.ts";
import { orders, save, type Order } from "../models/office";

const active = new Map<string, Promise<boolean>>();
export function submitOrder(order: Order) {
  const existing = active.get(order.id);
  if (existing) return existing;
  const body = JSON.stringify({
    id: order.id,
    customer: order.customer,
    items: order.items,
    currency: order.currency,
  });
  const request = apiFetch(
    "/api/orders",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      signal: AbortSignal.timeout?.(15000),
    },
    order.owner,
  )
    .then(async (response) => {
      if (!response.ok || (await response.json()).id !== order.id) return false;
      try {
        save(
          "orders",
          orders()
            .filter((o) => !order.owner || o.id !== order.id)
            .map((o) => (o.id === order.id ? { ...o, pending: false } : o)),
        );
      } catch {
        /* Le serveur a reçu la commande. */
      }
      window.dispatchEvent(
        new CustomEvent("order-synced", { detail: order.id }),
      );
      return true;
    })
    .catch(() => false)
    .finally(() => active.delete(order.id));
  active.set(order.id, request);
  return request;
}
export function retryOrders(owner?: string) {
  function retry() {
    if (navigator.onLine && !document.hidden)
      for (const order of orders()
        .filter((o) => o.pending && (!o.owner || o.owner === owner))
        .slice(0, 10))
        void submitOrder(order);
  }
  retry();
  const timer = setInterval(retry, 60000);
  window.addEventListener("online", retry);
  document.addEventListener("visibilitychange", retry);
  return () => {
    clearInterval(timer);
    window.removeEventListener("online", retry);
    document.removeEventListener("visibilitychange", retry);
  };
}
