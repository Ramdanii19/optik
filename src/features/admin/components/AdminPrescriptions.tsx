"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { formatDate, waLink, yearsSince } from "../utils/customerUtils";
import { exportOrdersExcel } from "../utils/exportOrders";
import { printPrescription } from "../utils/printPrescription";
import { Icon, Modal, PageHeader, RxTable, Stat, Tabs, btn, card, input } from "./AdminUI";
import PeriodFilter, { inPeriod, periodLabel, type PeriodValue } from "./PeriodFilter";

export default function AdminPrescriptions() {
  const { orders, customers, settings, notify } = useAdmin();
  const [picked, setPicked] = useState(useSearchParams().get("c"));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"semua" | "aktif" | "lama" | "repeat">("semua");
  const [photo, setPhoto] = useState("");
  const [period, setPeriod] = useState<PeriodValue>({ period: "semua", from: "", to: "" });

  // Satu baris per pelanggan, resep terbaru di urutan pertama.
  const records = customers
    .map((customer) => ({
      customer,
      history: orders.filter((o) => o.customerId === customer.id && o.rx).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    }))
    .filter((r) => r.history.length);

  const isOld = (iso: string) => yearsSince(iso) > 2;
  const q = query.trim().toLowerCase();
  const list = records.filter((r) => {
    if (!r.history.some((o) => inPeriod(o.createdAt, period))) return false;
    const last = r.history[0].createdAt;
    const match = `${r.customer.name} ${r.customer.phone} ${r.history.map((o) => o.id).join(" ")}`.toLowerCase().includes(q);
    if (filter === "aktif") return match && yearsSince(last) <= 1;
    if (filter === "lama") return match && isOld(last);
    if (filter === "repeat") return match && r.history.length > 1;
    return match;
  });
  const active = list.find((r) => r.customer.id === picked) ?? list[0];
  const last = active?.history[0];
  const dated = records.flatMap((r) => r.history).filter((o) => inPeriod(o.createdAt, period));
  const exportRows = list.flatMap((r) => r.history.filter((o) => inPeriod(o.createdAt, period)).map((o) => ({ o, c: r.customer })));

  const exportExcel = async () => {
    const suffix = { semua: "", aktif: " (Aktif Kurang dari 1 Tahun)", lama: " (Perlu Cek Ulang)", repeat: " (Pesan Ulang)" }[filter];
    try {
      await exportOrdersExcel({
        filename: `Arsip-Resep${filter === "semua" ? "" : "-" + filter}.xlsx`,
        sheetName: "Resep",
        title: "Arsip Resep Pelanggan" + suffix,
        subtitle: periodLabel(period),
        headers: ["No", "No Nota", "Tanggal", "Pelanggan", "WhatsApp", "Lensa",
          ...["Kanan", "Kiri"].flatMap((side) => ["SPH", "CYL", "AXIS", "ADD", "PD"].map((v) => `${v} ${side}`))],
        rows: exportRows.map(({ o, c }, i) => [i + 1, o.id, formatDate(o.createdAt), c.name, c.phone, o.lens || "-",
          ...[o.rx!.od, o.rx!.os].flatMap((e) => [e.sph, e.cyl, e.axis, e.add, e.pd].map((v) => v || "-"))]),
      });
    } catch {
      notify("Gagal membuat file Excel. Coba lagi.");
    }
  };

  return (
    <>
      <PageHeader title="Data Resep Pelanggan" desc="Arsip resep, cetak salinan, dan pesan ulang.">
        <button type="button" className={btn.ghost} disabled={!exportRows.length} onClick={exportExcel}><Icon name="download" /> Ekspor Excel</button>
        <Link href="/admin/catat" className={btn.lime}><Icon name="add" /> Input Resep Baru</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total Arsip Resep" value={dated.length} icon="folder_shared" />
        <Stat label="Pelanggan Pesan Ulang" value={records.filter((r) => r.history.length > 1).length} icon="autorenew" onClick={() => setFilter("repeat")} />
        <Stat label="Perlu Cek Mata (> 2 thn)" value={records.filter((r) => isOld(r.history[0].createdAt)).length} icon="event_busy" onClick={() => setFilter("lama")} />
      </div>

      <section className={`${card} flex flex-wrap items-center gap-3`}>
        <input type="search" className={`${input} min-w-56 flex-1`} placeholder="Cari nama, nota, atau WhatsApp..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <Tabs value={filter} onChange={setFilter} items={[["semua", "Semua"], ["aktif", "Aktif (< 1 thn)"], ["lama", "Perlu Cek Ulang"], ["repeat", "Pesan Ulang"]]} />
        <PeriodFilter value={period} onChange={setPeriod} />
      </section>

      <div className="grid gap-4 xl:grid-cols-5">
        <section className={`${card} h-fit xl:col-span-2`}>
          {list.length === 0 && <p className="text-sm text-slate-500">Data tidak ditemukan.</p>}
          {list.map((r) => (
            <button key={r.customer.id} type="button" onClick={() => setPicked(r.customer.id)}
              className={`block w-full cursor-pointer rounded-xl p-3 text-left text-sm ${active?.customer.id === r.customer.id ? "bg-[var(--admin-accent,#c99738)]/30" : "hover:bg-slate-50"}`}>
              <b>{r.customer.name}</b><br />
              <span className="text-slate-500">{formatDate(r.history[0].createdAt)} • {r.history.length} resep</span>
            </button>
          ))}
        </section>

        {active && last && (
          <section className={`${card} flex flex-col gap-4 xl:col-span-3`}>
            <div>
              <h2 className="text-lg font-bold">{active.customer.name}</h2>
              <p className="text-sm text-slate-500">{active.customer.phone} • Resep terakhir {formatDate(last.createdAt)}</p>
            </div>
            <RxTable rx={last.rx!} />
            <div>
              <h3 className="text-sm font-bold">Riwayat Resep</h3>
              {active.history.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center gap-2 border-t border-slate-100 py-2 text-sm tabular-nums">
                  <span className="w-28">{formatDate(o.createdAt)}</span>
                  <span className="flex-1">OD {o.rx!.od.sph} / OS {o.rx!.os.sph} • {o.lens}</span>
                  {o.photo && <button type="button" className={btn.ghost} onClick={() => setPhoto(o.photo!)}>Foto</button>}
                  <button type="button" className={btn.ghost} onClick={() => printPrescription(o, active.customer, settings)}><Icon name="print" /> Cetak</button>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <a className={btn.ghost} target="_blank" rel="noreferrer"
                href={waLink(active.customer.phone, `Halo ${active.customer.name}, sudah waktunya cek mata ulang di ${settings.profile.name}.`)}>
                <Icon name="chat" /> Ingatkan Cek Mata
              </a>
              <Link className={btn.primary} href={`/admin/catat?repeat=${last.id}`}><Icon name="autorenew" /> Pesan Ulang</Link>
            </div>
          </section>
        )}
      </div>

      {photo && (
        <Modal title="Foto Resep" onClose={() => setPhoto("")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="Foto resep" className="rounded-xl" />
        </Modal>
      )}
    </>
  );
}