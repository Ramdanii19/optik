"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAdmin } from "../../context/AdminContext";
import { Badge, Icon, btn } from "../AdminUI";

export default function AdminNavbar({ onMenu }: { onMenu: () => void }) {
  const { orders, customers, notifications, update } = useAdmin();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState<"notif" | "profile" | null>(null);
  const search = useRef<HTMLInputElement>(null);
  const unread = notifications.filter((n) => !n.read).length;
  const nameOf = (id: string) => customers.find((c) => c.id === id)?.name ?? "";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
      if (e.key === "Escape") {
        setQuery("");
        setMenu(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const q = query.trim().toLowerCase();
  const results = q
    ? orders.filter((o) => `${o.id} ${nameOf(o.customerId)} ${o.frame}`.toLowerCase().includes(q)).slice(0, 6)
    : [];

  const open = (id: string) => {
    setQuery("");
    setMenu(null);
    router.push(`/admin/pesanan?open=${id}`);
  };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-[var(--admin-bg,#f6f5f0)]/90 py-3 backdrop-blur">
      <button type="button" aria-label="Buka menu" onClick={onMenu} className="rounded-full bg-white p-2 leading-none lg:hidden">
        <Icon name="menu" />
      </button>
      <div className="relative min-w-0 max-w-md flex-1">
        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
          <Icon name="search" className="text-slate-400" />
          <input ref={search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari No. Nota, Pasien, Frame..."
            className="w-full min-w-0 bg-transparent text-sm outline-none" />
          <kbd className="hidden rounded bg-slate-100 px-2 text-xs text-slate-500 sm:block">Ctrl+K</kbd>
        </div>
        {q && (
          <div className="absolute mt-2 w-full rounded-2xl bg-white p-2 shadow-xl">
            {results.length === 0 && <p className="p-3 text-sm text-slate-500">Tidak ditemukan.</p>}
            {results.map((o) => (
              <button key={o.id} type="button" onClick={() => open(o.id)}
                className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl p-2 text-left text-sm hover:bg-slate-100">
                <span><b className="tabular-nums">{o.id}</b><br />{nameOf(o.customerId)}</span>
                <Badge status={o.status} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative ml-auto">
        <button type="button" aria-label="Notifikasi" onClick={() => setMenu(menu === "notif" ? null : "notif")}
          className="relative cursor-pointer rounded-full bg-white p-2.5 leading-none shadow-sm">
          <Icon name="notifications" />
          {unread > 0 && <span className="absolute -right-0.5 -top-0.5 rounded-full bg-red-600 px-1.5 text-[10px] font-bold leading-4 text-white">{unread}</span>}
        </button>
        {menu === "notif" && (
          <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white p-3 shadow-xl">
            <div className="mb-2 font-bold">Notifikasi</div>
            <div className="max-h-72 overflow-y-auto">
              {notifications.map((n) => (
                <button key={n.id} type="button" className={`block w-full cursor-pointer rounded-xl p-2 text-left text-sm hover:bg-slate-100 ${n.read ? "opacity-50" : ""}`}
                  onClick={() => {
                    update((s) => ({ notifications: s.notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)) }));
                    open(n.orderId);
                  }}>
                  <b className="tabular-nums">{n.orderId}</b><br />{n.message}
                </button>
              ))}
            </div>
            <button type="button" disabled={!unread} className={`${btn.ghost} mt-2 w-full`}
              onClick={() => update((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) }))}>
              Tandai sudah dibaca
            </button>
          </div>
        )}
      </div>

      <div className="relative">
        <button type="button" onClick={() => setMenu(menu === "profile" ? null : "profile")}
          className="flex cursor-pointer items-center gap-2 rounded-full bg-white p-1.5 shadow-sm">
          <span className="hidden pl-2 text-sm font-semibold sm:block">Admin Toko</span>
          <span className="rounded-full bg-[var(--admin-dark,#072f2e)] p-1 leading-none text-[var(--admin-accent,#c99738)]"><Icon name="person" /></span>
        </button>
        {menu === "profile" && (
          <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white p-4 shadow-xl">
            <div className="font-bold">Dr. Ratna, O.D</div>
            <div className="mb-3 text-sm text-slate-500">Refraksionis Optisien</div>
            <Link href="/admin/karyawan" onClick={() => setMenu(null)} className={`${btn.ghost} mb-2 w-full`}>Daftar Karyawan</Link>
            <Link href="/login" className={`${btn.danger} w-full`}>Keluar</Link>
          </div>
        )}
      </div>
    </header>
  );
}