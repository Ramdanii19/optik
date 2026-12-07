
"use client";
import { useAdminSettings } from "../../hooks/useAdminSettings";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Glasses,
  LayoutDashboard,
  ShoppingBag,
  ClipboardPlus,
  ClipboardCheck,
  Wrench,
  FileText,
  Users,
  Settings,
  ArrowLeft,
  X,
} from "lucide-react";

const menuItems = [
  {
    label: "Beranda",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Pesanan Masuk",
    href: "/admin/pesanan",
    icon: ShoppingBag,
  },
  {
    label: "Catat Pesanan & Resep",
    href: "/admin/catat",
    icon: ClipboardPlus,
  },
  {
    label: "Validasi Resep",
    href: "/admin/validasi",
    icon: ClipboardCheck,
  },
  {
    label: "Proses Lab",
    href: "/admin/lab",
    icon: Wrench,
  },
  {
    label: "Data Resep Pelanggan",
    href: "/admin/resep",
    icon: FileText,
  },
  {
    label: "Daftar Pelanggan",
    href: "/admin/pelanggan",
    icon: Users,
  },
  {
    label: "Pengaturan Toko",
    href: "/admin/pengaturan",
    icon: Settings,
  },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminSidebar({
  isOpen,
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { settings } = useAdminSettings();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#11131A] text-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#C7F464] text-[#11131A]">
            <Glasses size={26} />
          </div>

          <div>
            <h1 className="text-lg font-bold"> {settings.store.name}</h1>
            <p className="text-xs text-gray-400">
              Admin Management
            </p>
          </div>

          <button
            type="button"
            aria-label="Tutup sidebar"
            onClick={onClose}
            className="ml-auto lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-6">
          <p className="mb-4 px-3 text-[11px] font-semibold tracking-widest text-gray-500">
            MENU UTAMA
          </p>

          <div className="space-y-1.5">
            {menuItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                item.href === "/admin"
                  ? pathname === item.href
                  : pathname === item.href ||
                    pathname?.startsWith(item.href + "/");

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#C7F464] text-[#11131A]"
                      : "text-gray-400 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} className="shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer sidebar */}
        <div className="border-t border-white/10 p-4">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={18} />
            Kembali ke Toko
          </Link>

          <p className="mt-4 text-center text-[11px] text-gray-600">
            © Optik ABC
          </p>
        </div>
      </aside>
    </>
  );
}
