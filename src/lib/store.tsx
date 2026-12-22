"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { deliveryFor, findProduct, type Product } from "./data";

export type Panel = null | "cart" | "wishlist" | "search" | "checkout";
export type Setup = Record<string, string>;
export interface OrderStub {
  number: string;
  total: number;
  items: number;
  date: string;
}

interface Persisted {
  cart: Record<string, number>;
  wishlist: string[];
  savedRooms: Record<string, Setup>;
  colors: Record<string, string>;
  orders: OrderStub[];
}

const EMPTY: Persisted = { cart: {}, wishlist: [], savedRooms: {}, colors: {}, orders: [] };
const KEY = "techverse:v1";
const MAX_QTY = 20;

interface StoreValue extends Persisted {
  ready: boolean;
  lines: { product: Product; qty: number }[];
  cartCount: number;
  subtotal: number;
  delivery: number;
  total: number;
  add: (id: string, qty?: number, silent?: boolean) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clearCart: () => void;
  toggleWish: (id: string) => void;
  saveRoom: (slug: string, setup: Setup | null) => void;
  setColor: (id: string, color: string) => void;
  addOrder: (order: OrderStub) => void;
  panel: Panel;
  setPanel: (panel: Panel) => void;
  quickView: string | null;
  setQuickView: (id: string | null) => void;
  toasts: { id: number; text: string }[];
  toast: (text: string) => void;
}

const Ctx = createContext<StoreValue | null>(null);

function load(): Persisted {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<Persisted>;
    const cart: Record<string, number> = {};
    for (const [id, qty] of Object.entries(parsed.cart ?? {})) {
      if (findProduct(id) && Number.isInteger(qty) && qty > 0) cart[id] = Math.min(MAX_QTY, qty);
    }
    return {
      cart,
      wishlist: (parsed.wishlist ?? []).filter((id) => !!findProduct(id)),
      savedRooms: parsed.savedRooms ?? {},
      colors: parsed.colors ?? {},
      orders: (parsed.orders ?? []).slice(0, 10),
    };
  } catch {
    return EMPTY;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Persisted>(EMPTY);
  const [ready, setReady] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [quickView, setQuickView] = useState<string | null>(null);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const toastId = useRef(0);

  useEffect(() => {
    setData(load());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable: the session still works in memory */
    }
  }, [data, ready]);

  const toast = useCallback((text: string) => {
    const id = ++toastId.current;
    setToasts((t) => [...t.slice(-1), { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const add = useCallback(
    (id: string, qty = 1, silent = false) => {
      const product = findProduct(id);
      if (!product || !product.inStock) return;
      setData((d) => ({ ...d, cart: { ...d.cart, [id]: Math.min(MAX_QTY, (d.cart[id] ?? 0) + qty) } }));
      if (!silent) toast(`${product.name} added to cart`);
    },
    [toast],
  );

  const setQty = useCallback((id: string, qty: number) => {
    setData((d) => {
      const cart = { ...d.cart };
      if (qty <= 0) delete cart[id];
      else cart[id] = Math.min(MAX_QTY, qty);
      return { ...d, cart };
    });
  }, []);

  const remove = useCallback((id: string) => setQty(id, 0), [setQty]);
  const clearCart = useCallback(() => setData((d) => ({ ...d, cart: {} })), []);

  const toggleWish = useCallback(
    (id: string) => {
      const has = data.wishlist.includes(id);
      setData((d) => ({ ...d, wishlist: has ? d.wishlist.filter((x) => x !== id) : [...d.wishlist, id] }));
      toast(has ? "Removed from wishlist" : "Saved to wishlist");
    },
    [data.wishlist, toast],
  );

  const saveRoom = useCallback((slug: string, setup: Setup | null) => {
    setData((d) => {
      const savedRooms = { ...d.savedRooms };
      if (setup) savedRooms[slug] = setup;
      else delete savedRooms[slug];
      return { ...d, savedRooms };
    });
  }, []);

  const setColor = useCallback(
    (id: string, color: string) => setData((d) => ({ ...d, colors: { ...d.colors, [id]: color } })),
    [],
  );

  const addOrder = useCallback(
    (order: OrderStub) => setData((d) => ({ ...d, orders: [order, ...d.orders].slice(0, 10) })),
    [],
  );

  const value = useMemo<StoreValue>(() => {
    const lines = Object.entries(data.cart).flatMap(([id, qty]) => {
      const product = findProduct(id);
      return product ? [{ product, qty }] : [];
    });
    const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
    const delivery = deliveryFor(subtotal);
    return {
      ...data,
      ready,
      lines,
      cartCount: lines.reduce((sum, l) => sum + l.qty, 0),
      subtotal,
      delivery,
      total: subtotal + delivery,
      add,
      setQty,
      remove,
      clearCart,
      toggleWish,
      saveRoom,
      setColor,
      addOrder,
      panel,
      setPanel,
      quickView,
      setQuickView,
      toasts,
      toast,
    };
  }, [data, ready, add, setQty, remove, clearCart, toggleWish, saveRoom, setColor, addOrder, panel, quickView, toasts, toast]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
