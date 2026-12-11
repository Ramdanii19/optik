"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAdmin } from "../context/AdminContext";
import type { Customer } from "../types/admin";
import { formatDate, initials, rupiah, waLink } from "../utils/customerUtils";
import { Badge, Field, Icon, Modal, PageHeader, Stat, btn, card, input } from "./AdminUI";

const PER_PAGE = 5;

export default function AdminCustomers() {
  const { customers, orders, addCustomer, notify } = useAdmin();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [detail, setDetail] = useState<Customer | null>(null);

  const ordersOf = (id: string) => orders.filter((o) => o.customerId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const list = customers.filter((c) => `${c.name} ${c.phone}`.toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const current = Math.min(page, pages);
  const month = new Date().toISOString().slice(0, 7);

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || form.phone.replace(/\D/g, "").length < 9) return notify("Isi nama dan nomor yang benar.");
    const digits = (p: string) => p.replace(/\D/g, "");
    if (customers.some((c) => digits(c.phone) === digits(form.phone))) return notify("Nomor ini sudah terdaftar.");
    addCustomer(form.name.trim(), form.phone.trim());
    setForm({ name: "", phone: "" });
    setAdding(false);
    setPage(1);
    notify("Pelanggan ditambahkan.");
  };

  return (
    <>
      <PageHeader title="Daftar Pelanggan" desc="Kontak, riwayat belanja, dan resep pelanggan.">
        <button type="button" className={btn.lime} onClick={() => setAdding(true)}><Icon name="person_add" /> Tambah Pelanggan</button>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total Pelanggan" value={customers.length} icon="groups" />
        <Stat label="Belanja Bulan Ini" value={customers.filter((c) => ordersOf(c.id).some((o) => o.createdAt.startsWith(month))).length} icon="calendar_month" />
        <Stat label="Pelanggan Baru" value={customers.filter((c) => ordersOf(c.id).length <= 1).length} icon="person_check" />
      </div>

      <section className={card}>
        <input className={`${input} mb-3 max-w-sm`} placeholder="Cari nama atau nomor HP..." value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }} />
        {list.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((c) => {
          const history = ordersOf(c.id);
          return (
            <div key={c.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 text-sm">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--admin-accent,#c99738)] font-bold">{initials(c.name)}</span>
              <button type="button" onClick={() => setDetail(c)} className="min-w-40 flex-1 cursor-pointer text-left">
                <b className="underline-offset-2 hover:underline">{c.name}</b><br />
                <span className="text-slate-500">{history.length} pesanan{history[0] && ` • terakhir ${formatDate(history[0].createdAt)}`}</span>
              </button>
              <a href={waLink(c.phone)} target="_blank" rel="noreferrer" className={btn.ghost}><Icon name="chat" /> {c.phone}</a>
              <Link href={`/admin/resep?c=${c.id}`} className={`${btn.ghost} ${history.some((o) => o.rx) ? "" : "pointer-events-none opacity-40"}`}>Lihat Resep</Link>
              <Link href={`/admin/catat?c=${c.id}`} className={btn.primary}>Catat Pesanan</Link>
            </div>
          );
        })}
        {list.length === 0 && <p className="py-4 text-sm text-slate-500">Pelanggan tidak ditemukan.</p>}
        <div className="mt-3 flex items-center justify-end gap-2 text-sm">
          <button type="button" className={btn.ghost} disabled={current === 1} onClick={() => setPage(current - 1)}>Sebelumnya</button>
          <span>Halaman {current} / {pages}</span>
          <button type="button" className={btn.ghost} disabled={current === pages} onClick={() => setPage(current + 1)}>Selanjutnya</button>
        </div>
      </section>

      {adding && (
        <Modal title="Tambah Pelanggan" onClose={() => setAdding(false)}>
          <form onSubmit={save} className="flex flex-col gap-3">
            <Field label="Nama Lengkap"><input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Nomor WhatsApp"><input className={input} inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <button type="submit" className={btn.primary}>Simpan Pelanggan</button>
          </form>
        </Modal>
      )}
      {detail && (
        <Modal title={`Riwayat ${detail.name}`} onClose={() => setDetail(null)}>
          {ordersOf(detail.id).length === 0 && <p className="text-sm text-slate-500">Belum ada transaksi.</p>}
          {ordersOf(detail.id).map((o) => (
            <Link key={o.id} href={`/admin/pesanan?open=${o.id}`} className="flex items-center justify-between rounded-xl p-2 text-sm hover:bg-slate-100">
              <span className="tabular-nums"><b>{o.id}</b><br />{formatDate(o.createdAt)} • {rupiah(o.total)}</span>
              <Badge status={o.status} />
            </Link>
          ))}
        </Modal>
      )}
    </>
  );
}