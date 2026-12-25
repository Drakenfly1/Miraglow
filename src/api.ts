import { projectUrl } from "./supabase-project.ts";
// Public project URL only. Admin credentials are supplied at runtime.
export const cloudApi = (import.meta.env?.VITE_SUPABASE_URL || projectUrl)
  .trim()
  .replace(/\/$/, "");
if (cloudApi && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cloudApi))
  throw Error("URL du projet Supabase invalide");
export async function apiFetch(
  path: string,
  options?: RequestInit,
  owner?: string,
) {
  if (!cloudApi && !owner) return fetch(path, options);
  const headers = new Headers(options?.headers);
  const auth = headers.get("Authorization");
  if (auth) {
    headers.set("x-miraglow-key", auth.replace(/^Bearer /, ""));
    headers.delete("Authorization");
  }
  let endpoint = cloudApi;
  if (owner || path.startsWith("/api/admin/")) {
    const client = await import("./controllers/auth");
    headers.set("Authorization", await client.token(owner));
    endpoint = client.url;
  }
  return fetch(endpoint + "/functions/v1/miraglow" + path, {
    ...options,
    headers,
    credentials: "omit",
    redirect: "error",
  });
}
