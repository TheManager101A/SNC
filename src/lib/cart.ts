"use client";
import { useSyncExternalStore } from "react";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  brand: string | null;
  size: string | null;
  price: number;
  image: string | null;
  qty: number;
};

type State = { items: CartItem[]; open: boolean; bump: number };
const KEY = "snc-cart-v1";
const EMPTY: State = { items: [], open: false, bump: 0 };
let state: State = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    if (Array.isArray(items)) state = { ...EMPTY, items };
  } catch {
    /* in-memory cart */
  }
}

function set(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next.items));
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

export const cart = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get(): State {
    load();
    return state;
  },
  server(): State {
    return EMPTY;
  },
  add(item: Omit<CartItem, "qty">, qty = 1, open = true) {
    load();
    const found = state.items.find((i) => i.productId === item.productId);
    const items = found
      ? state.items.map((i) => (i.productId === item.productId ? { ...i, qty: Math.min(999, i.qty + qty) } : i))
      : [...state.items, { ...item, qty }];
    set({ items, open, bump: state.bump + 1 });
  },
  setQty(id: string, qty: number) {
    load();
    if (qty <= 0) return cart.remove(id);
    set({ ...state, items: state.items.map((i) => (i.productId === id ? { ...i, qty: Math.min(999, qty) } : i)) });
  },
  remove(id: string) {
    load();
    set({ ...state, items: state.items.filter((i) => i.productId !== id) });
  },
  clear() {
    load();
    set({ ...state, items: [], open: false });
  },
  setOpen(open: boolean) {
    load();
    set({ ...state, open });
  },
};

export function useCart() {
  return useSyncExternalStore(cart.subscribe, cart.get, cart.server);
}
