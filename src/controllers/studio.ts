// Retire uniquement les pixels de fond reliés aux bords, pour préserver les étiquettes.
export function cutout(
  source: HTMLCanvasElement,
  tolerance: number,
):
  | {
      canvas: HTMLCanvasElement;
      left: number;
      top: number;
      w: number;
      h: number;
      angle: number;
    }
  | undefined {
  const { width: w, height: h } = source;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  c.drawImage(source, 0, 0);
  const frame = c.getImageData(0, 0, w, h),
    d = frame.data;
  const queue = new Int32Array(w * h);
  let n = 0;
  const bg = [0, 1, 2].map((ch) => {
    const samples = [0, w - 1, w * (h - 1), w * h - 1]
      .map((i) => d[i * 4 + ch])
      .sort((a, b) => a - b);
    return (samples[1] + samples[2]) / 2;
  });
  function visit(i: number) {
    const j = i * 4;
    if (
      !d[j + 3] ||
      Math.max(
        Math.abs(d[j] - bg[0]),
        Math.abs(d[j + 1] - bg[1]),
        Math.abs(d[j + 2] - bg[2]),
      ) >= tolerance
    )
      return;
    d[j + 3] = 0;
    queue[n++] = i;
  }
  for (let x = 0; x < w; x++) {
    visit(x);
    visit(w * (h - 1) + x);
  }
  for (let y = 0; y < h; y++) {
    visit(y * w);
    visit(y * w + w - 1);
  }
  for (let k = 0; k < n; k++) {
    const i = queue[k];
    if (i % w) visit(i - 1);
    if (i % w < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < w * (h - 1)) visit(i + w);
  }
  let left = w,
    right = 0,
    top = h,
    bottom = 0,
    count = 0,
    sx = 0,
    sy = 0,
    xy = 0,
    yy = 0,
    xx = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!d[(y * w + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
      count++;
      sx += x;
      sy += y;
      xy += x * y;
      yy += y * y;
      xx += x * x;
    }
  if (count < w * h * 0.02 && tolerance) return cutout(source, 0);
  if (!count) return undefined;
  c.putImageData(frame, 0, 0);
  // Axe principal de la silhouette, limité aux objets verticaux.
  const angle =
    Math.atan2(
      2 * (xy - (sx * sy) / count),
      yy - xx + (sx * sx - sy * sy) / count,
    ) / 2;
  return {
    canvas,
    left,
    top,
    w: right - left + 1,
    h: bottom - top + 1,
    angle:
      Math.abs(right - left - bottom + top) <
      0.15 * Math.max(right - left, bottom - top)
        ? 0
        : Math.abs(angle) < 0.65
          ? angle
          : Math.abs(angle) > 1.25
            ? angle - (Math.sign(angle) * Math.PI) / 2
            : 0,
  };
}

export type Point = [number, number];
export function isolate(
  source: HTMLCanvasElement,
  mode: string,
  level: number,
  mask?: Uint8ClampedArray,
  points: Point[] = [],
) {
  if (mode === "Uni") return cutout(source, level);
  const out = document.createElement("canvas");
  out.width = source.width;
  out.height = source.height;
  const ctx = out.getContext("2d")!;
  if (mode === "Tracé" && points.length >= 3) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x * out.width, y * out.height);
    ctx.closePath();
    ctx.clip();
  }
  ctx.drawImage(source, 0, 0);
  if (mode === "IA" && mask) {
    const frame = ctx.getImageData(0, 0, out.width, out.height);
    let total = 0;
    for (let i = 3; i < mask.length; i += 4) {
      const alpha = Math.min(
        1,
        Math.max(0, (mask[i] - level * 2.55 + 18) / 36),
      );
      frame.data[i] *= alpha;
      total += frame.data[i];
    }
    if (total < out.width * out.height * 2) return;
    keepSubject(frame.data, out.width);
    ctx.putImageData(frame, 0, 0);
  }
  return cutout(out, 0);
}

// Renforce le détail de l’étiquette sans accentuer la frange du masque.
export function sharpen(layer: HTMLCanvasElement, amount: number) {
  const { width: w, height: h } = layer;
  const ctx = layer.getContext("2d")!;
  const frame = ctx.getImageData(0, 0, w, h);
  const pixels = frame.data,
    source = pixels.slice();
  const stride = w * 4;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * stride + x * 4;
      if (
        source[i + 3] < 245 ||
        source[i - 1] < 245 ||
        source[i + 7] < 245 ||
        source[i + 3 - stride] < 245 ||
        source[i + 3 + stride] < 245
      )
        continue;
      for (let j = i; j < i + 3; j++) {
        const avg =
          (source[j - 4] +
            source[j + 4] +
            source[j - stride] +
            source[j + stride]) /
          4;
        pixels[j] = source[j] + ((source[j] - avg) * amount) / 100;
      }
    }
  ctx.putImageData(frame, 0, 0);
}

// Conserve la plus grande composante connexe du masque IA.
export function keepSubject(data: Uint8ClampedArray, width: number) {
  const count = data.length / 4,
    seen = new Uint8Array(count),
    queue = new Int32Array(count);
  let end = 0,
    bestStart = 0,
    bestSize = 0;
  function push(i: number) {
    if (!seen[i] && data[4 * i + 3]) {
      seen[i] = 1;
      queue[end++] = i;
    }
  }
  for (let i = 0; i < count; i++) {
    if (seen[i] || !data[i * 4 + 3]) continue;
    const start = end;
    push(i);
    for (let j = start; j < end; j++) {
      const k = queue[j];
      if (k % width) push(k - 1);
      if (k % width < width - 1) push(k + 1);
      if (k >= width) push(k - width);
      if (k + width < count) push(k + width);
    }
    if (end - start > bestSize) {
      bestStart = start;
      bestSize = end - start;
    }
  }
  for (let i = 0; i < end; i++)
    if (i < bestStart || i >= bestStart + bestSize) data[queue[i] * 4 + 3] = 0;
}

// Étirement modéré des tons et réduction du bruit sur les aplats opaques.
export function enhance(canvas: HTMLCanvasElement) {
  const out = document.createElement("canvas");
  const w = (out.width = canvas.width),
    h = (out.height = canvas.height);
  const ctx = out.getContext("2d")!;
  ctx.drawImage(canvas, 0, 0);
  const frame = ctx.getImageData(0, 0, w, h),
    data = frame.data,
    src = data.slice();
  const hist = new Uint32Array(256);
  let count = 0;
  for (let i = 0; i < src.length; i += 4)
    if (src[i + 3] > 240) {
      hist[(src[i] + 2 * src[i + 1] + src[i + 2]) >> 2]++;
      count++;
    }
  function quantile(p: number) {
    let sum = 0;
    return hist.findIndex((n) => (sum += n) >= count * p);
  }
  const low = Math.min(28, quantile(0.01)),
    high = Math.max(225, quantile(0.99));
  for (let i = 0; i < src.length; i += 4) {
    if (!src[i + 3]) continue;
    const light = (src[i] + 2 * src[i + 1] + src[i + 2]) / 4;
    const correction = (((light - low) * 255) / (high - low) - light) * 0.65;
    const x = (i / 4) % w;
    for (let j = i; j < i + 3; j++) {
      let sum = src[j] * 2,
        n = 2;
      if (x > 0 && x < w - 1 && i >= 4 * w && i < src.length - 4 * w) {
        for (const d of [-4, 4, -4 * w, 4 * w])
          if (src[i + d + 3] > 240 && Math.abs(src[j + d] - src[j]) < 12) {
            sum += src[j + d];
            n++;
          }
      }
      data[j] = sum / n + correction;
    }
  }
  ctx.putImageData(frame, 0, 0);
  return out;
}
