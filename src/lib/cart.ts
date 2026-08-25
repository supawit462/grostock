import { create } from "zustand";
import type { Product } from "@/lib/products";

export type CartLine = {
  productId: number;
  name: string;
  barcode: string;
  price: number;
  qty: number;
};

type CartState = {
  lines: CartLine[];
  add: (product: Product) => string | null;
  setQty: (productId: number, qty: number, stock: number) => string | null;
  remove: (productId: number) => void;
  clear: () => void;
};

export const useCart = create<CartState>()((set, get) => ({
  lines: [],
  add: (product) => {
    if (product.stock <= 0) return "สินค้านี้หมดสต็อก";
    const current = get().lines.find((line) => line.productId === product.id);
    const qty = (current?.qty ?? 0) + 1;
    if (qty > product.stock) return "สต็อกไม่พอสำหรับจำนวนนี้";
    const next: CartLine = {
      productId: product.id,
      name: product.name,
      barcode: product.barcode,
      price: product.price,
      qty,
    };
    set({
      lines: current
        ? get().lines.map((line) => (line.productId === product.id ? next : line))
        : [...get().lines, next],
    });
    return null;
  },
  setQty: (productId, qty, stock) => {
    if (qty <= 0) {
      set({ lines: get().lines.filter((line) => line.productId !== productId) });
      return null;
    }
    if (qty > stock) return "สต็อกไม่พอสำหรับจำนวนนี้";
    set({
      lines: get().lines.map((line) =>
        line.productId === productId ? { ...line, qty } : line,
      ),
    });
    return null;
  },
  remove: (productId) => {
    set({ lines: get().lines.filter((line) => line.productId !== productId) });
  },
  clear: () => set({ lines: [] }),
}));

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.price * line.qty, 0);
}

export function clearCartStorage(): void {
  useCart.getState().clear();
}
