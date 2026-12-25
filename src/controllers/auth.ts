import { createClient } from "@supabase/supabase-js";
import { createContext, useContext } from "react";
import type { Order } from "../models/office";
export const url =
  import.meta.env.VITE_SUPABASE_URL ||
  "https://yjfvtahidllnewpwlkud.supabase.co";
export const auth = createClient(
  url,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    "sb_publishable_-HhizOXaCPNCQy-Rx1E6Ww_t03dWw3Y",
  {
    auth: {
      flowType: "pkce",
      detectSessionInUrl: ["/auth/callback", "/reinitialisation"].includes(
        location.pathname,
      ),
    },
  },
).auth;
export async function token(owner?: string) {
  const {
    data: { session },
  } = await auth.getSession();
  if (!session || (owner && session.user.id !== owner))
    throw Error("Session expirée");
  return "Bearer " + session.access_token;
}
export type Profile = {
  first: string;
  phone: string;
  address: string;
  avatar: string;
};
export type Member = {
  id: string;
  email: string;
  profile?: Profile;
  isAdmin: boolean;
  subscribed: boolean;
  orders: Order[];
  panier?: Record<string, number>;
  favoris?: string[];
  failed?: boolean;
};
export const AccountContext = createContext<Member | null>(null);
export function useMember() {
  return useContext(AccountContext);
}
export async function account(id: string, patch?: object) {
  const response = await fetch(url + "/functions/v1/miraglow/api/account", {
    method: patch ? "PATCH" : "GET",
    headers: {
      Authorization: await token(id),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(patch),
    keepalive: !!patch,
  });
  if (!response.ok) throw Error("Synchronisation impossible");
  if (!patch) return response.json();
}
export async function logout() {
  const { error } = await auth.signOut({ scope: "local" });
  if (error)
    alert("Déconnexion impossible. Vérifiez votre connexion et réessayez.");
  else location.replace("/");
}
