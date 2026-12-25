import { useState } from "react";
import { labels } from "../../models/catalog";
import { Brand } from "../components/Brand";
import { saveLogo, useLogos } from "../../controllers/logos";

async function thumbnail(file: File) {
  if (
    file.size > 5000000 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Choisissez un PNG, JPG ou WebP de 5 Mo maximum.");
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 600 / bitmap.width, 300 / bitmap.height);
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const url = canvas.toDataURL("image/webp", 0.94);
  if (url.length > 64000)
    throw Error("Ce logo est trop lourd. Utilisez une image plus simple.");
  return url;
}
export function BrandEditor() {
  const logos = useLogos();
  const [brand, select] = useState(labels[0]),
    [preview, set] = useState(""),
    [busy, work] = useState(false),
    [notice, say] = useState("");
  return (
    <form
      className="surface merch brandEditor"
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const secret = form.elements.namedItem("key") as HTMLInputElement;
        if (!preview && !logos.has(brand)) return;
        if (
          !preview &&
          !confirm(
            "Rétablir le visuel initial de " +
              brand +
              " pour tous les visiteurs ?",
          )
        )
          return;
        work(true);
        try {
          await saveLogo(brand, preview || null, secret.value);
          secret.value = "";
          set("");
          say("Visuel publié pour " + brand + ".");
        } catch (error) {
          say(
            error instanceof Error ? error.message : "Publication impossible.",
          );
        } finally {
          work(false);
        }
      }}
    >
      <h2>Logos des marques</h2>
      <div className="pair">
        <label>
          Marque
          <select
            disabled={busy}
            value={brand}
            onChange={(e) => {
              select(e.target.value);
              set("");
              say("");
            }}
          >
            {labels.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <div className="brandSample">
          {preview ? (
            <img className="wordmark" src={preview} alt={brand} />
          ) : (
            <Brand name={brand} />
          )}
        </div>
      </div>
      <label>
        Logo · PNG, JPG ou WebP (5 Mo maximum)
        <input
          type="file"
          disabled={busy}
          accept="image/png,image/jpeg,image/webp"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            e.target.value = "";
            work(true);
            say("");
            set("");
            try {
              set(await thumbnail(file));
            } catch (err) {
              say(err instanceof Error ? err.message : "Image illisible.");
            } finally {
              work(false);
            }
          }}
        />
      </label>
      <label>
        Clé privée administrateur
        <input type="password" name="key" required autoComplete="off" />
      </label>
      <div className="actions">
        <button
          disabled={busy || (!preview && !logos.has(brand))}
          className="primary"
        >
          {!preview && logos.has(brand)
            ? "Rétablir le visuel initial"
            : "Publier le logo"}
        </button>
        {preview && (
          <button type="button" disabled={busy} onClick={() => set("")}>
            Annuler
          </button>
        )}
        <span role="status">{notice}</span>
      </div>
    </form>
  );
}
