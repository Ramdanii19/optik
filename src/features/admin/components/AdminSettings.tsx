"use client";

import { useState, type FormEvent } from "react";
import { useAdmin } from "../context/AdminContext";
import { useAdminSettings } from "../hooks/useAdminSettings";
import type { Staff, StoreProfile } from "../types/settings";
import { waLink } from "../utils/customerUtils";
import { Field, Icon, Modal, PageHeader, Tabs, Toggle, btn, card, input } from "./AdminUI";

const FIELDS: [keyof StoreProfile, string][] = [
  ["name", "Nama Optik"], ["branch", "Cabang"], ["address", "Alamat Lengkap"],
  ["phone", "No. Telepon / WhatsApp"], ["license", "No. Izin Operasional"], ["hours", "Jam Operasional"],
];
const EMPTY = { name: "", role: "", phone: "", shift: "Shift Pagi" as Staff["shift"] };

export default function AdminSettings() {
  const { staff, update, notify } = useAdmin();
  const { draft, dirty, setProfile, toggle, save, reset } = useAdminSettings();
  const [tab, setTab] = useState<"profil" | "staf" | "wa">("profil");
  const [form, setForm] = useState<typeof EMPTY | null>(null);

  const addStaff = (e: FormEvent) => {
    e.preventDefault();
    if (!form!.name.trim() || !form!.role.trim() || form!.phone.replace(/\D/g, "").length < 9)
      return notify("Lengkapi nama, peran, dan nomor WhatsApp.");
    update((s) => ({ staff: [...s.staff, { ...form!, id: `s${Date.now()}`, active: true }] }));
    setForm(null);
    notify("Staf baru ditambahkan.");
  };

  return (
    <>
      <PageHeader title="Pengaturan Toko" desc="Profil toko, karyawan, dan notifikasi WhatsApp.">
        <button type="button" className={btn.ghost} disabled={!dirty} onClick={reset}><Icon name="restart_alt" /> Reset</button>
        <button type="button" className={btn.primary} disabled={!dirty} onClick={save}><Icon name="save" /> Simpan Perubahan</button>
      </PageHeader>
      <Tabs value={tab} onChange={setTab} items={[["profil", "Profil Toko"], ["staf", "Daftar Karyawan"], ["wa", "Notifikasi WhatsApp"]]} />

      {tab === "profil" && (
        <div className="grid gap-4 xl:grid-cols-5">
          <section className={`${card} flex flex-col gap-3 xl:col-span-3`}>
            {FIELDS.map(([key, label]) => (
              <Field key={key} label={label}><input className={input} value={draft.profile[key]} onChange={(e) => setProfile(key, e.target.value)} /></Field>
            ))}
          </section>
          <div className="flex flex-col gap-4 xl:col-span-2">
            <section className={card}>
              <h2 className="mb-3 font-bold">Stempel Resmi</h2>
              <div className={`mx-auto mb-3 w-fit rounded-xl border-2 border-[#0f4c4a] p-3 text-center text-sm text-[#0f4c4a] ${draft.showStamp ? "" : "opacity-20"}`}>
                <b>{draft.profile.name}</b><br />Izin: {draft.profile.license}<br />{draft.profile.branch}
              </div>
              <Toggle label="Tampilkan stempel pada salinan resep" checked={draft.showStamp} onChange={() => toggle("showStamp")} />
            </section>
            <section className={card}>
              <h2 className="font-bold">Layanan</h2>
              <Toggle label="Terima pesanan online" checked={draft.onlineOrders} onChange={() => toggle("onlineOrders")} />
              <Toggle label="Layanan pemasangan lensa" checked={draft.lensService} onChange={() => toggle("lensService")} />
            </section>
          </div>
        </div>
      )}

      {tab === "staf" && (
        <section className={card}>
          <div className="mb-3 flex justify-end">
            <button type="button" className={btn.lime} onClick={() => setForm(EMPTY)}><Icon name="person_add" /> Tambah Staf Baru</button>
          </div>
          {staff.map((s) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-2 text-sm">
              <div className="min-w-48 flex-1"><b>{s.name}</b><br /><span className="text-slate-500">{s.role} • {s.phone}</span></div>
              <span>{s.shift}</span>
              <Toggle label={s.active ? "Aktif" : "Nonaktif"} checked={s.active}
                onChange={() => update((st) => ({ staff: st.staff.map((x) => (x.id === s.id ? { ...x, active: !x.active } : x)) }))} />
              <button type="button" aria-label={`Hapus ${s.name}`} className={btn.danger} onClick={() => {
                if (!confirm(`Hapus ${s.name} dari daftar karyawan?`)) return;
                update((st) => ({ staff: st.staff.filter((x) => x.id !== s.id) }));
                notify("Staf dihapus.");
              }}><Icon name="delete" /></button>
            </div>
          ))}
        </section>
      )}

      {tab === "wa" && (
        <section className={`${card} max-w-2xl`}>
          <Toggle label="Kirim WA saat pesanan siap diambil" checked={draft.waReady} onChange={() => toggle("waReady")} />
          <Toggle label="Pengingat cek mata ulang (> 2 tahun)" checked={draft.waReminder} onChange={() => toggle("waReminder")} />
          <Toggle label="Peringatan resep bermasalah ke RO" checked={draft.waAlert} onChange={() => toggle("waAlert")} />
          <p className="my-3 text-sm text-slate-500">Pengiriman otomatis butuh WhatsApp Business API di server. Untuk sekarang, uji dengan membuka chat manual.</p>
          <a className={btn.ghost} target="_blank" rel="noreferrer" href={waLink(draft.profile.phone, "Tes pesan dari portal admin.")}>
            <Icon name="chat" /> Kirim Pesan Uji
          </a>
        </section>
      )}

      {form && (
        <Modal title="Tambah Staf Baru" onClose={() => setForm(null)}>
          <form onSubmit={addStaff} className="flex flex-col gap-3">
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