"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { browserStorage } from "@/lib/browserStorage";
import type { CartItem, Product } from "@/types";

const cart = browserStorage("techshop_cart_v1");

function readItems(raw: string | null | undefined): CartItem[] {
  if (!raw) return [];
  try {
    const items = JSON.parse(raw);
    if (!Array.isArray(items)) return [];
    return items.filter(
      (item) =>
        typeof item?.id === "string" &&
        typeof item.name === "string" &&
        typeof item.image === "string" &&
        Number.isFinite(item.price) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        item.quantity <= 10,
    );
  } catch {
    return [];
  }
}

function save(items: CartItem[]) {
  cart.write(JSON.stringify(items));
}

// Keep items added in another tab while the order request was in flight.
function removePurchased(purchased: CartItem[]) {
  const quantities = new Map(purchased.map((item) => [item.id, item.quantity]));
  const remaining = readItems(cart.read())
    .map((item) => ({
      ...item,
      quantity: item.quantity - (quantities.get(item.id) ?? 0),
    }))
    .filter((item) => item.quantity > 0);
  save(remaining);
}

function useCartState() {
  const raw = cart.useValue();
  const items = useMemo(() => readItems(raw), [raw]);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function showToast(message: string) {
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(null), 2200);
  }

  function updateQuantity(id: string, quantity: number) {
    if (!Number.isInteger(quantity) || quantity < 1) return;
    save(
      items.map((item) =>
        item.id === id ? { ...item, quantity: Math.min(10, quantity) } : item,
      ),
    );
  }

  function addItem(product: Product, quantity = 1) {
    if (!product.inStock || !Number.isInteger(quantity) || quantity < 1) return;
    const { id, name, price, image } = product;
    const existing = items.find((item) => item.id === id);
    if (existing) updateQuantity(id, existing.quantity + quantity);
    else
      save([
        ...items,
        { id, name, price, image, quantity: Math.min(10, quantity) },
      ]);
    showToast("محصول به سبد اضافه شد");
  }

  return {
    items,
    isDrawerOpen,
    openDrawer: () => setDrawerOpen(true),
    closeDrawer: () => setDrawerOpen(false),
    addItem,
    removeItem: (id: string) => save(items.filter((item) => item.id !== id)),
    updateQuantity,
    clearCart: () => save([]),
    removePurchased,
    getCartTotal: () =>
      items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    getCartCount: () => items.reduce((sum, item) => sum + item.quantity, 0),
    toast,
  };
}

const CartContext = createContext<ReturnType<typeof useCartState> | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const cartState = useCartState();
  return (
    <CartContext.Provider value={cartState}>{children}</CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
