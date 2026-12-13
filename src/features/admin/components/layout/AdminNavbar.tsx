"use client";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  fetchAuthProfile,
  getCurrentUser,
  logoutUser,
  type AuthUser,
} from "@/services/userService";

import { useAdmin } from "../../context/AdminContext";

import {
  Badge,
  Icon,
  btn,
} from "../AdminUI";

// ========================================
// ADMIN NAVBAR
// ========================================

export default function AdminNavbar({
  onMenu,
}: {
  onMenu: () => void;
}) {
  const router = useRouter();

  const {
    orders,
    customers,
    notifications,
    ordersLoading,
    ordersError,
    update,
    notify,
  } = useAdmin();

  const [query, setQuery] = useState("");

  const [menu, setMenu] = useState<
    "notif" | "profile" | null
  >(null);

  const [profile, setProfile] =
    useState<AuthUser | null>(() => {
      const currentUser = getCurrentUser();

      return currentUser?.role === "admin"
        ? currentUser
        : null;
    });

  const [loggingOut, setLoggingOut] =
    useState(false);

  const search = useRef<HTMLInputElement>(null);

  const searchContainer =
    useRef<HTMLDivElement>(null);

  const notificationContainer =
    useRef<HTMLDivElement>(null);

  const profileContainer =
    useRef<HTMLDivElement>(null);

  const logoutRef = useRef(false);

  // ========================================
  // PROFIL ADMIN DARI BACKEND
  // ========================================

  useEffect(() => {
    const controller = new AbortController();

    const loadProfile = async () => {
      try {
        const data = await fetchAuthProfile(
          controller.signal
        );

        if (controller.signal.aborted) return;

        if (data.role === "admin") {
          setProfile(data);
        }
      } catch {
        // Verifikasi akses utama ditangani
        // oleh AdminAuthGuard di AdminLayout.
        // Jangan mengganti profil dengan data dummy.
      }
    };

    void loadProfile();

    return () => controller.abort();
  }, []);

  // ========================================
  // DATA PELANGGAN
  // ========================================

  const customerMap = useMemo(
    () =>
      new Map(
        customers.map((customer) => [
          customer.id,
          customer,
        ])
      ),
    [customers]
  );

  const nameOf = (id: string) =>
    customerMap.get(id)?.name ||
    "Pelanggan belum tersedia";

  // ========================================
  // PESANAN BACKEND
  // ========================================

  const backendOrders = useMemo(
    () =>
      orders.filter(
        (order) => order.source === "backend"
      ),
    [orders]
  );

  // ========================================
  // NOTIFIKASI
  // ========================================

  const backendOrderIds = useMemo(
    () =>
      new Set(
        backendOrders.map((order) => order.id)
      ),
    [backendOrders]
  );

  const visibleNotifications = useMemo(
    () =>
      notifications.filter((notification) =>
        backendOrderIds.has(notification.orderId)
      ),
    [notifications, backendOrderIds]
  );

  const unread = visibleNotifications.filter(
    (notification) => !notification.read
  ).length;

  // ========================================
  // KEYBOARD SHORTCUT
  // ========================================

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();

        setMenu(null);

        search.current?.focus();
      }

      if (event.key === "Escape") {
        setQuery("");
        setMenu(null);

        search.current?.blur();
      }
    };

    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener(
        "keydown",
        onKey
      );
    };
  }, []);

  // ========================================
  // KLIK DI LUAR DROPDOWN
  // ========================================

  useEffect(() => {
    const handleOutsideClick = (
      event: MouseEvent
    ) => {
      const target = event.target;

      if (!(target instanceof Node)) return;

      if (
        searchContainer.current &&
        !searchContainer.current.contains(target)
      ) {
        setQuery("");
      }

      const insideNotification =
        notificationContainer.current?.contains(
          target
        );

      const insideProfile =
        profileContainer.current?.contains(target);

      if (!insideNotification && !insideProfile) {
        setMenu(null);
      }
    };

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // ========================================
  // PENCARIAN PESANAN
  // ========================================

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return [];

    return backendOrders
      .filter((order) => {
        const customer = customerMap.get(
          order.customerId
        );

        const searchable = [
          order.id,
          customer?.name,
          customer?.phone,
          customer?.email,
          order.frame,
          order.lens,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchable.includes(q);
      })
      .slice(0, 6);
  }, [q, backendOrders, customerMap]);

  // ========================================
  // BUKA DETAIL PESANAN
  // ========================================

  const openOrder = (id: string) => {
    setQuery("");
    setMenu(null);

    router.push(
      `/admin/pesanan?open=${encodeURIComponent(id)}`
    );
  };

  // ========================================
  // TANDAI NOTIFIKASI DIBACA
  // ========================================

  const markAsRead = (id: string) => {
    update((state) => ({
      notifications: state.notifications.map(
        (notification) =>
          notification.id === id
            ? {
                ...notification,
                read: true,
              }
            : notification
      ),
    }));
  };

  const markAllAsRead = () => {
    const visibleIds = new Set(
      visibleNotifications.map(
        (notification) => notification.id
      )
    );

    update((state) => ({
      notifications: state.notifications.map(
        (notification) =>
          visibleIds.has(notification.id)
            ? {
                ...notification,
                read: true,
              }
            : notification
      ),
    }));
  };

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = async () => {
    if (logoutRef.current) return;

    logoutRef.current = true;

    setLoggingOut(true);

    try {
      await logoutUser();

      setMenu(null);
      setQuery("");

      router.replace("/login");
      router.refresh();
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Gagal keluar. Silakan coba lagi."
      );

      logoutRef.current = false;

      setLoggingOut(false);
    }
  };

  // ========================================
  // TAMPILAN NAVBAR
  // ========================================

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-[var(--admin-bg,#f6f5f0)]/90 py-3 backdrop-blur">

      {/* MENU MOBILE */}

      <button
        type="button"
        aria-label="Buka menu"
        onClick={onMenu}
        className="rounded-full bg-white p-2 leading-none lg:hidden"
      >
        <Icon name="menu" />
      </button>

      {/* ========================================
          SEARCH
          ======================================== */}

      <div
        ref={searchContainer}
        className="relative min-w-0 max-w-md flex-1"
      >
        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">

          <Icon
            name="search"
            className="text-slate-400"
          />

          <input
            ref={search}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setMenu(null);
            }}
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                results.length > 0 &&
                !ordersLoading &&
                !ordersError
              ) {
                openOrder(results[0].id);
              }
            }}
            aria-label="Cari pesanan"
            placeholder="Cari No. Nota, Pasien, Frame..."
            className="w-full min-w-0 bg-transparent text-sm outline-none"
          />

          {query ? (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => setQuery("")}
              className="leading-none text-slate-400 hover:text-slate-600"
            >
              <Icon name="close" />
            </button>
          ) : (
            <kbd className="hidden rounded bg-slate-100 px-2 text-xs text-slate-500 sm:block">
              Ctrl+K
            </kbd>
          )}

        </div>

        {/* HASIL PENCARIAN */}

        {q && (
          <div className="absolute left-0 right-0 mt-2 max-h-96 overflow-y-auto rounded-2xl bg-white p-2 shadow-xl">

            {ordersLoading ? (
              <p className="p-3 text-sm text-slate-500">
                Memuat data pesanan...
              </p>
            ) : ordersError ? (
              <p className="p-3 text-sm text-red-600">
                Data pesanan gagal dimuat.
              </p>
            ) : results.length === 0 ? (
              <div className="px-3 py-6 text-center">

                <Icon
                  name="search_off"
                  className="text-3xl text-slate-300"
                />

                <p className="mt-2 text-sm font-semibold text-slate-600">
                  Pesanan tidak ditemukan
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Coba nomor nota atau nama pelanggan
                  lainnya.
                </p>

              </div>
            ) : (
              <>
                <p className="px-2 py-2 text-xs font-semibold text-slate-400">
                  HASIL PENCARIAN
                </p>

                {results.map((order) => (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() =>
                      openOrder(order.id)
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl p-3 text-left text-sm hover:bg-slate-100"
                  >
                    <span className="min-w-0">

                      <b className="block truncate tabular-nums">
                        {order.id}
                      </b>

                      <span className="block truncate text-slate-600">
                        {nameOf(order.customerId)}
                      </span>

                      <span className="block truncate text-xs text-slate-400">
                        {order.frame ||
                          order.lens ||
                          "-"}
                      </span>

                    </span>

                    <Badge status={order.status} />

                  </button>
                ))}
              </>
            )}

          </div>
        )}
      </div>

      {/* ========================================
          NOTIFIKASI
          ======================================== */}

      <div
        ref={notificationContainer}
        className="relative ml-auto"
      >
        <button
          type="button"
          aria-label={`Notifikasi, ${unread} belum dibaca`}
          aria-expanded={menu === "notif"}
          onClick={() => {
            setQuery("");

            setMenu(
              menu === "notif"
                ? null
                : "notif"
            );
          }}
          className="relative cursor-pointer rounded-full bg-white p-2.5 leading-none shadow-sm"
        >
          <Icon name="notifications" />

          {unread > 0 &&
            !ordersLoading &&
            !ordersError && (
              <span className="absolute -right-0.5 -top-0.5 rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">
                {unread > 99 ? "99+" : unread}
              </span>
            )}

        </button>

        {menu === "notif" && (
          <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-3 shadow-xl">

            <div className="mb-3 flex items-center justify-between">

              <div className="font-bold">
                Notifikasi
              </div>

              {unread > 0 && (
                <span className="rounded-full bg-[#186764]/10 px-2 py-1 text-xs font-semibold text-[#186764]">
                  {unread} baru
                </span>
              )}

            </div>

            <div className="max-h-72 overflow-y-auto">

              {ordersLoading ? (
                <p className="p-3 text-sm text-slate-500">
                  Memuat data pesanan...
                </p>
              ) : ordersError ? (
                <p className="p-3 text-sm text-red-600">
                  Data pesanan tidak dapat dimuat.
                </p>
              ) : visibleNotifications.length === 0 ? (
                <div className="py-8 text-center">

                  <Icon
                    name="notifications_none"
                    className="text-4xl text-slate-300"
                  />

                  <p className="mt-2 text-sm font-semibold text-slate-600">
                    Belum ada notifikasi
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Notifikasi aktivitas pesanan
                    akan ditampilkan di sini.
                  </p>

                </div>
              ) : (
                visibleNotifications.map(
                  (notification) => (
                    <button
                      key={notification.id}
                      type="button"
                      onClick={() => {
                        markAsRead(notification.id);

                        openOrder(
                          notification.orderId
                        );
                      }}
                      className={`mb-1 block w-full cursor-pointer rounded-xl p-3 text-left text-sm transition-colors hover:bg-slate-100 ${
                        notification.read
                          ? "text-slate-400"
                          : "bg-[#186764]/5"
                      }`}
                    >
                      <div className="flex items-center gap-2">

                        {!notification.read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#186764]" />
                        )}

                        <b className="tabular-nums">
                          {notification.orderId}
                        </b>

                      </div>

                      <p className="mt-1 leading-relaxed">
                        {notification.message}
                      </p>

                    </button>
                  )
                )
              )}

            </div>

            <button
              type="button"
              disabled={
                !unread ||
                ordersLoading ||
                !!ordersError
              }
              onClick={markAllAsRead}
              className={`${btn.ghost} mt-2 w-full disabled:cursor-not-allowed disabled:opacity-50`}
            >
              Tandai sudah dibaca
            </button>

            <p className="mt-2 text-center text-[10px] text-slate-400">
              Notifikasi aktivitas lokal admin
            </p>

          </div>
        )}
      </div>

      {/* ========================================
          PROFIL ADMIN
          ======================================== */}

      <div
        ref={profileContainer}
        className="relative"
      >
        <button
          type="button"
          aria-label="Profil admin"
          aria-expanded={menu === "profile"}
          onClick={() => {
            setQuery("");

            setMenu(
              menu === "profile"
                ? null
                : "profile"
            );
          }}
          className="flex cursor-pointer items-center gap-2 rounded-full bg-white p-1.5 shadow-sm"
        >
          <span className="hidden max-w-40 truncate pl-2 text-sm font-semibold sm:block">
            {profile?.name || "Admin"}
          </span>

          <span className="rounded-full bg-[var(--admin-dark,#072f2e)] p-1 leading-none text-[var(--admin-accent,#c99738)]">
            <Icon name="person" />
          </span>

        </button>

        {menu === "profile" && (
          <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl bg-white p-4 shadow-xl">

            {/* IDENTITAS ADMIN */}

            <div className="mb-4 flex items-center gap-3">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#072f2e] text-[#c99738]">

                <Icon
                  name="person"
                  className="text-3xl"
                />

              </div>

              <div className="min-w-0">

                <div className="truncate font-bold">
                  {profile?.name || "Admin"}
                </div>

                <div className="break-all text-xs text-slate-500">
                  {profile?.email ||
                    "Email belum tersedia"}
                </div>

                <span className="mt-1 inline-block rounded-full bg-[#186764]/10 px-2 py-0.5 text-[10px] font-semibold text-[#186764]">
                  Administrator
                </span>

              </div>

            </div>

            <div className="mb-3 border-t border-slate-100" />

            {/* DAFTAR KARYAWAN */}

            <Link
              href="/admin/karyawan"
              onClick={() => setMenu(null)}
              className={`${btn.ghost} mb-2 w-full`}
            >
              <Icon name="group" />

              Daftar Karyawan

            </Link>

            {/* LOGOUT */}

            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className={`${btn.danger} w-full disabled:cursor-not-allowed disabled:opacity-50`}
            >
              {loggingOut ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
              ) : (
                <Icon name="logout" />
              )}

              {loggingOut
                ? "Keluar..."
                : "Keluar"}

            </button>

          </div>
        )}
      </div>
    </header>
  );
}