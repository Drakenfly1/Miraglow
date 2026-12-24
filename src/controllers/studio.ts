// Retire uniquement les pixels de fond reliés aux bords, pour préserver les étiquettes.
export function cutout(source: HTMLCanvasElement, tolerance: number) {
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
  if (!count) throw Error("Image vide");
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
    angle: Math.abs(angle) < 0.65 ? angle : 0,
  };
}
