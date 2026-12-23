import { createContext, useContext } from "react";
export type Item = { i: number; qty: number; variant: string };
export type Panel = "cart" | "profile" | "search" | number | null;
type Store = {
  bag: Item[];
  setBag: (items: Item[]) => void;
  open: (p: Panel) => void;
  discount: number;
  apply: (n: number) => void;
};
export const Shop = createContext<Store | null>(null);
export function useShop() {
  return useContext(Shop)!;
}
