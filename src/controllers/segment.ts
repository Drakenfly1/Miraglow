import * as ort from "onnxruntime-web/wasm";
import glue from "/@ort-assets/ort-wasm-simd-threaded.mjs?url";
import wasm from "/@ort-assets/ort-wasm-simd-threaded.wasm?url";

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = {
  wasm: new URL(wasm, location.href).href,
  mjs: new URL(glue, location.href).href,
};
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
  model ??= ort.InferenceSession.create("/u2netp.onnx", {
    executionProviders: ["wasm"],
  }).catch((e) => {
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
