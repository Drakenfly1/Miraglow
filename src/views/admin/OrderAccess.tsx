import { apiFetch } from "../../api.ts";
import { useState, useEffect, useRef } from "react";
import { orders, type Order } from "../../models/office";
import { LockKeyhole, RefreshCw } from "lucide-react";
const url = "/api/admin/orders";
export function useRegistry(enabled: boolean) {
  const [key, setKey] = useState("");
  const [rows, show] = useState<Order[]>();
  const [error, fail] = useState("");
  const [revision, set] = useState(0);
  const version = useRef(0);
  const refresh = () => set((n) => n + 1);
  function lock() {
    version.current++;
    setKey("");
    show(undefined);
    fail("");
  }
  useEffect(() => {
    if (!enabled) {
      lock();
      return;
    }
    if (!key) return;
    const controller = new AbortController();
    let timer: number;
    async function load() {
      const current = ++version.current;
      try {
        const res = await apiFetch(url, {
          cache: "no-store",
          headers: { Authorization: "Bearer " + key },
          signal: controller.signal,
        });
        if (current !== version.current) return;
        if (res.status === 401) {
          lock();
          fail("Clé incorrecte.");
          return;
        }
        if (res.status === 503) {
          lock();
          fail("Configurez MIRAGLOW_QUOTES_KEY sur le serveur.");
          return;
        }
        if (!res.ok) throw Error();
        const value = await res.json();
        if (!Array.isArray(value)) throw Error();
        if (current !== version.current) return;
        show(value);
        fail("");
      } catch {
        if (controller.signal.aborted || current !== version.current) return;
        fail(
          "Synchronisation impossible. Vérifiez le déploiement de l’API Miraglow.",
        );
      }
      timer = window.setTimeout(load, 10000);
    }
    load();
    return () => {
      clearTimeout(timer);
      controller.abort();
      version.current++;
    };
  }, [key, revision, enabled]);
  async function update(o: Order, status: Order["status"]) {
    try {
      const res = await apiFetch(url + "/" + encodeURIComponent(o.id), {
        method: "PATCH",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      if (res.status !== 204) throw Error();
      show((old) => old?.map((v) => (v.id === o.id ? { ...v, status } : v)));
      refresh();
    } catch {
      fail("Le changement de statut n’a pas été enregistré.");
    }
  }
  const legacy = orders().filter(
    (o) => /^MG-[A-F0-9]{8}$/.test(o.id) && !rows?.some((r) => r.id === o.id),
  );
  const [busy, working] = useState(false);
  async function migrate() {
    working(true);
    try {
      for (const record of legacy) {
        const res = await apiFetch(url + "/import", {
          method: "POST",
          headers: {
            Authorization: "Bearer " + key,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(record),
        });
        if (!res.ok || (await res.json()).id !== record.id) throw Error();
      }
      refresh();
    } catch {
      fail("Import incomplet. Vérifiez les commandes locales et réessayez.");
    } finally {
      working(false);
    }
  }
  return {
    rows,
    key,
    setKey,
    lock,
    error,
    refresh,
    legacy,
    migrate,
    busy,
    update,
  };
}
export function OrderAccess({
  registry: r,
}: {
  registry: ReturnType<typeof useRegistry>;
}) {
  return (
    <section className="surface orderAccess">
      {r.rows ? (
        <div className="actions">
          <strong>Commandes du site · {r.rows.length}</strong>
          <button onClick={r.refresh}>
            <RefreshCw /> Actualiser
          </button>
          {r.legacy.length > 0 && (
            <button disabled={r.busy} onClick={r.migrate}>
              Importer les anciennes commandes de ce navigateur (
              {r.legacy.length})
            </button>
          )}
          <button onClick={r.lock}>
            <LockKeyhole />
            Verrouiller
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            r.setKey(String(new FormData(e.currentTarget).get("key")).trim());
            r.refresh();
          }}
        >
          <label>
            Historique partagé
            <input
              type="password"
              name="key"
              required
              autoComplete="off"
              placeholder="Clé privée"
            />
          </label>
          <button className="primary">
            <LockKeyhole />
            Afficher les commandes du site
          </button>
        </form>
      )}
      {r.error && <p role="alert">{r.error}</p>}
    </section>
  );
}
