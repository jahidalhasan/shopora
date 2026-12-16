import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { CartStateItem, Product } from "@/types";

export interface CartItemState extends CartStateItem {
  product?: Product;
}

interface CartState {
  items: CartItemState[];
  isLoading: boolean;
  addItem: (productId: string, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearItems: () => void;
  setItems: (items: CartItemState[]) => void;
  setLoading: (loading: boolean) => void;
  itemCount: () => number;
  subtotal: () => number;
}

const CART_STORAGE_KEY = "shopora-cart";

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isLoading: false,

      addItem: (productId, quantity = 1) => {
        const items = get().items;
        const existing = items.find((i) => i.productId === productId);
        if (existing) {
          get().updateQuantity(productId, existing.quantity + quantity);
        } else {
          set({ items: [...items, { productId, quantity }] });
        }
      },

      removeItem: (productId) => {
        set({ items: get().items.filter((i) => i.productId !== productId) });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((i) =>
            i.productId === productId ? { ...i, quantity } : i
          ),
        });
      },

      clearItems: () => set({ items: [] }),

      setItems: (items) => set({ items }),

      setLoading: (isLoading) => set({ isLoading }),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () => {
        const items = get().items;
        return items.reduce((sum, i) => {
          const price = i.product?.discount_price ?? i.product?.price ?? 0;
          return sum + price * i.quantity;
        }, 0);
      },
    }),
    {
      name: CART_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
    }
  )
);
