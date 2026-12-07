"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SEED_CUSTOMERS, SEED_NOTIFICATIONS, SEED_ORDERS, SEED_SETTINGS, SEED_STAFF } from "../data/adminData";
import type { Customer, Notification, Order, OrderStatus } from "../types/admin";
import type { Settings, Staff } from "../types/settings";

interface State {
  orders: Order[];
  customers: Customer[];
  notifications: Notification[];
  staff: Staff[];
  settings: Settings;
}

const SEED: State = {
  orders: SEED_ORDERS,
  customers: SEED_CUSTOMERS,
  notifications: SEED_NOTIFICATIONS,
  staff: SEED_STAFF,
  settings: SEED_SETTINGS,
};
const KEY = "optik-abc-admin-v1";

export type NewOrder = Omit<Order, "id" | "createdAt" | "lab" | "customerId" | "status">;

function useStore() {
  const [state, setState] = useState<State | null>(null);
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let saved: State | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    } catch {}
    setState(saved ?? SEED);
  }, []);

  useEffect(() => {
    if (!state) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const notify = useCallback((message: string) => {
    setToast(message);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2800);
  }, []);

  const update = (fn: (s: State) => Partial<State>) => setState((s) => s && { ...s, ...fn(s) });

  const updateOrder = (id: string, patch: Partial<Order>) =>
    update((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) }));

  const setStatus = (ids: string[], status: OrderStatus) =>
    update((s) => ({ orders: s.orders.map((o) => (ids.includes(o.id) ? { ...o, status } : o)) }));

  const addCustomer = (name: string, phone: string): string => {
    const digits = (p: string) => p.replace(/\D/g, "");
    const found = state!.customers.find((c) => digits(c.phone) === digits(phone));
    if (found) return found.id;
    const id = `c${Date.now()}`;
    update((s) => ({ customers: [{ id, name, phone }, ...s.customers] }));
    return id;
  };

  const addOrder = (name: string, phone: string, data: NewOrder): string => {
    const customerId = addCustomer(name, phone);
    const last = Math.max(0, ...state!.orders.map((o) => Number(o.id.split("-")[2])));
    const id = `ABC-${new Date().getFullYear()}-${String(last + 1).padStart(5, "0")}`;
    // Beli frame saja = checkout cepat: tanpa validasi resep dan tanpa lab.
    const quick = data.type === "frame";
    const order: Order = {
      ...data,
      id,
      customerId,
      createdAt: new Date().toISOString(),
      status: quick ? "siap" : "perlu-dicek",
      lab: { table: last % 2 === 0 ? 1 : 2, step: 0, qc: [false, false, false, false] },
    };
    update((s) => ({
      orders: [order, ...s.orders],
      notifications: quick
        ? s.notifications
        : [{ id: `n${Date.now()}`, orderId: id, message: `Resep ${name} menunggu validasi.`, read: false }, ...s.notifications],
    }));
    return id;
  };

  return { state, toast, notify, update, updateOrder, setStatus, addCustomer, addOrder };
}

type Store = ReturnType<typeof useStore>;
const AdminContext = createContext<(Omit<Store, "state"> & State) | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const { state, ...actions } = useStore();
  if (!state) return <div className="p-10 text-slate-500">Memuat data toko…</div>;
  return <AdminContext.Provider value={{ ...state, ...actions }}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin harus dipakai di dalam AdminProvider");
  return ctx;
}