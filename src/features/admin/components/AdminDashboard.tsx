"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import type { Order, OrderStatus } from "../types/admin";
import { rupiah } from "../utils/customerUtils";
import { Badge, Icon, PageHeader, Stat, Tabs, btn, card, input } from "./AdminUI";

type Period = "minggu" | "bulan" | "tahun" | "semua" | "rentang";
type ChartRange = "7h" | "30h" | "12b" | "semua";

const TEAL = "var(--admin-primary, #186764)";
const GOLD = "var(--admin-accent, #c99738)";

// Format YYYY-MM-DD sesuai jam lokal.
const dayKey = (d: Date) => d.toLocaleDateString("sv-SE");

function periodBounds(period: Period, from: string, to: string): [string, string] {
  const now = new Date();
  const today = dayKey(now);
  if (period === "minggu") {
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    return [dayKey(monday), today];
  }
  if (period === "bulan") return [today.slice(0, 7) + "-01", today];
  if (period === "tahun") return [today.slice(0, 4) + "-01-01", today];
  if (period === "rentang") return [from || "0000-01-01", to || "9999-12-31"];
  return ["0000-01-01", "9999-12-31"];
}

function chartData(orders: Order[], range: ChartRange) {
  const now = new Date();
  let buckets: { key: string; label: string; title: string }[];

  if (range === "7h" || range === "30h") {
    const days = range === "7h" ? 7 : 30;
    buckets = Array.from({ length: days }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - i));
      const title = d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
      // Untuk 30 hari, label ditampilkan tiap 5 hari supaya tidak bertumpuk.
      const label = days === 7 ? d.toLocaleDateString("id-ID", { weekday: "short" }) : (days - 1 - i) % 5 === 0 ? title : "";
      return { key: dayKey(d), label, title };
    });
  } else if (range === "12b") {
    buckets = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - (11 - i), 1);
      return {
        key: dayKey(d).slice(0, 7),
        label: d.toLocaleDateString("id-ID", { month: "short" }),
        title: d.toLocaleDateString("id-ID", { month: "long", year: "numeric" }),
      };
    });
  } else {
    const first = Math.min(now.getFullYear(), ...orders.map((o) => new Date(o.createdAt).getFullYear()));
    buckets = Array.from({ length: now.getFullYear() - first + 1 }, (_, i) => {
      const year = String(first + i);
      return { key: year, label: year, title: year };
    });
  }

  return buckets.map((b) => {
    const list = orders.filter((o) => dayKey(new Date(o.createdAt)).startsWith(b.key));
    return {
      ...b,
      frameLensa: list.filter((o) => o.type === "frame-lensa").length,
      lensa: list.filter((o) => o.type === "lensa").length,
      omzet: list.reduce((sum, o) => sum + o.total, 0),
    };
  });
}

export default function AdminDashboard() {
  const { orders, customers } = useAdmin();
  const router = useRouter();
  const [period, setPeriod] = useState<Period>("bulan");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [range, setRange] = useState<ChartRange>("7h");
  const [filter, setFilter] = useState<"semua" | OrderStatus>("semua");

  const [start, end] = periodBounds(period, from, to);
  const inPeriod = orders.filter((o) => {
    const key = dayKey(new Date(o.createdAt));
    return key >= start && key <= end;
  });
  const countIn = (...s: OrderStatus[]) => inPeriod.filter((o) => s.includes(o.status)).length;
  const countAll = (s: OrderStatus) => orders.filter((o) => o.status === s).length;
  const recent = inPeriod
    .filter((o) => filter === "semua" || o.status === filter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const bars = chartData(orders, range);
  const max = Math.max(1, ...bars.map((b) => Math.max(b.frameLensa, b.lensa)));
  const totalBars = bars.reduce((n, b) => n + b.frameLensa + b.lensa, 0);
  const omzet = bars.reduce((n, b) => n + b.omzet, 0);

  // Tugas selalu dihitung dari semua pesanan, supaya yang lama tidak terlewat.
  const tasks = [
    { n: countAll("perlu-dicek"), title: "Resep perlu dicek", action: "Cek resep", href: "/admin/validasi", icon: "fact_check", color: "bg-amber-100 text-amber-800" },
    { n: countAll("revisi"), title: "Resep butuh revisi", action: "Perbaiki", href: "/admin/validasi", icon: "report", color: "bg-red-100 text-red-700" },
    { n: countAll("sedang-dibuat"), title: "Kacamata di lab", action: "Lihat progres", href: "/admin/lab", icon: "precision_manufacturing", color: "bg-sky-100 text-sky-800" },
    { n: countAll("siap"), title: "Siap diserahkan", action: "Hubungi pelanggan", href: "/admin/pesanan?status=siap", icon: "local_shipping", color: "bg-emerald-100 text-emerald-800" },
  ].filter((t) => t.n > 0);

  return (
    <>
      <PageHeader title="Ringkasan Toko" desc="Pantau pesanan dan tugas yang harus dikerjakan.">
        <select aria-label="Periode" className={`${input} !w-auto !rounded-full`} value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
          <option value="minggu">Minggu Ini</option>
          <option value="bulan">Bulan Ini</option>
          <option value="tahun">Tahun Ini</option>
          <option value="semua">Semua Waktu</option>
          <option value="rentang">Pilih Tanggal</option>
        </select>
        {period === "rentang" && (
          <div className="flex items-center gap-2">
            <input type="date" aria-label="Dari tanggal" className={`${input} !w-auto`} value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
            <span className="text-sm text-slate-500">s/d</span>
            <input type="date" aria-label="Sampai tanggal" className={`${input} !w-auto`} value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          </div>
        )}
        <Link href="/admin/catat" className={btn.lime}><Icon name="add" /> Catat Pesanan Baru</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Pesanan Masuk" value={inPeriod.length} icon="shopping_bag" onClick={() => router.push("/admin/pesanan")} />
        <Stat label="Perlu Diproses" value={countIn("perlu-dicek", "revisi", "sedang-dibuat")} icon="build" onClick={() => router.push("/admin/validasi")} />
        <Stat label="Siap Diambil / Dikirim" value={countIn("siap")} icon="local_shipping" onClick={() => router.push("/admin/pesanan?status=siap")} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <section className={`${card} flex flex-col xl:col-span-2`}>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-bold">Grafik Pesanan</h2>
              <p className="text-sm text-slate-500">{totalBars} pesanan • {rupiah(omzet)}</p>
            </div>
            <select aria-label="Rentang grafik" className={`${input} !w-auto !rounded-full`} value={range} onChange={(e) => setRange(e.target.value as ChartRange)}>
              <option value="7h">7 Hari Terakhir</option>
              <option value="30h">30 Hari Terakhir</option>
              <option value="12b">1 Tahun Terakhir</option>
              <option value="semua">Semua Waktu</option>
            </select>
          </div>
          <div className="mt-2 flex gap-3 text-xs">
            <span className="flex items-center gap-1"><i className="h-3 w-3 rounded" style={{ background: TEAL }} /> Frame + Lensa</span>
            <span className="flex items-center gap-1"><i className="h-3 w-3 rounded" style={{ background: GOLD }} /> Lensa Saja</span>
          </div>
          <div className={`mt-4 flex min-h-48 flex-1 ${range === "30h" ? "gap-0.5" : "gap-2"}`}>
            {bars.map((b) => (
              <div key={b.key} className="flex min-w-0 flex-1 flex-col items-center gap-1"
                title={`${b.title}: ${b.frameLensa} frame + lensa, ${b.lensa} lensa saja, ${rupiah(b.omzet)}`}>
                <div className="relative w-full flex-1 border-b border-slate-200">
                  <div className="absolute inset-x-0 bottom-0 top-5 flex items-end justify-center gap-px">
                    {([[b.frameLensa, TEAL], [b.lensa, GOLD]] as const).map(([n, color], i) => (
                      <div key={i} className="relative w-2/5 max-w-6 rounded-t" style={{ height: `${(n / max) * 100}%`, background: color }}>
                        {n > 0 && range !== "30h" && <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-xs font-semibold">{n}</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <span className="flex h-4 justify-center whitespace-nowrap text-xs text-slate-500">{b.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className={card}>
          <h2 className="font-bold">Tugas Prioritas</h2>
          <p className="mb-3 text-sm text-slate-500">Klik untuk mengerjakan.</p>
          {tasks.length === 0 && <p className="text-sm text-slate-500">Semua tugas sudah selesai.</p>}
          <div className="flex flex-col gap-2">
            {tasks.map((t) => (
              <Link key={t.title} href={t.href} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50">
                <span className={`rounded-xl p-2.5 leading-none ${t.color}`}><Icon name={t.icon} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">{t.title}</span>
                  <span className="block text-sm text-slate-500">{t.action} →</span>
                </span>
                <span className="text-2xl font-bold tabular-nums">{t.n}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">Pesanan Terbaru</h2>
          <Tabs value={filter} onChange={setFilter}
            items={[["semua", "Semua"], ["perlu-dicek", "Perlu Dicek"], ["sedang-dibuat", "Sedang Dibuat"], ["siap", "Siap Diambil"]]} />
        </div>
        {recent.length === 0 && <p className="py-4 text-sm text-slate-500">Tidak ada pesanan pada periode ini.</p>}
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