"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAdmin } from "../../context/AdminContext";
import { Icon } from "../AdminUI";

const MENU = [
  ["/admin", "dashboard", "Beranda"],
  ["/admin/pesanan", "receipt_long", "Pesanan Masuk"],
  ["/admin/catat", "document_scanner", "Catat Pesanan"],
  ["/admin/validasi", "fact_check", "Cek Detail Resep"],
  ["/admin/lab", "precision_manufacturing", "Proses Lab"],
  ["/admin/resep", "description", "Data Resep"],
  ["/admin/pelanggan", "group", "Daftar Pelanggan"],
  ["/admin/pengaturan", "settings", "Pengaturan Toko"],
] as const;

export default function AdminSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const path = usePathname();
  const { orders } = useAdmin();
  const count: Record<string, number> = {
    "/admin/validasi": orders.filter((o) => o.status === "perlu-dicek" || o.status === "revisi").length,
    "/admin/lab": orders.filter((o) => o.status === "sedang-dibuat").length,
  };

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed bottom-3 left-3 top-3 z-40 flex w-60 flex-col overflow-y-auto rounded-2xl bg-[#11131A] p-3 text-white transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-[110%]"}`}>
        <div className="mb-6 flex items-center gap-3 px-2 pt-3">
          <span className="rounded-xl bg-[#C7F464] p-2 leading-none text-[#11131A]"><Icon name="visibility" /></span>
          <div>
            <div className="font-bold">OPTIK ABC</div>
            <div className="text-xs text-slate-400">KACAMATA79</div>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1">
          {MENU.map(([href, icon, label]) => (
            <Link key={href} href={href} onClick={onClose}
              className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold ${path === href ? "bg-[#C7F464] text-[#11131A]" : "text-slate-300 hover:bg-white/10"}`}>
              <Icon name={icon} />
              <span className="flex-1">{label}</span>
              {!!count[href] && <span className="rounded-full bg-white/20 px-2 text-xs">{count[href]}</span>}
            </Link>
          ))}
        </nav>
        <Link href="/login" className="flex items-center gap-3 rounded-full border-t border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:bg-white/10">
          <Icon name="logout" /> Keluar
        </Link>
      </aside>
    </>
  );
}