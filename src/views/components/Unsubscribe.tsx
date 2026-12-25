import { useState } from "react";
import { apiFetch } from "../../api";
export function Unsubscribe() {
  const token = location.hash.slice(1);
  const [state, set] = useState("");
  return (
    <main className="wrap panel" style={{ marginBlock: "10vh", maxWidth: 580 }}>
      <h1>La lettre Miraglow</h1>
      {token === "test" ? (
        <p>Aperçu de désabonnement pour cet e-mail de test.</p>
      ) : !token ? (
        <p>Lien incomplet.</p>
      ) : state === "ok" ? (
        <p role="status">
          Votre demande de désabonnement a été prise en compte.
        </p>
      ) : (
        <>
          <p>Souhaitez-vous arrêter de recevoir nos nouveautés par e-mail ?</p>
          <button
            className="pill dark"
            disabled={state === "busy"}
            onClick={async () => {
              set("busy");
              try {
                const r = await apiFetch(
                  "/api/newsletter/remove/" + encodeURIComponent(token),
                  { method: "POST" },
                );
                if (r.status !== 204) throw Error();
                set("ok");
              } catch {
                set("error");
              }
            }}
          >
            Me désabonner
          </button>
          {state === "error" && (
            <p role="alert">
              Impossible de traiter ce lien. Réessayez plus tard.
            </p>
          )}
        </>
      )}
      <p>
        <a href="/">Retour à la boutique →</a>
      </p>
    </main>
  );
}
