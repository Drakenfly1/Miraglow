import * as ort from "onnxruntime-web/wasm";
import { glue, engine, model as weights } from "virtual:studio";
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = { mjs: new URL(glue, location.href).href };
let loaded = false;
async function bytes(
  urls: string[],
  stage: (message: string) => void,
  title: string,
) {
  const blocks = new Array<Uint8Array>(urls.length);
  let next = 0,
    done = 0;
  async function load() {
    while (next < urls.length) {
      const i = next++;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const res = await fetch(urls[i], {
            cache: attempt ? "reload" : "default",
            signal: AbortSignal.timeout?.(45000),
          });
          if (!res.ok || res.headers.get("content-type")?.includes("text/html"))
            throw Error();
          const text = atob(await res.text());
          if (!text.length) throw Error();
          const data = new Uint8Array(text.length);
          for (let k = 0; k < data.length; k++) data[k] = text.charCodeAt(k);
          blocks[i] = data;
          break;
        } catch {
          if (attempt)
            throw Error(
              "Chargement du " +
                title +
                " impossible. Vérifiez la connexion et les fichiers du studio.",
            );
        }
      }
      stage(title + " · " + Math.round((++done * 100) / urls.length) + " %");
    }
  }
  await Promise.all([load(), load(), load()]);
  const out = new Uint8Array(blocks.reduce((sum, b) => sum + b.length, 0));
  let offset = 0;
  for (const b of blocks) {
    out.set(b, offset);
    offset += b.length;
  }
  return out;
}
async function prepare(stage: (message: string) => void) {
  if (!loaded) {
    const binary = await bytes(engine, stage, "moteur IA");
    if (!WebAssembly.validate(binary))
      throw Error(
        "Moteur WebAssembly incompatible ou incomplet. Essayez un navigateur récent.",
      );
    ort.env.wasm.wasmBinary = binary;
    loaded = true;
  }
  const data = await bytes(weights, stage, "modèle");
  stage("Initialisation du modèle…");
  return ort.InferenceSession.create(data, { executionProviders: ["wasm"] });
}
let model: Promise<ort.InferenceSession> | undefined;

// U²-Net small (Apache-2.0), preprocessing compatible with rembg.
export async function segment(
  source: HTMLCanvasElement,
  stage: (message: string) => void,
) {
  const size = 320,
    area = size * size;
  const small = document.createElement("canvas");
  small.width = small.height = size;
  const ctx = small.getContext("2d")!;
  ctx.drawImage(source, 0, 0, size, size);
  const image = ctx.getImageData(0, 0, size, size);
  const input = new Float32Array(3 * area);
  for (let channel = 0; channel < 3; channel++) {
    const mean = [0.485, 0.456, 0.406][channel],
      std = [0.229, 0.224, 0.225][channel];
    for (let i = 0; i < area; i++)
      input[channel * area + i] =
        (image.data[i * 4 + channel] / 255 - mean) / std;
  }
  if (!model) stage("Chargement du modèle…");
  model ??= prepare(stage).catch((e) => {
    model = undefined;
    throw e;
  });
  const session = await model;
  stage("Détourage du produit…");
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  const results = await session.run({
    [session.inputNames[0]]: new ort.Tensor("float32", input, [
      1,
      3,
      size,
      size,
    ]),
  });
  stage("Finition des contours…");
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  const scores = results[session.outputNames[0]].data as Float32Array;
  let max = 0,
    min = 1;
  for (const s of scores) {
    max = Math.max(s, max);
    min = Math.min(s, min);
  }
  if (max - min < 0.05) throw Error("Sujet indistinct");
  for (let i = 0; i < area; i++)
    image.data[i * 4 + 3] = (255 * (scores[i] - min)) / (max - min);
  ctx.putImageData(image, 0, 0);
  const mask = document.createElement("canvas");
  mask.width = source.width;
  mask.height = source.height;
  const c = mask.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.drawImage(small, 0, 0, mask.width, mask.height);
  return c.getImageData(0, 0, mask.width, mask.height).data;
}
