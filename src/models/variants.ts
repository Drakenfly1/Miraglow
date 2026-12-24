import type { Product } from "./catalog.ts";
export type Format = { size: string; price: number };
export function formats(p: Product): Format[] {
  return [{ size: p.size, price: p.price }, ...(p.formats ?? [])];
}
export function variant(
  p: Product,
  size: unknown = p.size,
  color: unknown = p.colors?.[0],
) {
  const f = formats(p).find((v) => v.size === size);
  if (
    !f ||
    (p.colors?.length
      ? typeof color !== "string" || !p.colors.includes(color)
      : color !== undefined)
  )
    return;
  return {
    ...p,
    ...f,
    color: typeof color === "string" ? color : undefined,
    previousPrice: f.size === p.size ? p.previousPrice : undefined,
  };
}
export function lineKey(p: Product) {
  return JSON.stringify([p.id, p.size, p.color ?? p.colors?.[0] ?? null]);
}
export function decodeLine(
  key: string,
  find: (id: string) => Product | undefined,
) {
  try {
    const [id, size, color] = key.startsWith("[") ? JSON.parse(key) : [key];
    const p = find(id);
    return p && variant(p, size, color ?? undefined);
  } catch {
    return undefined;
  }
}
export function label(p: Product) {
  return [p.size, p.color].filter(Boolean).join(" · ");
}
