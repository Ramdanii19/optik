"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { formatDate, waLink, yearsSince } from "../utils/customerUtils";
import { downloadCSV } from "../utils/exportPrescriptions";
import { printPrescription } from "../utils/printPrescription";
import { Icon, Modal, PageHeader, RxTable, Stat, Tabs, btn, card, input } from "./AdminUI";

export default function AdminPrescriptions() {
  const { orders, customers, settings } = useAdmin();
  const [picked, setPicked] = useState(useSearchParams().get("c"));
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"semua" | "aktif" | "lama" | "repeat">("semua");
  const [photo, setPhoto] = useState("");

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
    const last = r.history[0].createdAt;
    const match = `${r.customer.name} ${r.customer.phone} ${r.history.map((o) => o.id).join(" ")}`.toLowerCase().includes(q);
    if (filter === "aktif") return match && yearsSince(last) <= 1;
    if (filter === "lama") return match && isOld(last);
    if (filter === "repeat") return match && r.history.length > 1;
    return match;
  });
  const active = list.find((r) => r.customer.id === picked) ?? list[0];
  const last = active?.history[0];

  return (
    <>
      <PageHeader title="Data Resep Pelanggan" desc="Arsip resep, cetak salinan, dan pesan ulang.">
        <button type="button" className={btn.ghost} onClick={() =>
          downloadCSV("arsip-resep.csv", [
            ["Nota", "Tanggal", "Pelanggan", "OD SPH", "OD CYL", "OD AXIS", "OD ADD", "OD PD", "OS SPH", "OS CYL", "OS AXIS", "OS ADD", "OS PD"],
            ...list.flatMap((r) => r.history.map((o) => [o.id, formatDate(o.createdAt), r.customer.name,
              ...[o.rx!.od, o.rx!.os].flatMap((e) => [e.sph, e.cyl, e.axis, e.add, e.pd])])),
          ])}><Icon name="download" /> Ekspor CSV</button>
        <Link href="/admin/catat" className={btn.lime}><Icon name="add" /> Input Resep Baru</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total Arsip Resep" value={records.reduce((n, r) => n + r.history.length, 0)} icon="folder_shared" />
        <Stat label="Pelanggan Pesan Ulang" value={records.filter((r) => r.history.length > 1).length} icon="autorenew" onClick={() => setFilter("repeat")} />
        <Stat label="Perlu Cek Mata (> 2 thn)" value={records.filter((r) => isOld(r.history[0].createdAt)).length} icon="event_busy" onClick={() => setFilter("lama")} />
      </div>

      <section className={`${card} flex flex-col gap-3`}>
        <input className={input} placeholder="Cari nama, nomor nota, atau WhatsApp..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <Tabs value={filter} onChange={setFilter} items={[["semua", "Semua"], ["aktif", "Aktif (< 1 thn)"], ["lama", "Perlu Cek Ulang"], ["repeat", "Pesan Ulang"]]} />
      </section>

      <div className="grid gap-4 xl:grid-cols-5">
        <section className={`${card} h-fit xl:col-span-2`}>
          {list.length === 0 && <p className="text-sm text-slate-500">Data tidak ditemukan.</p>}
          {list.map((r) => (
            <button key={r.customer.id} type="button" onClick={() => setPicked(r.customer.id)}
              className={`block w-full cursor-pointer rounded-xl p-3 text-left text-sm ${active?.customer.id === r.customer.id ? "bg-[#C7F464]/30" : "hover:bg-slate-50"}`}>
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