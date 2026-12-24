import { projectUrl } from "./supabase-project.ts";
// Public project URL only. Admin credentials are supplied at runtime.
export const cloudApi = (import.meta.env?.VITE_SUPABASE_URL || projectUrl)
  .trim()
  .replace(/\/$/, "");
if (cloudApi && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(cloudApi))
  throw Error("URL du projet Supabase invalide");
export function apiFetch(path: string, options?: RequestInit) {
  if (!cloudApi) return fetch(path, options);
  const headers = new Headers(options?.headers);
  const auth = headers.get("Authorization");
  if (auth) {
    headers.set("x-miraglow-key", auth.replace(/^Bearer /, ""));
    headers.delete("Authorization");
  }
  return fetch(cloudApi + "/functions/v1/miraglow" + path, {
    ...options,
    headers,
    credentials: "omit",
    redirect: "error",
  });
}
