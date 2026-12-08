"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "../context/AdminContext";
import type { Staff } from "../types/settings";
import { initials, waLink } from "../utils/customerUtils";
import { Field, Icon, Modal, PageHeader, Stat, Toggle, btn, card, input } from "./AdminUI";

const EMPTY = { name: "", role: "", phone: "", shift: "Shift Pagi" as Staff["shift"] };

export default function AdminStaff() {
  const { staff, update, notify } = useAdmin();
  const [query, setQuery] = useState("");
  const [form, setForm] = useState<typeof EMPTY | null>(null);
  const list = staff.filter((s) => `${s.name} ${s.role} ${s.phone}`.toLowerCase().includes(query.trim().toLowerCase()));

  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!form!.name.trim() || !form!.role.trim() || form!.phone.replace(/\D/g, "").length < 9)
      return notify("Lengkapi nama, peran, dan nomor WhatsApp.");
    update((s) => ({ staff: [...s.staff, { ...form!, id: `s${Date.now()}`, active: true }] }));
    setForm(null);
    notify("Karyawan baru ditambahkan.");
  };

  return (
    <>
      <PageHeader title="Karyawan" desc="Daftar karyawan toko beserta shift dan status aktif.">
        <button type="button" className={btn.lime} onClick={() => setForm(EMPTY)}><Icon name="person_add" /> Tambah Karyawan</button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total Karyawan" value={staff.length} icon="groups" />
        <Stat label="Aktif" value={staff.filter((s) => s.active).length} icon="how_to_reg" />
        <Stat label="Nonaktif" value={staff.filter((s) => !s.active).length} icon="person_off" />
      </div>

      <section className={card}>
        <input type="search" className={`${input} mb-3 max-w-sm`} placeholder="Cari nama, peran, atau nomor..." value={query} onChange={(e) => setQuery(e.target.value)} />
        {list.length === 0 && <p className="py-4 text-sm text-slate-500">Karyawan tidak ditemukan.</p>}
        {list.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 text-sm">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 font-bold">{initials(s.name)}</span>
            <div className="min-w-48 flex-1"><b>{s.name}</b><br /><span className="text-slate-500">{s.role}</span></div>
            <a href={waLink(s.phone)} target="_blank" rel="noreferrer" className={btn.ghost}><Icon name="chat" /> {s.phone}</a>
            <span className="w-24">{s.shift}</span>
            <div className="w-32">
              <Toggle label={s.active ? "Aktif" : "Nonaktif"} checked={s.active}
                onChange={() => update((st) => ({ staff: st.staff.map((x) => (x.id === s.id ? { ...x, active: !x.active } : x)) }))} />
            </div>
            <button type="button" aria-label={`Hapus ${s.name}`} className={btn.danger} onClick={() => {
              if (!confirm(`Hapus ${s.name} dari daftar karyawan?`)) return;
              update((st) => ({ staff: st.staff.filter((x) => x.id !== s.id) }));
              notify("Karyawan dihapus.");
            }}><Icon name="delete" /></button>
          </div>
        ))}
      </section>

      {form && (
        <Modal title="Tambah Karyawan" onClose={() => setForm(null)}>
          <form onSubmit={add} className="flex flex-col gap-3">
            <Field label="Nama"><input className={input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Peran"><input className={input} value={form.role} placeholder="Contoh: Admin Kasir" onChange={(e) => setForm({ ...form, role: e.target.value })} /></Field>
            <Field label="Nomor WhatsApp"><input className={input} inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Shift">
              <select className={input} value={form.shift} onChange={(e) => setForm({ ...form, shift: e.target.value as Staff["shift"] })}>
                <option>Shift Pagi</option><option>Shift Siang</option><option>Full Shift</option>
              </select>
            </Field>
            <button type="submit" className={btn.primary}>Tambahkan</button>
          </form>
        </Modal>
      )}
    </>
  );
}