import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProductDetail, ProductListItem } from "../types/product";

export interface CartItem {
  asin: string;
  title: string;
  price: string | null;
  imageUrl: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (
    product: ProductDetail | ProductListItem,
    quantity?: number,
  ) => void;
  removeItem: (asin: string) => void;
  clearCart: () => void;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find(
            (item) => item.asin === product.asin,
          );
          if (existing) {
            return {
              items: state.items.map((item) =>
                item.asin === product.asin
                  ? { ...item, quantity: item.quantity + quantity }
                  : item,
              ),
            };
          }

          const imageUrl =
            "images" in product
              ? product.images[0]
              : (product as ProductListItem).imageUrl;

          return {
            items: [
              ...state.items,
              {
                asin: product.asin,
                title: product.title,
                price: product.price,
                imageUrl: imageUrl || "",
                quantity,
              },
            ],
          };
        });
      },

      removeItem: (asin) => {
        set((state) => ({
          items: state.items.filter((item) => item.asin !== asin),
        }));
      },

      clearCart: () => set({ items: [] }),

      getTotalItems: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0);
      },
    }),
    {
      name: "cart",
    },
  ),
);
