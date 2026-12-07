
"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { initialOrders } from "../data/adminData";
import type { AdminOrder } from "../types/admin";

interface AdminContextType {
  orders: AdminOrder[];
  addOrder: (order: AdminOrder) => void;
  updateOrder: (
    id: string,
    changes: Partial<Omit<AdminOrder, "id">>
  ) => void;
  getOrder: (id: string) => AdminOrder | undefined;
}

const AdminContext =
  createContext<AdminContextType | null>(null);

export function AdminProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [orders, setOrders] =
    useState<AdminOrder[]>(initialOrders);

  const addOrder = (order: AdminOrder) => {
    setOrders((previous) => {
      if (previous.some((item) => item.id === order.id)) {
        return previous;
      }

      return [order, ...previous];
    });
  };

  const updateOrder = (
    id: string,
    changes: Partial<Omit<AdminOrder, "id">>
  ) => {
    setOrders((previous) =>
      previous.map((order) =>
        order.id === id
          ? { ...order, ...changes }
          : order
      )
    );
  };

  const getOrder = (id: string) => {
    return orders.find((order) => order.id === id);
  };

  return (
    <AdminContext.Provider
      value={{
        orders,
        addOrder,
        updateOrder,
        getOrder,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);

  if (!context) {
    throw new Error(
      "useAdmin harus digunakan di dalam AdminProvider"
    );
  }

  return context;
}
