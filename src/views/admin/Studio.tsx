import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, Download, WandSparkles } from "lucide-react";
import {
  enhance,
  sharpen,
  isolate,
  type Point,
} from "../../controllers/studio";
const defaults = {
  Fond: 50,
  Rotation: 0,
  Perspective: 0,
  Zoom: 100,
  Lumière: 103,
  Contraste: 108,
  Netteté: 35,
};
const ranges = {
  Fond: [0, 100],
  Rotation: [-180, 180],
  Perspective: [-35, 35],
  Zoom: [40, 160],
  Lumière: [60, 155],
  Contraste: [60, 160],
  Netteté: [0, 150],
};
export function Studio({ apply }: { apply: (url: string) => void }) {
  const [src, set] = useState<HTMLCanvasElement>(),
    [error, fail] = useState(""),
    [options, change] = useState(defaults),
    [color, bg] = useState("#ffffff"),
    [original, compare] = useState(false);
  const [hd, quality] = useState(false);
  const [stage, setStage] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const [mask, setMask] = useState<Uint8ClampedArray>(),
    [busy, loading] = useState(false),
    [mode, select] = useState("IA"),
    [points, trace] = useState<Point[]>([]),
    [drawing, draw] = useState(false),
    [transparent, clear] = useState(true);
  const subject = useMemo(
    () =>
      src &&
      !drawing &&
      !busy &&
      isolate(src, mode, options.Fond, mask, points),
    [src, mode, options.Fond, mask, points, drawing, busy],
  );
  const layerSource = useMemo(
    () =>
      subject ? (hd ? enhance(subject.canvas) : subject.canvas) : undefined,
    [subject, hd],
  );
  async function detect(canvas: HTMLCanvasElement) {
    loading(true);
    setStage("Préparation de la photo…");
    fail("");
    try {
      const { segment } = await import("../../controllers/segment");
      setMask(await segment(canvas, setStage));
      select("IA");
    } catch (cause) {
      select("Source");
      const reason = cause instanceof Error ? cause.message : "";
      fail(
        reason.startsWith("Chargement du") ||
          reason.startsWith("Moteur WebAssembly")
          ? reason
          : reason === "Sujet indistinct"
            ? "Produit difficile à distinguer. Essayez le tracé manuel."
            : "Le moteur IA n’a pas démarré. Réessayez ou rechargez la page.",
      );
    } finally {
      loading(false);
    }
  }
  useEffect(() => {
    if (!subject || !src || !ref.current || drawing || busy) return;
    const c = ref.current.getContext("2d")!;
    c.save();
    c.scale(c.canvas.width / 900, c.canvas.height / 900);
    c.imageSmoothingQuality = "high";
    c.clearRect(0, 0, 900, 900);
    if (!transparent) {
      c.fillStyle = color;
      c.fillRect(0, 0, 900, 900);
    }
    const { w, h, left, top, angle } = subject;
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
          layerSource!,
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
      sharpen(layer, options.Netteté + (hd ? 35 : 0));
      if (!transparent) c.shadowColor = "rgba(48,35,16,.15)";
      c.shadowBlur = 16;
      c.shadowOffsetY = 12;
      c.drawImage(layer, -layer.width / 2, -h / 2);
    }
    c.restore();
  }, [
    hd,
    layerSource,
    subject,
    options,
    color,
    original,
    src,
    drawing,
    busy,
    transparent,
  ]);
  return (
    <div className="studio">
      <label className="upload">
        <Camera />
        Importer une photo
        <input
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const img = await createImageBitmap(file);
              const ratio = Math.min(1, 2000 / Math.max(img.width, img.height));
              const canvas = document.createElement("canvas");
              canvas.width = Math.max(1, Math.round(img.width * ratio));
              canvas.height = Math.max(1, Math.round(img.height * ratio));
              const ctx = canvas.getContext("2d")!;

              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              img.close();
              set(canvas);
              trace([]);
              draw(false);
              setMask(undefined);
              clear(true);
              const pixels = ctx.getImageData(
                0,
                0,
                canvas.width,
                canvas.height,
              ).data;
              if (pixels.some((v, i) => i % 4 === 3 && v === 0))
                select("Source");
              else void detect(canvas);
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
        Le détourage IA se fait sur cet appareil. Si une main reste visible,
        choisissez « Tracé » pour délimiter le produit.
      </p>
      {error && (
        <p role="alert">
          {error}{" "}
          {src && !busy && (
            <button type="button" onClick={() => detect(src)}>
              Relancer le détourage
            </button>
          )}
        </p>
      )}
      {busy && (
        <div role="status" className="generating">
          <div>
            <img
              alt=""
              ref={(node) => {
                if (node && !node.src && src)
                  node.src = src.toDataURL("image/webp", 0.65);
              }}
            />
            <i />
          </div>
          <strong>
            <WandSparkles />
            {stage}
          </strong>
          <small>
            Traitement sur cet appareil · La première utilisation charge le
            modèle.
          </small>
        </div>
      )}
      {src && !busy && (
        <>
          <div className="toolsMask">
            {["IA", "Uni", "Tracé", "Source"].map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={m === mode}
                onClick={() => {
                  compare(false);
                  draw(m === "Tracé");
                  select(m);
                  if (m === "IA" && !mask) void detect(src);
                }}
              >
                {m === "Uni" ? "Fond uni" : m}
              </button>
            ))}
          </div>
          {drawing ? (
            <>
              <p>
                Placez des points autour du produit, y compris sur les arrondis.
                Le dernier point rejoint le premier.
              </p>
              <div
                className="outlinePad"
                style={{ aspectRatio: src.width + "/" + src.height }}
              >
                <img
                  alt="Photo à détourer"
                  ref={(el) => {
                    if (el && !el.src) el.src = src.toDataURL();
                  }}
                />
                <svg
                  viewBox="0 0 1000 1000"
                  preserveAspectRatio="none"
                  onClick={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    trace([
                      ...points,
                      [
                        (e.clientX - r.left) / r.width,
                        (e.clientY - r.top) / r.height,
                      ],
                    ]);
                  }}
                >
                  <polygon
                    points={points
                      .map(([x, y]) => x * 1000 + "," + y * 1000)
                      .join(" ")}
                    stroke="#acf564"
                    strokeWidth="4"
                    fill="#163c2233"
                  />
                  {points.map(([x, y], i) => (
                    <circle
                      key={i}
                      cx={x * 1000}
                      cy={y * 1000}
                      r="9"
                      fill="white"
                      stroke="#25462a"
                      strokeWidth="3"
                    />
                  ))}
                </svg>
              </div>
              <div className="actions">
                <button
                  type="button"
                  onClick={() => trace(points.slice(0, -1))}
                >
                  Annuler le point
                </button>
                <button type="button" onClick={() => trace([])}>
                  Effacer
                </button>
                <button
                  className="primary"
                  disabled={points.length < 3}
                  type="button"
                  onClick={() => draw(false)}
                >
                  Découper
                </button>
              </div>
            </>
          ) : !subject ? (
            <p>Produit non détecté. Essayez le tracé manuel.</p>
          ) : (
            <>
              <canvas
                width={hd ? 1600 : 900}
                height={hd ? 1600 : 900}
                ref={ref}
              />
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
              <button
                type="button"
                className="quality"
                aria-pressed={hd}
                onClick={() => {
                  compare(false);
                  quality(!hd);
                }}
              >
                <WandSparkles />
                {hd
                  ? "HD activée · Revenir au standard"
                  : "Améliorer la qualité"}
              </button>
              <small>
                {hd
                  ? "1600 × 1600 px · Bruit réduit, tons équilibrés et contours renforcés"
                  : "900 × 900 px · Standard"}
              </small>
              {(Object.keys(options) as (keyof typeof options)[])
                .filter((k) => k !== "Fond" || mode === "IA" || mode === "Uni")
                .map((k) => (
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
                <input
                  type="checkbox"
                  checked={transparent}
                  onChange={(e) => clear(e.target.checked)}
                />{" "}
                Fond transparent
              </label>
              {!transparent && (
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
              )}
              <div className="actions">
                <button
                  type="button"
                  className="primary"
                  disabled={original}
                  onClick={() =>
                    apply(
                      ref.current!.toDataURL("image/webp", hd ? 0.96 : 0.89),
                    )
                  }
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
        </>
      )}
    </div>
  );
}
