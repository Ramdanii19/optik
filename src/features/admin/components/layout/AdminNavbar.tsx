
"use client";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Menu,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  Store,
} from "lucide-react";

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/pesanan": "Pesanan Masuk",
  "/admin/catat": "Catat Pesanan & Resep",
  "/admin/validasi": "Validasi Resep",
  "/admin/lab": "Proses Lab",
  "/admin/resep": "Data Resep Pelanggan",
  "/admin/pelanggan": "Daftar Pelanggan",
  "/admin/pengaturan": "Pengaturan Toko",
};

interface AdminNavbarProps {
  onMenuClick: () => void;
}

export default function AdminNavbar({
  onMenuClick,
}: AdminNavbarProps) {
  const pathname = usePathname();
  const { settings } = useAdminSettings();

  const [panel, setPanel] = useState<
    "notification" | "profile" | null
  >(null);

  const [unread, setUnread] = useState(true);

  const title = pageTitles[pathname || "/admin"] || "Admin";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Buka sidebar"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {title}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            Panel Pengelolaan Optik ABC
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        {/* Notification */}
        <div className="relative">
          <button
            type="button"
            aria-label="Notifikasi"
            aria-expanded={panel === "notification"}
            onClick={() => {
              setPanel(
                panel === "notification"
                  ? null
                  : "notification"
              );
              setUnread(false);
            }}
            className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50"
          >
            <Bell size={20} />

            {unread && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
            )}
          </button>

          {panel === "notification" && (
            <div className="absolute right-0 top-14 w-64 rounded-xl border border-slate-200 bg-white shadow-lg sm:w-80">
              <div className="border-b border-slate-100 p-4">
                <h3 className="font-semibold">
                  Notifikasi
                </h3>
              </div>

              <div className="p-4">
                <p className="text-sm font-medium text-slate-800">
                  Selamat datang di dashboard admin
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Notifikasi pesanan akan ditampilkan di sini.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="h-8 w-px bg-slate-200" />

        {/* Profile */}
        <div className="relative">
          <button
            type="button"
            aria-label="Menu profil"
            aria-expanded={panel === "profile"}
            onClick={() =>
              setPanel(
                panel === "profile" ? null : "profile"
              )
            }
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F4C4A] text-white">
              <UserRound size={20} />
            </div>

            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {settings.profile.name}
              </p>
              <p className="text-xs text-slate-500">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-slate-500 sm:block"
            />
          </button>

          {panel === "profile" && (
            <div className="absolute right-0 top-14 w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
              <Link
                href="/admin/pengaturan"
                onClick={() => setPanel(null)}
                className="flex items-center gap-3 rounded-lg p-3 text-sm text-slate-700 hover:bg-slate-100"
              >
                <Settings size={17} />
                Pengaturan Toko
              </Link>

              <Link
                href="/"
                onClick={() => setPanel(null)}
                className="flex items-center gap-3 rounded-lg p-3 text-sm text-slate-700 hover:bg-slate-100"
              >
                <Store size={17} />
                Kembali ke Toko
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
