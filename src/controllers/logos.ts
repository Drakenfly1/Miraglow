import { useSyncExternalStore } from "react";
import { apiFetch } from "../api";
const listeners = new Set<() => void>();
let logos = new Map<string, string>();
let ready = false;
let generation = 0;
function publish(next: Map<string, string>) {
  logos = next;
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export function useLogos() {
  return useSyncExternalStore(subscribe, () => logos);
}
export async function loadLogos() {
  const request = ++generation;
  try {
    const res = await apiFetch("/api/logos", { cache: "no-store" });
    if (!res.ok) return;
    const rows: { brand: string; image: string }[] = await res.json();
    if (request === generation) {
      const next = new Map(rows.map((r) => [r.brand, r.image]));
      ready = true;
      publish(next);
    }
  } catch {
    /* Retain bundled marks when the network is unavailable. */
  }
}
export async function saveLogo(
  brand: string,
  image: string | null,
  key: string,
) {
  const response = await apiFetch("/api/admin/logos", {
    method: "PATCH",
    headers: {
      Authorization: "Bearer " + key.trim(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ brand, image }),
  });
  if (response.status !== 204)
    throw Error(
      response.status === 401
        ? "Clé privée incorrecte."
        : "Publication impossible. Vérifiez la configuration du serveur.",
    );
  generation++;
  const next = new Map(logos);
  if (image) next.set(brand, image);
  else next.delete(brand);
  publish(next);
  if (!ready) void loadLogos();
}
