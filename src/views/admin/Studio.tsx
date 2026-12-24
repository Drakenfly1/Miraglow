import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Download, WandSparkles } from "lucide-react";
import { cutout } from "../../controllers/studio";
const defaults = {
  Fond: 32,
  Rotation: 0,
  Perspective: 0,
  Zoom: 100,
  Lumière: 106,
  Contraste: 108,
};
const ranges = {
  Fond: [0, 140],
  Rotation: [-180, 180],
  Perspective: [-35, 35],
  Zoom: [40, 160],
  Lumière: [60, 155],
  Contraste: [60, 160],
};
export function Studio({ apply }: { apply: (url: string) => void }) {
  const [src, set] = useState<HTMLCanvasElement>(),
    [error, fail] = useState(""),
    [options, change] = useState(defaults),
    [color, bg] = useState("#ffffff"),
    [original, compare] = useState(false);
  const ref = useRef<HTMLCanvasElement>(null);
  const subject = useMemo(
    () => src && cutout(src, options.Fond),
    [src, options.Fond],
  );
  useEffect(() => {
    if (!subject || !src || !ref.current) return;
    const c = ref.current.getContext("2d")!;
    c.save();
    c.fillStyle = color;
    c.fillRect(0, 0, 900, 900);
    const { canvas, w, h, left, top, angle } = subject;
    c.translate(450, 450);
    if (original) {
      const scale = 880 / Math.max(src.width, src.height);
      c.scale(scale, scale);
      c.drawImage(src, -src.width / 2, -src.height / 2);
    } else {
      const scale = ((730 / Math.max(w, h)) * options.Zoom) / 100;
      c.scale(scale, scale);
      c.rotate(angle + (options.Rotation * Math.PI) / 180);
      c.filter =
        "brightness(" +
        options.Lumière +
        "%) contrast(" +
        options.Contraste +
        "%)";
      const layer = document.createElement("canvas");
      layer.width = Math.ceil(w * 1.4);
      layer.height = h;
      const ctx = layer.getContext("2d")!;
      for (let y = 0; y < h; y++) {
        const width = w * (1 + (options.Perspective / 100) * (1 - (2 * y) / h));
        ctx.drawImage(
          canvas,
          left,
          top + y,
          w,
          1,
          (layer.width - width) / 2,
          y,
          width,
          1,
        );
      }
      c.shadowColor = "rgba(48,35,16,.15)";
      c.shadowBlur = 16;
      c.shadowOffsetY = 12;
      c.drawImage(layer, -layer.width / 2, -h / 2);
    }
    c.restore();
  }, [subject, options, color, original, src]);
  return (
    <div className="studio">
      <label className="upload">
        <Camera />
        Importer une photo
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const img = await createImageBitmap(file);
              const ratio = Math.min(1, 1400 / Math.max(img.width, img.height));
              const canvas = document.createElement("canvas");
              canvas.width = Math.max(1, Math.round(img.width * ratio));
              canvas.height = Math.max(1, Math.round(img.height * ratio));
              const ctx = canvas.getContext("2d")!;
              ctx.fillStyle = "white";
              ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              img.close();
              set(canvas);
              change(defaults);
              compare(false);
              fail("");
            } catch {
              fail("Photo illisible. Essayez une photo JPEG, PNG ou WebP.");
            }
          }}
        />
      </label>
      <p>
        Photographiez le produit entier sur un fond uni contrasté. Réglez « Fond
        » à zéro pour garder le décor.
      </p>
      {error && <p role="alert">{error}</p>}
      {src && (
        <>
          <canvas width={900} height={900} ref={ref} />
          <div className="actions">
            <button type="button" onClick={() => compare(!original)}>
              {original ? "Voir le rendu" : "Voir l’original"}
            </button>
            <button
              type="button"
              onClick={() => {
                compare(false);
                change(defaults);
                bg("#ffffff");
              }}
            >
              <WandSparkles />
              Auto
            </button>
          </div>
          {(Object.keys(options) as (keyof typeof options)[]).map((k) => (
            <label className="slider" key={k}>
              {k}
              <input
                type="range"
                min={ranges[k][0]}
                max={ranges[k][1]}
                value={options[k]}
                onChange={(e) => {
                  compare(false);
                  change({ ...options, [k]: +e.target.value });
                }}
              />
              {options[k]}
            </label>
          ))}
          <label>
            Couleur du fond
            <input
              type="color"
              value={color}
              onChange={(e) => {
                compare(false);
                bg(e.target.value);
              }}
            />
          </label>
          <div className="actions">
            <button
              type="button"
              className="primary"
              disabled={original}
              onClick={() => apply(ref.current!.toDataURL("image/webp", 0.89))}
            >
              Utiliser la photo
            </button>
            <button
              type="button"
              disabled={original}
              onClick={() => {
                const a = document.createElement("a");
                a.download = "miraglow.png";
                a.href = ref.current!.toDataURL();
                a.click();
              }}
            >
              <Download /> PNG
            </button>
          </div>
        </>
      )}
    </div>
  );
}
