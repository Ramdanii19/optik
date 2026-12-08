"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import type { Order } from "../types/admin";
import { waLink } from "../utils/customerUtils";
import { printSPK } from "../utils/printSPK";
import { totalPD, validatePrescription } from "../utils/validatePrescription";
import { Badge, Field, Icon, Modal, PageHeader, RxTable, Tabs, btn, card, input } from "./AdminUI";

const CHECKS = ["Ukuran lensa sesuai foto resep", "Jarak mata (PD) sudah benar", "Jenis lensa dan frame sesuai pesanan"];

export default function AdminValidation() {
  const { orders, customers } = useAdmin();
  const router = useRouter();
  const id = useSearchParams().get("id");
  const [tab, setTab] = useState<"semua" | "perlu-dicek" | "revisi">("semua");
  const [query, setQuery] = useState("");
  const queue = orders.filter((o) => o.status === "perlu-dicek" || o.status === "revisi");
  const q = query.trim().toLowerCase();
  const list = queue.filter((o) => {
    const c = customers.find((x) => x.id === o.customerId);
    return (tab === "semua" || o.status === tab) && `${o.id} ${c?.name} ${c?.phone} ${o.frame} ${o.lens}`.toLowerCase().includes(q);
  });
  // Saat mencari, detail di kanan mengikuti hasil pencarian.
  const active = (q ? list : orders).find((o) => o.id === id && o.rx) ?? list[0];

  return (
    <>
      <PageHeader title="Cek Detail Resep" desc="Periksa ukuran lensa dan PD sebelum kacamata dibuat." />
      <div className="grid gap-4 xl:grid-cols-5">
        <section className={`${card} h-fit xl:col-span-2`}>
          <input type="search" aria-label="Cari antrean resep" className={`${input} mb-3`} placeholder="Cari nota, nama, WA, frame, lensa..."
            value={query} onChange={(e) => setQuery(e.target.value)} />
          <Tabs value={tab} onChange={setTab} items={[["semua", `Semua (${queue.length})`], ["perlu-dicek", "Perlu Dicek"], ["revisi", "Revisi"]]} />
          <div className="mt-3 flex flex-col gap-2">
            {list.length === 0 && <p className="text-sm text-slate-500">{q ? "Tidak ada yang cocok." : "Antrean kosong."}</p>}
            {list.map((o) => (
              <button key={o.id} type="button" onClick={() => router.replace(`/admin/validasi?id=${o.id}`, { scroll: false })}
                className={`cursor-pointer rounded-xl border p-3 text-left text-sm ${active?.id === o.id ? "border-[var(--admin-dark,#072f2e)] bg-[var(--admin-accent,#c99738)]/20" : "border-slate-100 hover:bg-slate-50"}`}>
                <div className="flex justify-between"><b className="tabular-nums">{o.id}</b><Badge status={o.status} /></div>
                {customers.find((c) => c.id === o.customerId)?.name}<br />
                <span className="text-slate-500">{[o.frame, o.lens].filter(Boolean).join(" + ")}</span>
              </button>
            ))}
          </div>
        </section>
        {active ? <Detail key={active.id} order={active} /> : <p className={`${card} xl:col-span-3`}>{q ? "Tidak ada resep yang cocok." : "Tidak ada resep yang perlu dicek."}</p>}
      </div>
    </>
  );
}

function Detail({ order }: { order: Order }) {
  const { customers, updateOrder, notify } = useAdmin();
  const router = useRouter();
  const customer = customers.find((c) => c.id === order.customerId)!;
  const [rx, setRx] = useState(order.rx!);
  const [note, setNote] = useState(order.note ?? "");
  const [checks, setChecks] = useState([false, false, false]);
  const [reason, setReason] = useState<string | null>(null);
  const [view, setView] = useState({ zoom: false, turn: 0 });
  const issues = validatePrescription(rx);
  const pending = order.status === "perlu-dicek" || order.status === "revisi";

  const approve = () => {
    if (issues.length && !confirm(`Masih ada peringatan:\n\n${issues.join("\n")}\n\nTetap setujui?`)) return;
    updateOrder(order.id, { rx, note, status: "sedang-dibuat" });
    // Tetap di nota ini supaya SPK bisa langsung dicetak.
    router.replace(`/admin/validasi?id=${order.id}`, { scroll: false });
    notify(`${order.id} disetujui dan masuk antrean lab.`);
  };

  return (
    <section className={`${card} flex flex-col gap-4 xl:col-span-3`}>
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <b className="tabular-nums">{order.id}</b> • {customer.name}
          <div className="text-sm text-slate-500">{[order.frame, order.lens].filter(Boolean).join(" + ")}</div>
        </div>
        <Badge status={order.status} />
      </div>
      <div className="text-sm">Total PD: <b>{totalPD(rx)} mm</b></div>
      <RxTable rx={rx} onChange={pending ? setRx : undefined} />
      <ul className={`rounded-xl p-3 text-sm ${issues.length ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-800"}`}>
        {issues.length ? issues.map((i) => <li key={i}>• {i}</li>) : <li>Resep valid, tidak ada peringatan.</li>}
      </ul>
      <div>
        <h3 className="mb-2 text-sm font-bold">Foto Resep</h3>
        {order.photo ? (
          <>
            <div className="max-h-80 overflow-auto rounded-xl bg-slate-100 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={order.photo} alt="Foto resep" className="mx-auto transition" style={{ transform: `rotate(${view.turn}deg)`, width: view.zoom ? "160%" : "60%", maxWidth: "none" }} />
            </div>
            <div className="mt-2 flex gap-2">
              <button type="button" className={btn.ghost} onClick={() => setView((v) => ({ ...v, zoom: !v.zoom }))}><Icon name="zoom_in" /> Perbesar</button>
              <button type="button" className={btn.ghost} onClick={() => setView((v) => ({ ...v, turn: v.turn + 90 }))}><Icon name="rotate_right" /> Putar</button>
            </div>
          </>
        ) : (
          <p className="rounded-xl bg-slate-100 p-4 text-sm text-slate-500">Belum ada foto resep untuk pesanan ini.</p>
        )}
      </div>

      {pending ? (
        <>
          <div>
            <h3 className="mb-1 text-sm font-bold">Daftar Periksa</h3>
            {CHECKS.map((c, i) => (
              <label key={c} className="flex cursor-pointer items-center gap-2 py-1 text-sm">
                <input type="checkbox" checked={checks[i]} onChange={() => setChecks(checks.map((v, j) => (i === j ? !v : v)))} /> {c}
              </label>
            ))}
          </div>
          <Field label="Catatan untuk Lab"><textarea className={input} rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className={btn.danger} onClick={() => setReason("")}><Icon name="report" /> Butuh Revisi</button>
            <button type="button" className={btn.primary} disabled={!checks.every(Boolean)} onClick={approve}><Icon name="verified" /> Setujui & Buat Kacamata</button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={btn.primary} onClick={() => printSPK([order], customers)}><Icon name="print" /> Cetak SPK</button>
          <Link className={btn.lime} href={`/admin/lab?id=${order.id}`}>Buka di Lab</Link>
        </div>
      )}

      {reason !== null && (
        <Modal title="Minta Revisi" onClose={() => setReason(null)}>
          <Field label="Alasan"><textarea className={input} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Contoh: foto resep buram" /></Field>
          <button type="button" className={btn.primary} disabled={!reason.trim()} onClick={() => {
            updateOrder(order.id, { rx, note: reason.trim(), status: "revisi" });
            setNote(reason.trim());
            setReason(null);
            notify("Pesanan ditandai butuh revisi.");
          }}>Simpan</button>
          <a className={btn.ghost} target="_blank" rel="noreferrer"
            href={waLink(customer.phone, `Halo ${customer.name}, mohon kirim ulang foto resep untuk pesanan ${order.id}. ${reason}`)}>
            <Icon name="chat" /> Minta foto ulang via WhatsApp
          </a>
        </Modal>
      )}
    </section>
  );
}