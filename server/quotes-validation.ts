import { variant, lineKey, label } from "../src/models/variants.ts";
import { international } from "../src/models/quotes.ts";
import { isCurrency } from "../src/models/currency.ts";
import { find, products } from "../src/models/catalog.ts";
export function validate(input: unknown) {
  if (!input || typeof input !== "object" || !("items" in input)) return null;
  const currency = "currency" in input ? input.currency : "XAF";
  if (!isCurrency(currency)) return null;
  const { items } = input;
  const phone =
    "phone" in input && typeof input.phone === "string"
      ? international(input.phone)
      : "";
  const note = "note" in input ? input.note : "";
  if (typeof note !== "string" || note.length > 500) return null;
  const email = "email" in input ? input.email : "";
  if (!phone && ("phone" in input || !email)) return null;
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    (email !== "" && !/^\S+@[^@\s]+\.[^@\s]+$/.test(email)) ||
    /[\x00-\x1f\x7f]/.test(email)
  )
    return null;
  if ("kind" in input && input.kind === "custom") {
    if (!phone || !note.trim() || !Array.isArray(items) || items.length)
      return null;
    return {
      phone,
      email: "",
      note: note.trim(),
      currency,
      lines: [],
      total: 0,
    };
  }
  if (
    !Array.isArray(items) ||
    items.length < 1 ||
    items.length > products.length
  )
    return null;
  const seen = new Set<string>();
  let total = 0;
  const lines = [];
  for (const item of items) {
    const base = find(item?.id);
    const p = base && variant(base, item.size, item.color);
    if (
      !p ||
      !Number.isInteger(item.qty) ||
      item.qty < 1 ||
      item.qty > 99 ||
      seen.has(lineKey(p))
    )
      return null;
    seen.add(lineKey(p));
    total += p.price * item.qty;
    lines.push({
      id: p.id,
      name: p.brand + " " + p.name + " · " + label(p),
      qty: item.qty,
      price: p.price,
    });
  }
  return { phone, note: note.trim(), email, lines, total, currency };
}
