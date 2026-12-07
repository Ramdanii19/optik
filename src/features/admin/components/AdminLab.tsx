"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAdmin } from "../context/AdminContext";
import { LAB_STEPS, QC_ITEMS } from "../data/adminData";
import type { LabProgress } from "../types/admin";
import { printSPK } from "../utils/printSPK";
import { Icon, Modal, PageHeader, RxTable, Stat, Tabs, btn, card, input } from "./AdminUI";

export default function AdminLab() {
  const { orders, customers, staff, updateOrder, notify } = useAdmin();
  const router = useRouter();
  const id = useSearchParams().get("id");
  const [table, setTable] = useState<"0" | "1" | "2">("0");
  const [scan, setScan] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);

  const working = orders.filter((o) => o.status === "sedang-dibuat");
  const list = working.filter((o) => table === "0" || o.lab.table === Number(table));
  const active = working.find((o) => o.id === id) ?? list[0];
  const nameOf = (cid: string) => customers.find((c) => c.id === cid)?.name;
  const select = (oid: string) => router.replace(`/admin/lab?id=${oid}`, { scroll: false });
  const technician = (n: number) => staff.find((s) => s.role.includes(`Meja ${n}`))?.name ?? "Belum diatur";
  const setLab = (patch: Partial<LabProgress>) => active && updateOrder(active.id, { lab: { ...active.lab, ...patch } });
  const ready = active && active.lab.step === LAB_STEPS.length && active.lab.qc.every(Boolean);

  const find = (e: FormEvent) => {
    e.preventDefault();
    const code = scan!.trim().toUpperCase().replace("#", "");
    const hit = working.find((o) => code && o.id.endsWith(code));
    if (!hit) return notify("Nota tidak ada di antrean lab.");
    setTable("0");
    setScan(null);
    select(hit.id);
  };

  return (
    <>
      <PageHeader title="Proses Pembuatan Kacamata" desc="Klik tahap untuk memperbarui progres pengerjaan.">
        <button type="button" className={btn.ghost} disabled={!list.length} onClick={() => printSPK(list, customers)}><Icon name="print" /> Cetak Daftar SPK</button>
        <button type="button" className={btn.lime} onClick={() => setScan("")}><Icon name="qr_code_scanner" /> Scan Pesanan</button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Belum Dikerjakan" value={working.filter((o) => o.lab.step === 0).length} icon="inbox" />
        <Stat label="Sedang Dikerjakan" value={working.filter((o) => o.lab.step > 0).length} icon="precision_manufacturing" />
        <Stat label="Selesai, Siap Diambil" value={orders.filter((o) => o.status === "siap" && o.type !== "frame").length} icon="fact_check" />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">
        <section className={`${card} h-fit xl:col-span-2`}>
          <Tabs value={table} onChange={setTable} items={[["0", "Semua Meja"], ["1", "Meja 1"], ["2", "Meja 2"]]} />
          <div className="mt-3 flex flex-col gap-2">
            {list.length === 0 && <p className="text-sm text-slate-500">Belum ada pekerjaan. Setujui resep di halaman Cek Detail Resep.</p>}
            {list.map((o) => (
              <button key={o.id} type="button" onClick={() => select(o.id)}
                className={`cursor-pointer rounded-xl border p-3 text-left text-sm ${active?.id === o.id ? "border-[#11131A] bg-[#C7F464]/20" : "border-slate-100 hover:bg-slate-50"}`}>
                <div className="flex justify-between"><b className="tabular-nums">{o.id}</b><span>Meja {o.lab.table}</span></div>
                {nameOf(o.customerId)}
                <div className="mt-2 h-1.5 rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-[#0f4c4a] transition-all" style={{ width: `${(o.lab.step / LAB_STEPS.length) * 100}%` }} />
                </div>
              </button>
            ))}
          </div>
        </section>

        {active && (
          <section className={`${card} flex flex-col gap-4 xl:col-span-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <b className="tabular-nums">{active.id}</b> • {nameOf(active.customerId)}
                <div className="text-sm text-slate-500">{[active.frame, active.lens].filter(Boolean).join(" + ")}</div>
              </div>
              <select aria-label="Meja teknisi" className={`${input} !w-auto`} value={active.lab.table} onChange={(e) => setLab({ table: Number(e.target.value) as 1 | 2 })}>
                <option value={1}>Meja 1: {technician(1)}</option>
                <option value={2}>Meja 2: {technician(2)}</option>
              </select>
            </div>
            {active.rx && <RxTable rx={active.rx} />}
            <p className="text-sm">Catatan: {active.note || "-"}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {LAB_STEPS.map((step, i) => {
                const done = i < active.lab.step;
                return (
                  <button key={step} type="button" aria-pressed={done} disabled={i > active.lab.step}
                    onClick={() => setLab({ step: done ? i : i + 1 })}
                    className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl p-3 text-center text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${done ? "bg-[#C7F464]" : "bg-slate-100"}`}>
                    <Icon name={done ? "check_circle" : "radio_button_unchecked"} />
                    {step}
                  </button>
                );
              })}
            </div>
            <div>
              <h3 className="text-sm font-bold">Cek Mutu ({active.lab.qc.filter(Boolean).length}/{QC_ITEMS.length})</h3>
              {QC_ITEMS.map((item, i) => (
                <label key={item} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
                  <input type="checkbox" checked={active.lab.qc[i]} onChange={() => setLab({ qc: active.lab.qc.map((v, j) => (i === j ? !v : v)) })} /> {item}
                </label>
              ))}
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <button type="button" className={btn.danger} onClick={() => setBroken(true)}><Icon name="report" /> Lensa Pecah / Retak</button>
              <button type="button" className={btn.primary} disabled={!ready} onClick={() => {
                updateOrder(active.id, { status: "siap" });
                router.replace("/admin/lab");
                notify(`${active.id} selesai dan siap diambil.`);
              }}>Tandai Selesai</button>
            </div>
          </section>
        )}
      </div>

      {scan !== null && (
        <Modal title="Scan Barcode SPK" onClose={() => setScan(null)}>
          <form onSubmit={find} className="flex flex-col gap-3">
            <input autoFocus className={input} value={scan} onChange={(e) => setScan(e.target.value)} placeholder="Scan atau ketik nomor nota, contoh: 08905" />
            <button type="submit" className={btn.primary}>Cari</button>
          </form>
        </Modal>
      )}
      {broken && active && (
        <Modal title="Laporkan Lensa Rusak" onClose={() => setBroken(false)}>
          <p className="text-sm">Progres {active.id} akan diulang dari awal. Pilih penyebabnya:</p>
          {["Retak saat dipotong", "Pecah di mesin", "Tergores"].map((cause) => (
            <button key={cause} type="button" className={btn.ghost} onClick={() => {
              updateOrder(active.id, { note: `Ganti lensa: ${cause}`, lab: { ...active.lab, step: 0, qc: [false, false, false, false] } });
              setBroken(false);
              notify("Laporan dicatat. Pengerjaan diulang.");
            }}>{cause}</button>
          ))}
        </Modal>
      )}
    </>
  );
}