import { createContext, useContext } from "react";
import type { ShopState } from "./ShopProvider";

export const Shop = createContext<ShopState | null>(null);
export const useShop = () => useContext(Shop)!;
