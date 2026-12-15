"use client";

import Image from "next/image";
import Link from "next/link";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  useRef,
  useState,
} from "react";

import { logoutUser } from "@/services/userService";

import { useAdmin } from "../../context/AdminContext";

import { Icon } from "../AdminUI";

// ========================================
// MENU SIDEBAR
// ========================================

const MENU = [
  ["/admin", "dashboard", "Beranda"],
  ["/admin/pesanan", "receipt_long", "Pesanan Masuk"],
  ["/admin/catat", "document_scanner", "Catat Pesanan"],
  ["/admin/validasi", "fact_check", "Cek Detail Resep"],
  ["/admin/lab", "precision_manufacturing", "Proses Lab"],
  ["/admin/katalog", "eyeglasses", "Katalog Frame"],
  ["/admin/resep", "description", "Data Resep"],
  ["/admin/pelanggan", "group", "Daftar Pelanggan"],
  ["/admin/chat", "chat", "Chat WhatsApp"],
  ["/admin/karyawan", "badge", "Karyawan"],
] as const;

// ========================================
// ADMIN SIDEBAR
// ========================================

export default function AdminSidebar({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const path = usePathname();
  const router = useRouter();

  const {
    orders,
    ordersLoading,
    ordersError,
    notify,
  } = useAdmin();

  const [loggingOut, setLoggingOut] =
    useState(false);

  const logoutRef = useRef(false);

  // ========================================
  // DATA PESANAN BACKEND
  // ========================================

  const backendOrders = orders.filter(
    (order) => order.source === "backend"
  );

  // ========================================
  // INDIKATOR JUMLAH PESANAN
  // ========================================

  const count: Record<string, number> = {
    "/admin/validasi": backendOrders.filter(
      (order) =>
        order.status === "perlu-dicek" ||
        order.status === "revisi"
    ).length,

    "/admin/lab": backendOrders.filter(
      (order) =>
        order.status === "sedang-dibuat"
    ).length,
  };

  const showCount =
    !ordersLoading && !ordersError;

  // ========================================
  // MENU AKTIF
  // ========================================

  const isActive = (href: string) => {
    if (href === "/admin") {
      return path === "/admin";
    }

    return (
      path === href ||
      path.startsWith(`${href}/`)
    );
  };

  // ========================================
  // LOGOUT ADMIN
  // ========================================

  const handleLogout = async () => {
    if (logoutRef.current) {
      return;
    }

    logoutRef.current = true;
    setLoggingOut(true);

    try {
      // Menghapus token dan sesi login.
      await logoutUser();

      // Menutup sidebar pada perangkat mobile.
      onClose();

      // Mengarahkan pengguna ke halaman login.
      router.replace("/login");

      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal keluar. Silakan coba lagi.";

      notify(message);

      logoutRef.current = false;
      setLoggingOut(false);
    }
  };

  // ========================================
  // TAMPILAN SIDEBAR
  // ========================================

  return (
    <>
      {/* OVERLAY MOBILE */}

      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`fixed bottom-3 left-3 top-3 z-40 flex w-60 flex-col overflow-y-auto rounded-2xl bg-[var(--admin-dark,#072f2e)] p-3 text-white transition-transform lg:translate-x-0 ${
          open
            ? "translate-x-0"
            : "-translate-x-[110%]"
        }`}
      >
        {/* ========================================
            LOGO OPTIK
            ======================================== */}

        <div className="mb-6 flex items-center gap-2 px-1 pt-3">
          <Image
            src="/logo/logo.png"
            alt="Logo Optik ABC"
            width={48}
            height={32}
            className="h-8 w-12 object-contain"
          />

          <div>
            <div className="font-bold">
              OPTIK ABC
            </div>

            <div className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-wide text-slate-300">
              Prescription Eyewear
            </div>
          </div>
        </div>

        {/* ========================================
            NAVIGASI MENU
            ======================================== */}

        <nav
          aria-label="Navigasi Admin"
          className="flex flex-1 flex-col gap-1"
        >
          {MENU.map(([href, icon, label]) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={
                  active ? "page" : undefined
                }
                className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[var(--admin-accent,#c99738)] text-white"
                    : "text-slate-300 hover:bg-white/10"
                }`}
              >
                <Icon name={icon} />

                <span className="flex-1">
                  {label}
                </span>

                {/* JUMLAH PESANAN */}

                {showCount &&
                  count[href] > 0 && (
                    <span
                      className="rounded-full bg-white/20 px-2 py-0.5 text-xs"
                      aria-label={`${count[href]} pesanan`}
                    >
                      {count[href]}
                    </span>
                  )}
              </Link>
            );
          })}
        </nav>

        {/* ========================================
            TOMBOL LOGOUT
            ======================================== */}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="mt-3 flex w-full cursor-pointer items-center gap-3 rounded-full border-t border-white/10 px-4 py-2.5 text-left text-sm text-slate-300 transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loggingOut ? (
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <Icon name="logout" />
          )}

          <span>
            {loggingOut
              ? "Keluar..."
              : "Keluar"}
          </span>
        </button>
      </aside>
    </>
  );
}