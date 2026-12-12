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

import {
  SEED_SETTINGS,
  SEED_STAFF,
} from "../data/adminData";

import type {
  Customer,
  Notification,
  Order,
  OrderStatus,
  LabProgress,
} from "../types/admin";

import type {
  Settings,
  Staff,
} from "../types/settings";

import { useAdminOrders } from "../hooks/useAdminOrders";
import { useAdminCustomers } from "../hooks/useAdminCustomers";

import {
  mapBackendOrder,
  mapBackendCustomer,
  ADMIN_STATUS_TO_BACKEND_STAGE,
} from "../utils/orderMapper";

import {
  updateAdminOrderStage,
  updateAdminOrderLab,
} from "../services/adminService";

// ========================================
// STATE ADMIN
// ========================================

interface State {
  orders: Order[];
  customers: Customer[];
  notifications: Notification[];
  staff: Staff[];
  settings: Settings;
}

const SEED: State = {
  orders: [],
  customers: [],
  notifications: [],
  staff: SEED_STAFF,
  settings: SEED_SETTINGS,
};

const KEY = "optik-abc-admin-v3";

export type NewOrder = Omit<
  Order,
  | "id"
  | "createdAt"
  | "lab"
  | "customerId"
  | "status"
  | "backendId"
  | "backendStatus"
  | "backendStage"
  | "nextStages"
  | "source"
>;

// ========================================
// STORE ADMIN
// ========================================

function useStore() {
  const [state, setState] =
    useState<State | null>(null);

  const [toast, setToast] = useState("");

  const [saving, setSaving] =
    useState(false);

  const [savingError, setSavingError] =
    useState("");

  const savingRef = useRef(false);

  const timer =
    useRef<ReturnType<typeof setTimeout>>(
      undefined
    );

  // ========================================
  // FETCH PESANAN BACKEND
  // ========================================

  const {
    orders: apiOrders,
    loading: ordersLoading,
    error: ordersError,
    errorStatus: ordersErrorStatus,
    pagination: ordersPagination,
    refresh: refreshOrders,
  } = useAdminOrders();

  // ========================================
  // FETCH PELANGGAN BACKEND
  // ========================================

  const {
    customers: apiCustomers,
    stats: customersStats,
    pagination: customersPagination,
    loading: customersLoading,
    error: customersError,
    errorStatus: customersErrorStatus,
    refresh: refreshCustomers,
  } = useAdminCustomers();

  // ========================================
  // DATA LOKAL
  // ========================================

  useEffect(() => {
    let saved: Partial<State> | null = null;

    try {
      saved = JSON.parse(
        localStorage.getItem(KEY) ?? "null"
      );
    } catch {
      saved = null;
    }

    setState({
      orders: Array.isArray(saved?.orders)
        ? saved.orders
        : SEED.orders,

      customers: Array.isArray(saved?.customers)
        ? saved.customers
        : SEED.customers,

      notifications: Array.isArray(
        saved?.notifications
      )
        ? saved.notifications
        : SEED.notifications,

      staff: Array.isArray(saved?.staff)
        ? saved.staff
        : SEED.staff,

      settings: {
        ...SEED.settings,
        ...(saved?.settings ?? {}),
      },
    });
  }, []);

  useEffect(() => {
    if (!state) return;

    try {
      localStorage.setItem(
        KEY,
        JSON.stringify(state)
      );
    } catch {
      // Data backend tetap dapat digunakan
      // apabila penyimpanan lokal gagal.
    }
  }, [state]);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  // ========================================
  // NOTIFIKASI
  // ========================================

  const notify = useCallback(
    (message: string) => {
      setToast(message);

      clearTimeout(timer.current);

      timer.current = setTimeout(
        () => setToast(""),
        2800
      );
    },
    []
  );

  // ========================================
  // DATA PESANAN BACKEND
  // ========================================

  const backendOrders = useMemo<Order[]>(
    () => apiOrders.map(mapBackendOrder),
    [apiOrders]
  );

  // ========================================
  // DATA PELANGGAN BACKEND
  // ========================================

  const backendCustomers = useMemo<Customer[]>(
    () => {
      const customerMap =
        new Map<string, Customer>();

      // Pelanggan dari data pesanan backend.
      apiOrders.forEach((order) => {
        const customer =
          mapBackendCustomer(order);

        customerMap.set(
          customer.id,
          customer
        );
      });

      // Endpoint pelanggan menjadi
      // sumber utama data pelanggan.
      apiCustomers.forEach((customer) => {
        customerMap.set(customer.id, {
          ...customerMap.get(customer.id),
          ...customer,
        });
      });

      return Array.from(
        customerMap.values()
      );
    },
    [apiOrders, apiCustomers]
  );

  // ========================================
  // GABUNGKAN PESANAN
  // ========================================

  const orders = useMemo<Order[]>(() => {
    const orderMap =
      new Map<string, Order>();

    // Pertahankan pesanan lokal lama.
    (state?.orders ?? []).forEach((order) => {
      if (order.source !== "backend") {
        orderMap.set(order.id, order);
      }
    });

    // Pesanan backend menjadi sumber utama.
    backendOrders.forEach((order) => {
      orderMap.set(order.id, order);
    });

    return Array.from(
      orderMap.values()
    ).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    );
  }, [backendOrders, state?.orders]);

  // ========================================
  // GABUNGKAN PELANGGAN
  // ========================================

  const customers = useMemo<Customer[]>(
    () => {
      const customerMap =
        new Map<string, Customer>();

      // Pelanggan lokal untuk kompatibilitas
      // dengan pesanan lama.
      (state?.customers ?? []).forEach(
        (customer) => {
          customerMap.set(
            customer.id,
            customer
          );
        }
      );

      // Data backend memiliki prioritas.
      backendCustomers.forEach(
        (customer) => {
          customerMap.set(
            customer.id,
            customer
          );
        }
      );

      return Array.from(
        customerMap.values()
      );
    },
    [backendCustomers, state?.customers]
  );

  // ========================================
  // REFRESH DATA ADMIN
  // ========================================

  const refreshAdminData = useCallback(() => {
    refreshOrders();
    refreshCustomers();
  }, [refreshOrders, refreshCustomers]);

  // ========================================
  // UPDATE STATE LOKAL
  // ========================================

  const update = (
    fn: (s: State) => Partial<State>
  ) => {
    setState((s) =>
      s ? { ...s, ...fn(s) } : s
    );
  };

  // ========================================
  // ERROR HANDLER
  // ========================================

  const handleSavingError = (
    error: unknown
  ): false => {
    const message =
      error instanceof Error
        ? error.message
        : "Gagal menyimpan perubahan.";

    setSavingError(message);
    notify(message);

    return false;
  };

  // ========================================
  // VALIDASI PERUBAHAN STATUS
  // ========================================

  const canChangeStatus = (
    order: Order,
    status: OrderStatus
  ): boolean => {
    if (order.status === status) {
      return true;
    }

    if (order.source !== "backend") {
      return true;
    }

    return (
      order.nextStages?.includes(status) ??
      false
    );
  };

  // ========================================
  // UPDATE PESANAN
  // ========================================

  const updateOrder = async (
    id: string,
    patch: Partial<Order>
  ): Promise<boolean> => {
    if (
      savingRef.current ||
      ordersLoading
    ) {
      notify(
        "Tunggu proses sebelumnya selesai."
      );

      return false;
    }

    setSavingError("");

    const target = orders.find(
      (order) => order.id === id
    );

    if (!target) {
      return handleSavingError(
        new Error(
          "Pesanan tidak ditemukan."
        )
      );
    }

    // ========================================
    // UPDATE PESANAN LOKAL LAMA
    // ========================================

    if (target.source !== "backend") {
      update((s) => ({
        orders: s.orders.map(
          (order) =>
            order.id === id
              ? { ...order, ...patch }
              : order
        ),
      }));

      return true;
    }

    // ========================================
    // VALIDASI ID BACKEND
    // ========================================

    if (!target.backendId) {
      return handleSavingError(
        new Error(
          "ID pesanan backend tidak ditemukan."
        )
      );
    }

    // ========================================
    // VALIDASI FIELD YANG DIDUKUNG
    // ========================================

    const allowedFields = [
      "status",
      "lab",
      "note",
      "revisionNote",
      "rx",
    ];

    const unsupportedFields =
      Object.keys(patch).filter(
        (key) =>
          !allowedFields.includes(key)
      );

    if (unsupportedFields.length > 0) {
      return handleSavingError(
        new Error(
          "Perubahan data tersebut belum didukung backend."
        )
      );
    }

    // Koreksi ukuran resep belum memiliki
    // endpoint penyimpanan tersendiri.

    if (
      patch.rx !== undefined &&
      JSON.stringify(patch.rx) !==
        JSON.stringify(target.rx)
    ) {
      return handleSavingError(
        new Error(
          "Penyimpanan koreksi ukuran resep belum didukung backend."
        )
      );
    }

    // ========================================
    // DETEKSI PERUBAHAN DATA
    // ========================================

    const statusChanged =
      patch.status !== undefined &&
      patch.status !== target.status;

    const labChanged =
      patch.lab !== undefined &&
      JSON.stringify(patch.lab) !==
        JSON.stringify(target.lab);

    const noteChanged =
      patch.note !== undefined &&
      patch.note !== target.note;

    const revisionChanged =
      patch.revisionNote !== undefined &&
      patch.revisionNote !==
        target.revisionNote;

    // Catatan hanya dikirim ketika
    // meminta revisi pesanan.

    if (
      (noteChanged || revisionChanged) &&
      !(
        statusChanged &&
        patch.status === "revisi"
      )
    ) {
      return handleSavingError(
        new Error(
          "Penyimpanan catatan ini belum didukung backend."
        )
      );
    }

    // ========================================
    // VALIDASI TRANSISI STATUS
    // ========================================

    if (
      patch.status &&
      !canChangeStatus(
        target,
        patch.status
      )
    ) {
      return handleSavingError(
        new Error(
          "Perubahan status tidak diizinkan backend."
        )
      );
    }

    if (
      statusChanged &&
      patch.status === "revisi" &&
      !(patch.revisionNote ?? patch.note ?? "").trim()
    ) {
      return handleSavingError(
        new Error(
          "Alasan revisi harus diisi."
        )
      );
    }

    // ========================================
    // VALIDASI PROGRES LAB
    // ========================================

    if (labChanged && patch.lab) {
      const lab = patch.lab;

      if (
        (lab.table !== 1 && lab.table !== 2) ||
        !Number.isInteger(lab.step) ||
        lab.step < 0 ||
        lab.step > 4 ||
        !Array.isArray(lab.qc) ||
        lab.qc.length !== 4 ||
        !lab.qc.every(
          (item) => typeof item === "boolean"
        )
      ) {
        return handleSavingError(
          new Error(
            "Data progres laboratorium tidak valid."
          )
        );
      }
    }

    // Simpan progres lab dan status
    // melalui request terpisah.

    if (statusChanged && labChanged) {
      return handleSavingError(
        new Error(
          "Simpan progres lab terlebih dahulu, lalu ubah status pesanan."
        )
      );
    }

    if (
      !statusChanged &&
      !labChanged
    ) {
      return true;
    }

    // ========================================
    // SIMPAN KE BACKEND
    // ========================================

    savingRef.current = true;
    setSaving(true);

    try {
      // SIMPAN PROGRES LAB

      if (labChanged && patch.lab) {
        await updateAdminOrderLab(
          target.backendId,
          patch.lab
        );
      }

      // SIMPAN STATUS PESANAN

      if (
        statusChanged &&
        patch.status
      ) {
        const backendStage =
          ADMIN_STATUS_TO_BACKEND_STAGE[
            patch.status
          ];

        const note =
          patch.status === "revisi"
            ? (
                patch.revisionNote ??
                patch.note ??
                ""
              ).trim()
            : undefined;

        await updateAdminOrderStage(
          target.backendId,
          backendStage,
          note
        );
      }

      return true;
    } catch (error) {
      return handleSavingError(error);
    } finally {
      refreshAdminData();

      savingRef.current = false;
      setSaving(false);
    }
  };

  // ========================================
  // UPDATE STATUS PESANAN
  // ========================================

  const setStatus = async (
    ids: string[],
    status: OrderStatus
  ): Promise<boolean> => {
    if (
      savingRef.current ||
      ordersLoading
    ) {
      notify(
        "Tunggu proses sebelumnya selesai."
      );

      return false;
    }

    setSavingError("");

    const uniqueIds = [...new Set(ids)];

    const selected = orders.filter(
      (order) =>
        uniqueIds.includes(order.id)
    );

    // ========================================
    // VALIDASI PESANAN
    // ========================================

    if (
      selected.length === 0 ||
      selected.length !== uniqueIds.length
    ) {
      return handleSavingError(
        new Error(
          "Pesanan tidak ditemukan."
        )
      );
    }

    const invalidOrder = selected.find(
      (order) =>
        !canChangeStatus(order, status)
    );

    if (invalidOrder) {
      return handleSavingError(
        new Error(
          `Status pesanan ${invalidOrder.id} tidak dapat diubah.`
        )
      );
    }

    // ========================================
    // PISAHKAN BACKEND DAN LOKAL
    // ========================================

    const backendSelected =
      selected.filter(
        (order) =>
          order.source === "backend" &&
          order.status !== status
      );

    const localSelected =
      selected.filter(
        (order) =>
          order.source !== "backend"
      );

    if (
      status === "revisi" &&
      backendSelected.length > 0
    ) {
      return handleSavingError(
        new Error(
          "Gunakan halaman validasi untuk memasukkan alasan revisi."
        )
      );
    }

    if (
      backendSelected.some(
        (order) => !order.backendId
      )
    ) {
      return handleSavingError(
        new Error(
          "ID pesanan backend tidak ditemukan."
        )
      );
    }

    // ========================================
    // SIMPAN STATUS
    // ========================================

    savingRef.current = true;
    setSaving(true);

    let completed = 0;

    try {
      // Update setiap pesanan backend.

      for (const order of backendSelected) {
        await updateAdminOrderStage(
          order.backendId!,
          ADMIN_STATUS_TO_BACKEND_STAGE[
            status
          ]
        );

        completed += 1;
      }

      // Update pesanan lokal lama.

      const localIds =
        localSelected.map(
          (order) => order.id
        );

      if (localIds.length > 0) {
        update((s) => ({
          orders: s.orders.map(
            (order) =>
              localIds.includes(order.id)
                ? { ...order, status }
                : order
          ),
        }));
      }

      return true;
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal mengubah status.";

      return handleSavingError(
        new Error(
          `${completed} dari ${backendSelected.length} pesanan backend berhasil diperbarui. ${message}`
        )
      );
    } finally {
      if (backendSelected.length > 0) {
        refreshAdminData();
      }

      savingRef.current = false;
      setSaving(false);
    }
  };

  // ========================================
  // UPDATE LABORATORIUM
  // ========================================

  const updateLab = async (
    id: string,
    lab: LabProgress
  ): Promise<boolean> => {
    return updateOrder(id, { lab });
  };

  // ========================================
  // TAMBAH PELANGGAN LOKAL
  // KOMPATIBILITAS KOMPONEN LAMA
  // ========================================

  const addCustomer = (
    name: string,
    phone: string
  ): string => {
    const normalizePhone = (
      value: string
    ) => {
      const digits =
        value.replace(/\D/g, "");

      if (digits.startsWith("0")) {
        return `62${digits.slice(1)}`;
      }

      return digits;
    };

    // Cek pelanggan backend dan lokal
    // agar tidak membuat duplikat lokal.

    const found = customers.find(
      (customer) =>
        normalizePhone(customer.phone) ===
          normalizePhone(phone) &&
        customer.name
          .trim()
          .toLowerCase() ===
          name.trim().toLowerCase()
    );

    if (found) {
      return found.id;
    }

    const id =
      `c-${crypto.randomUUID()}`;

    update((s) => ({
      customers: [
        {
          id,
          name: name.trim(),
          phone: phone.trim(),
        },
        ...s.customers,
      ],
    }));

    return id;
  };

  // ========================================
  // TAMBAH PESANAN LOKAL
  // KOMPATIBILITAS KOMPONEN LAMA
  // ========================================

  const addOrder = (
    name: string,
    phone: string,
    data: NewOrder
  ): string => {
    const customerId = addCustomer(
      name,
      phone
    );

    const id =
      `LOCAL-${new Date().getFullYear()}-` +
      crypto.randomUUID();

    const order: Order = {
      ...data,

      id,

      source: "local",

      customerId,

      createdAt:
        new Date().toISOString(),

      status: "perlu-dicek",

      lab: {
        table: 1,
        step: 0,

        qc: [
          false,
          false,
          false,
          false,
        ],
      },
    };

    update((s) => ({
      orders: [
        order,
        ...s.orders,
      ],

      notifications: [
        {
          id:
            `n-${crypto.randomUUID()}`,

          orderId: id,

          message:
            `Resep ${name} menunggu validasi.`,

          read: false,
        },

        ...s.notifications,
      ],
    }));

    return id;
  };

  // ========================================
  // RETURN STORE
  // ========================================

  return {
    state,

    // DATA PESANAN

    orders,
    ordersLoading,
    ordersError,
    ordersErrorStatus,
    ordersPagination,

    refreshOrders,

    // DATA PELANGGAN

    customers,
    customersStats,
    customersPagination,
    customersLoading,
    customersError,
    customersErrorStatus,

    refreshCustomers,

    // REFRESH KESELURUHAN

    refreshAdminData,

    // STATUS PENYIMPANAN

    saving,
    savingError,

    // NOTIFIKASI

    toast,
    notify,

    // UPDATE DATA

    update,
    updateOrder,
    setStatus,
    updateLab,

    canChangeStatus,

    // KOMPATIBILITAS KOMPONEN LAMA

    addCustomer,
    addOrder,
  };
}

// ========================================
// ADMIN CONTEXT
// ========================================

type Store =
  ReturnType<typeof useStore>;

const AdminContext = createContext<
  (Omit<Store, "state"> & State) | null
>(null);

// ========================================
// ADMIN PROVIDER
// ========================================

export function AdminProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { state, ...actions } =
    useStore();

  if (!state) {
    return (
      <div className="p-10 text-slate-500">
        Memuat data toko…
      </div>
    );
  }

  return (
    <AdminContext.Provider
      value={{
        ...state,
        ...actions,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

// ========================================
// HOOK ADMIN
// ========================================

export function useAdmin() {
  const ctx = useContext(
    AdminContext
  );

  if (!ctx) {
    throw new Error(
      "useAdmin harus dipakai di dalam AdminProvider"
    );
  }

  return ctx;
}