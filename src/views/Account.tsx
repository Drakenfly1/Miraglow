import { lazy } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { account, auth, logout, useMember } from "../controllers/auth";
import { formatPrice } from "../models/currency";
import "../styles/account.css";

async function thumbnail(file: File) {
  if (file.size > 8000000) throw Error();
  const image = await createImageBitmap(file);
  const c = document.createElement("canvas");
  c.width = c.height = 180;
  const size = Math.min(image.width, image.height);
  c.getContext("2d")!.drawImage(
    image,
    (image.width - size) / 2,
    (image.height - size) / 2,
    size,
    size,
    0,
    0,
    180,
    180,
  );
  image.close();
  return c.toDataURL("image/jpeg", 0.8);
}

const LoginFrame = lazy(() => import("./admin/LoginFrame"));
export default function Account({
  admin = false,
  reset = false,
  onLogin,
}: {
  admin?: boolean;
  reset?: boolean;
  onLogin?: (id: string) => void;
}) {
  const member = useMember();
  const [visible, toggle] = useState(false);
  const [mode, choose] = useState(
    reset ? "Modifier le mot de passe" : "Se connecter",
  );
  const [message, say] = useState("");
  const [busy, wait] = useState(false);
  const [avatar, setPhoto] = useState(member?.profile?.avatar || "");
  const [subscribed, subscribe] = useState(member?.subscribed || false);
  const [orders, setOrders] = useState(member?.orders || []);
  const signup = mode === "Créer un compte",
    forgot = mode === "Mot de passe oublié";
  const redirectTo = location.origin + "/auth/callback";
  useEffect(() => {
    if (!member || admin || reset) return;
    const refresh = () =>
      account(member.id)
        .then((data) => setOrders(data.orders))
        .catch(() => say("Historique indisponible. Réessayez plus tard."));
    refresh();
    window.addEventListener("order-synced", refresh);
    return () => window.removeEventListener("order-synced", refresh);
  }, [member, admin, reset]);
  async function run(action: () => Promise<void>) {
    wait(true);
    say("");
    try {
      await action();
    } catch {
      say(
        "Opération impossible. Vérifiez vos informations et votre connexion.",
      );
    } finally {
      wait(false);
    }
  }
  const status = <span role="status">{message}</span>;
  const exit = (
    <button className="pill dark" onClick={logout}>
      Se déconnecter
    </button>
  );
  if (reset && !member)
    return (
      <LoginFrame>
        <h1>Lien invalide ou expiré</h1>
        <Link to="/compte">Demander un nouveau lien</Link>
      </LoginFrame>
    );
  if (!member || reset || onLogin) {
    return (
      <LoginFrame>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (busy || !e.currentTarget.reportValidity()) return;
            const data = new FormData(e.currentTarget);
            const email = String(data.get("email")).trim(),
              password = String(data.get("password") ?? "");
            if ((!reset && !email) || (!forgot && !password.trim())) {
              say("Remplissez les champs obligatoires.");
              return;
            }
            void run(async () => {
              const login =
                !reset && !forgot && !signup
                  ? await auth.signInWithPassword({ email, password })
                  : null;
              const result =
                login ??
                (reset
                  ? await auth.updateUser({ password })
                  : forgot
                    ? await auth.resetPasswordForEmail(email, {
                        redirectTo: location.origin + "/reinitialisation",
                      })
                    : await auth.signUp({
                        email,
                        password,
                        options: { emailRedirectTo: redirectTo },
                      }));
              const { error } = result;
              if (error) {
                say(
                  error.status === 429
                    ? "Trop de tentatives. Réessayez plus tard."
                    : error.code === "weak_password"
                      ? "Choisissez un mot de passe plus robuste."
                      : "Vérifiez vos identifiants et la confirmation de votre adresse e-mail.",
                );
                return;
              }
              if (login?.data.session) onLogin?.(login.data.session.user.id);
              if (reset) location.replace("/compte");
              else if (forgot || signup)
                say(
                  "Consultez votre messagerie et ouvrez le lien dans ce même navigateur.",
                );
            });
          }}
        >
          <small>{admin ? "ESPACE DE GESTION" : "MON ESPACE MIRAGLOW"}</small>
          <h1>{forgot || signup || reset ? mode : "Bon retour"}</h1>
          {!forgot && !signup && !reset && (
            <p>
              {admin
                ? "Retrouvez votre boutique Miraglow."
                : "Retrouvez vos favoris et vos commandes."}
            </p>
          )}
          {!reset && (
            <label>
              Adresse e-mail
              <input
                type="email"
                placeholder={admin ? "vous@miraglow.fr" : undefined}
                name="email"
                autoComplete="email"
                required
              />
            </label>
          )}
          {!forgot && (
            <>
              <label htmlFor="authPassword">
                {reset ? "Nouveau mot de passe" : "Mot de passe"}
              </label>
              <div className="password">
                <input
                  id="authPassword"
                  type={visible ? "text" : "password"}
                  name="password"
                  required
                  minLength={signup || reset ? 10 : 1}
                  autoComplete={
                    signup || reset ? "new-password" : "current-password"
                  }
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  aria-label={
                    visible
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  onClick={() => toggle(!visible)}
                >
                  {visible ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {(signup || reset) && <p>10 caractères minimum</p>}
            </>
          )}
          <button type="submit" className="primary" disabled={busy}>
            {forgot ? "Recevoir le lien" : mode}
            <ArrowRight />
          </button>
          {status}
        </form>
        {!reset && (
          <>
            {!admin && import.meta.env.VITE_GOOGLE_AUTH === "true" && (
              <button
                className="pill"
                onClick={() =>
                  run(async () => {
                    const { error } = await auth.signInWithOAuth({
                      provider: "google",
                      options: { redirectTo },
                    });
                    if (error) throw error;
                  })
                }
              >
                Continuer avec Google
              </button>
            )}
            {["Se connecter", "Créer un compte", "Mot de passe oublié"]
              .filter(
                (item) =>
                  item !== mode && (!admin || item !== "Créer un compte"),
              )
              .map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    toggle(false);
                    choose(item);
                    say("");
                  }}
                >
                  {item}
                </button>
              ))}
          </>
        )}
      </LoginFrame>
    );
  }
  if (member.failed || admin)
    return (
      <section className="personal">
        <article>
          <h1>
            {member.failed
              ? "Profil indisponible"
              : "Accès réservé aux administrateurs"}
          </h1>
          <Link to="/">Retour en boutique</Link>
          <button onClick={() => location.reload()}>Réessayer</button>
          {exit}
        </article>
      </section>
    );
  return (
    <section className="personal signed">
      <article>
        <h1>Mon profil</h1>
        <span>{member.email}</span>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            const profile = {
              first: String(data.get("first")).trim(),
              phone: String(data.get("phone")).trim(),
              address: String(data.get("address")).trim(),
              avatar,
            };
            void run(async () => {
              await account(member.id, { profile });
              member.profile = profile;
              say("Profil enregistré.");
            });
          }}
        >
          <label>
            {avatar && (
              <img width="86" height="86" src={avatar} alt="Portrait" />
            )}
            Photo de profil
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void run(async () => setPhoto(await thumbnail(file)));
              }}
            />
            <small>JPG, PNG ou WebP · 8 Mo maximum</small>
          </label>
          {avatar && (
            <button type="button" onClick={() => setPhoto("")}>
              Retirer la photo
            </button>
          )}
          <label>
            Prénom
            <input
              name="first"
              autoComplete="given-name"
              maxLength={45}
              defaultValue={member.profile?.first}
            />
          </label>
          <label>
            Téléphone
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={30}
              defaultValue={member.profile?.phone}
            />
          </label>
          <label>
            Adresse
            <input
              name="address"
              autoComplete="street-address"
              maxLength={300}
              defaultValue={member.profile?.address}
            />
          </label>
          <button className="pill dark" disabled={busy}>
            Enregistrer mon profil
          </button>
        </form>
        <label className="consent">
          <input
            type="checkbox"
            checked={subscribed}
            disabled={busy}
            onChange={() =>
              run(async () => {
                await account(member.id, { subscribed: !subscribed });
                member.subscribed = !subscribed;
                subscribe(!subscribed);
                say("Préférence enregistrée.");
              })
            }
          />
          Recevoir la lettre Miraglow
        </label>
        {status}
      </article>
      <article>
        <h2>Mes commandes</h2>
        {!orders.length && <p>Aucune commande associée à ce compte.</p>}
        {orders.map((o) => (
          <details key={o.id}>
            <summary>
              {new Date(o.date).toLocaleDateString("fr-FR")} · {o.status} ·{" "}
              {formatPrice(o.total, o.currency)}
            </summary>
            <small>{o.id}</small>
            {o.items.map((item, i) => (
              <div key={i}>
                {item.qty} × {item.name || item.id} {item.size} {item.color}
              </div>
            ))}
          </details>
        ))}
        <Link className="pill" to="/favoris">
          Mes favoris
        </Link>
        {member.isAdmin && <Link to="/dashboard">Administration ↗</Link>}
        {exit}
      </article>
    </section>
  );
}
