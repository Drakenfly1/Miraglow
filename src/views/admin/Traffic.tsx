import { apiFetch, cloudApi } from "../../api.ts";
import { useState, useEffect } from "react";
import {
  periods,
  browserReport,
  type Period,
  type Traffic,
} from "../../models/traffic";
import { read } from "../../models/office";
function local(period: Period) {
  return browserReport(
    read<number[]>("views", []),
    read("presence", { at: 0 }).at,
    period,
  );
}
export function useTraffic() {
  const [period, select] = useState<Period>("7d");
  const [data, show] = useState(() => local(period));
  const [access, setAccess] = useState<
    "checking" | "locked" | "remote" | "offline" | "config"
  >("checking");
  const [error, fail] = useState("");
  const [attempt, submit] = useState({ key: "" });
  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    let shared = false;
    const signal = controller.signal;
    async function refresh() {
      let again = false;
      try {
        const res = await apiFetch("/api/admin/traffic?period=" + period, {
          cache: "no-store",
          headers: attempt.key
            ? { Authorization: "Bearer " + attempt.key }
            : {},
          signal,
        });
        if (signal.aborted) return;
        if (res.status === 429) {
          setAccess("locked");
          fail("Trop de tentatives. Réessayez dans une minute.");
        } else if (res.status === 401) {
          setAccess("locked");
          fail(attempt.key ? "Clé incorrecte." : "");
        } else if (res.status === 503) setAccess("config");
        else {
          if (!res.ok) throw Error();
          const value: Traffic = await res.json();
          if (!Array.isArray(value.bars)) throw Error();
          if (signal.aborted) return;
          show(value);
          setAccess("remote");
          fail("");
          again = true;
        }
      } catch {
        if (signal.aborted) return;
        setAccess("offline");
      }
      shared = again;
      if (!again) show(local(period));
      if (!cloudApi && attempt.key && again) {
        submit({ key: "" });
        return;
      }
      timer = window.setTimeout(again ? refresh : sync, 15000);
    }
    refresh();
    function sync() {
      if (!shared) {
        show(local(period));
        clearTimeout(timer);
        timer = window.setTimeout(sync, 15000);
      }
    }
    window.addEventListener("storage", sync);
    return () => {
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener("storage", sync);
    };
  }, [period, attempt]);
  return {
    period,
    select,
    data,
    access,
    remote: access === "remote",
    error,
    submit,
  };
}
export function TrafficPanel({
  state,
}: {
  state: ReturnType<typeof useTraffic>;
}) {
  const { period, select, data, access, remote, error, submit } = state;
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
      <small>
        {remote ? "Tous les visiteurs du site" : "Ce navigateur uniquement"} ·
        Douala
      </small>
      <div className="trafficTabs">
        {(["views", "visits"] as const).map((k) => (
          <button key={k} aria-pressed={metric === k} onClick={() => set(k)}>
            {data[k]}{" "}
            {k === "views"
              ? data[k] === 1
                ? "page vue"
                : "pages vues"
              : data[k] === 1
                ? "visite"
                : "visites"}
          </button>
        ))}
      </div>
      <div className="histogram">
        {data.bars.map((b, i) => (
          <div key={i} title={b.label + " · " + b[metric]}>
            <div style={{ height: (b[metric] / max) * 83 + "%" }}>
              {b[metric] > 0 && data.bars.length <= 12 && <b>{b[metric]}</b>}
            </div>
            <small>
              {i % Math.ceil(data.bars.length / 5) === 0 ? b.label : ""}
            </small>
          </div>
        ))}
      </div>
      {remote ? (
        <small>Actualisation toutes les 15 secondes</small>
      ) : access === "locked" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit({
              key: String(new FormData(e.currentTarget).get("key")).trim(),
            });
          }}
        >
          <label>
            Accéder au trafic de tout le site
            <input
              type="password"
              name="key"
              required
              placeholder="Clé privée des devis"
              autoComplete="off"
            />
          </label>
          <button className="primary">Afficher le trafic du site</button>
        </form>
      ) : (
        access !== "checking" && (
          <>
            <p>
              {access === "config"
                ? "Clé serveur MIRAGLOW_QUOTES_KEY non configurée."
                : "Serveur de statistiques inaccessible. Vérifiez le déploiement de l’API."}
            </p>
            <button onClick={() => submit({ key: "" })}>Réessayer</button>
          </>
        )
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
