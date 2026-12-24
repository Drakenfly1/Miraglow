import { useState, useEffect } from "react";
import { LockKeyhole } from "lucide-react";
import { periods, type Period, type Traffic } from "../../models/traffic";
import { Loader } from "../components/Loader";

export function useTraffic() {
  const [period, select] = useState<Period>("7d");
  const [key, unlock] = useState("");
  const [data, show] = useState<Traffic>();
  const [error, fail] = useState("");
  useEffect(() => {
    show(undefined);
    if (!key) return;
    const controller = new AbortController();
    let timer: number;
    async function refresh() {
      try {
        const res = await fetch("/api/admin/traffic?period=" + period, {
          headers: { Authorization: "Bearer " + key },
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (res.status === 401) {
          unlock("");
          fail("Clé incorrecte.");
          return;
        }
        if (!res.ok) throw Error();
        const value = await res.json();
        if (controller.signal.aborted) return;
        show(value);
        fail("");
      } catch {
        if (controller.signal.aborted) return;
        show(undefined);
        fail("Trafic indisponible. Vérifiez le serveur et la clé d’accès.");
      }
      timer = window.setTimeout(refresh, 15000);
    }
    refresh();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [period, key]);
  return { period, select, key, unlock, data, error, fail };
}
export function TrafficPanel({
  state,
}: {
  state: ReturnType<typeof useTraffic>;
}) {
  const { period, select, key, unlock, data, error, fail } = state;
  const [metric, set] = useState<"views" | "visits">("views");
  const max = Math.max(...(data?.bars.map((b) => b[metric]) ?? []), 1);
  return (
    <section className="surface traffic">
      <div className="actions">
        <h2>Trafic du site</h2>
        <select
          aria-label="Période"
          value={period}
          onChange={(e) => select(e.target.value as Period)}
        >
          {Object.entries(periods).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      {!key ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fail("");
            unlock(String(new FormData(e.currentTarget).get("key")).trim());
          }}
        >
          <label>
            Clé privée des devis
            <input type="password" name="key" required autoComplete="off" />
          </label>
          <button className="primary">
            <LockKeyhole />
            Afficher le trafic
          </button>
        </form>
      ) : (
        <>
          {data ? (
            <>
              <div className="trafficTabs">
                {(["views", "visits"] as const).map((k) => (
                  <button
                    key={k}
                    aria-pressed={metric === k}
                    onClick={() => set(k)}
                  >
                    {data[k]} {k === "views" ? "pages vues" : "visites"}
                  </button>
                ))}
              </div>
              <div className="histogram">
                {data.bars.map((b, i) => (
                  <div key={i} title={b.label + " · " + b[metric]}>
                    <div style={{ height: (b[metric] / max) * 83 + "%" }}>
                      {b[metric] > 0 && data.bars.length <= 12 && (
                        <b>{b[metric]}</b>
                      )}
                    </div>
                    <small>
                      {i % Math.ceil(data.bars.length / 5) === 0 ? b.label : ""}
                    </small>
                  </div>
                ))}
              </div>
            </>
          ) : (
            !error && <Loader />
          )}
          <div className="actions">
            <small>Douala · Actualisation toutes les 15 s</small>
            <button
              onClick={() => {
                unlock("");
                fail("");
              }}
            >
              Verrouiller
            </button>
          </div>
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
