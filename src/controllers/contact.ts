import { apiFetch } from "../api";

// Resolve on every handoff, even when the basket has been open for hours.
export async function contactPhone(signal: AbortSignal) {
  const response = await apiFetch("/api/contact", {
    cache: "no-store",
    signal,
  });
  if (!response.ok) throw Error();
  const { phone } = await response.json();
  if (typeof phone !== "string" || !/^[1-9]\d{7,14}$/.test(phone))
    throw Error();
  return phone as string;
}
