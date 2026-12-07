"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import type { OrderStatus } from "../types/admin";
import { isToday, rupiah } from "../utils/customerUtils";
import { Badge, Icon, PageHeader, Stat, Tabs, btn, card } from "./AdminUI";

export default function AdminDashboard() {
  const { orders, customers } = useAdmin();
  const router = useRouter();
  const [filter, setFilter] = useState<"semua" | OrderStatus>("semua");
  const count = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  const recent = orders.filter((o) => filter === "semua" || o.status === filter).slice(0, 5);

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - i));
    const list = orders.filter((o) => new Date(o.createdAt).toDateString() === day.toDateString());
    return {
      label: day.toLocaleDateString("id-ID", { weekday: "short" }),
      resep: list.filter((o) => o.type !== "frame").length,
      frame: list.filter((o) => o.type === "frame").length,
      omzet: list.reduce((sum, o) => sum + o.total, 0),
    };
  });
  const max = Math.max(1, ...week.map((d) => Math.max(d.resep, d.frame)));

  const tasks = [
    { n: count("perlu-dicek"), text: "resep perlu dicek", href: "/admin/validasi", icon: "fact_check" },
    { n: count("revisi"), text: "resep butuh revisi", href: "/admin/validasi", icon: "report" },
    { n: count("sedang-dibuat"), text: "kacamata di lab", href: "/admin/lab", icon: "precision_manufacturing" },
    { n: count("siap"), text: "pesanan siap diserahkan", href: "/admin/pesanan?status=siap", icon: "local_shipping" },
  ].filter((t) => t.n > 0);

  return (
    <>
      <PageHeader title="Ringkasan Toko Hari Ini" desc="Pantau pesanan dan tugas yang harus dikerjakan.">
        <Link href="/admin/catat" className={btn.lime}><Icon name="add" /> Catat Pesanan Baru</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pesanan Masuk Hari Ini" value={orders.filter((o) => isToday(o.createdAt)).length} icon="shopping_bag"
          onClick={() => router.push("/admin/pesanan")} />
        <Stat label="Perlu Diproses" value={count("perlu-dicek") + count("revisi") + count("sedang-dibuat")} icon="build"
          onClick={() => router.push("/admin/validasi")} />
        <Stat label="Siap Diambil / Dikirim" value={count("siap")} icon="local_shipping"
          onClick={() => router.push("/admin/pesanan?status=siap")} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className={`${card} xl:col-span-2`}>
          <div className="flex flex-wrap justify-between gap-2">
            <h2 className="font-bold">Pesanan 7 Hari Terakhir</h2>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-[#0f4c4a]" /> Lensa Resep</span>
              <span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-[#C7F464]" /> Frame Saja</span>
            </div>
          </div>
          <div className="mt-4 flex h-40 items-end gap-3">
            {week.map((d, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center gap-1"
                title={`${d.resep} lensa resep, ${d.frame} frame, ${rupiah(d.omzet)}`}>
                <div className="flex w-full flex-1 items-end justify-center gap-1">
                  <div className="w-1/3 rounded-t bg-[#0f4c4a]" style={{ height: `${(d.resep / max) * 100}%` }} />
                  <div className="w-1/3 rounded-t bg-[#C7F464]" style={{ height: `${(d.frame / max) * 100}%` }} />
                </div>
                <span className="text-xs text-slate-500">{d.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className={card}>
          <h2 className="mb-3 font-bold">Tugas Prioritas</h2>
          {tasks.length === 0 && <p className="text-sm text-slate-500">Semua tugas sudah selesai.</p>}
          {tasks.map((t) => (
            <Link key={t.text} href={t.href} className="flex items-center gap-3 rounded-xl p-2 text-sm hover:bg-slate-100">
              <Icon name={t.icon} />
              <span className="flex-1"><b>{t.n}</b> {t.text}</span>
              <Icon name="chevron_right" />
            </Link>
          ))}
        </section>
      </div>

      <section className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Pesanan Terbaru</h2>
          <Tabs value={filter} onChange={setFilter}
            items={[["semua", "Semua"], ["perlu-dicek", "Perlu Dicek"], ["sedang-dibuat", "Sedang Dibuat"], ["siap", "Siap Diambil"]]} />
        </div>
        {recent.length === 0 && <p className="py-4 text-sm text-slate-500">Tidak ada pesanan.</p>}
        {recent.map((o) => (
          <div key={o.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 text-sm">
            <b className="w-36 tabular-nums">{o.id}</b>
            <span className="w-36">{customers.find((c) => c.id === o.customerId)?.name}</span>
            <span className="min-w-40 flex-1 text-slate-500">{[o.frame, o.lens].filter(Boolean).join(" + ")}</span>
            <Badge status={o.status} />
            <Link href={`/admin/pesanan?open=${o.id}`} className={btn.ghost}>Lihat</Link>
          </div>
        ))}
      </section>
    </>
  );
}