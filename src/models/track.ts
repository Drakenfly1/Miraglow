import { read, save, localId } from "./office.ts";
import { apiFetch } from "../api.ts";
let fallback: { token: string; at: number } | null = null;
export function track() {
  let pending = true;
  function send() {
    if (document.hidden) return;
    const now = Date.now();
    const previous = read<{ token: string; at: number } | null>(
      "presence",
      fallback,
    );
    const token =
      previous && now - previous.at < 1800000 ? previous.token : localId();
    try {
      save("presence", { token, at: now });
      if (pending)
        save("views", [
          ...read<number[]>("views", [])
            .filter((t) => now - t < 367 * 86400000)
            .slice(-19999),
          now,
        ]);
    } catch {
      fallback = { token, at: now };
    }
    void apiFetch("/api/traffic", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, view: pending }),
    }).catch(() => {});
    pending = false;
  }
  send();
  const timer = setInterval(send, 25000);
  document.addEventListener("visibilitychange", send);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", send);
  };
}
