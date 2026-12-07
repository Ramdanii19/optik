"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAdmin } from "../context/AdminContext";
import { FRAMES, LENSES, ORDER_TYPE } from "../data/adminData";
import type { OrderType, Rx } from "../types/admin";
import { rupiah } from "../utils/customerUtils";
import { SAMPLES, extractPrescription } from "../utils/extractPrescription";
import { totalPD, validatePrescription } from "../utils/validatePrescription";
import { EMPTY_RX, Field, Icon, PageHeader, RxTable, Tabs, btn, card, input } from "./AdminUI";

export default function AdminOrderInput() {
    const { orders, customers, addOrder, notify, settings } = useAdmin();
    const router = useRouter();
    const params = useSearchParams();
    // ?c=idPelanggan dari Daftar Pelanggan, ?repeat=noNota dari Data Resep.
    const repeat = orders.find((o) => o.id === params.get("repeat"));
    const preset = customers.find((c) => c.id === (repeat?.customerId ?? params.get("c")));

    const initial = {
        name: preset?.name ?? "",
        phone: preset?.phone ?? "",
        doctor: repeat?.doctor ?? "",
        type: (repeat?.type === "lensa"
            ? "lensa"
            : "frame-lensa") as OrderType,
        frame: repeat?.frame || FRAMES[0].name,
        lens: repeat?.lens || LENSES[0].name,
        rx: repeat?.rx ?? EMPTY_RX,
        photo: "",
        note: "",
    };
    const [form, setForm] = useState(initial);
    const [sample, setSample] = useState(0);
    const [scanning, setScanning] = useState(false);
    const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

    const needsRx = form.type !== "frame";
    const issues = needsRx ? validatePrescription(form.rx) : [];
    const touched = JSON.stringify(form.rx) !== JSON.stringify(EMPTY_RX);
    const total =
        (form.type !== "lensa" ? (FRAMES.find((f) => f.name === form.frame)?.price ?? 0) : 0) +
        (needsRx ? (LENSES.find((l) => l.name === form.lens)?.price ?? 0) : 0);

    const upload = (file?: File) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) return notify("Unggah file gambar (JPG atau PNG).");
        if (file.size > 1_500_000) return notify("Ukuran foto maksimal 1,5 MB.");
        const reader = new FileReader();
        reader.onload = () => set("photo", reader.result as string);
        reader.readAsDataURL(file);
    };

    const scan = async () => {
        setScanning(true);
        const result = await extractPrescription(sample);
        setForm((f) => ({ ...f, rx: result.rx, doctor: result.doctor }));
        setScanning(false);
        notify("Data resep terisi. Cocokkan kembali dengan foto.");
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || form.phone.replace(/\D/g, "").length < 9) return notify("Isi nama dan nomor WhatsApp yang benar.");
        if (needsRx && (!form.rx.od.sph || !form.rx.os.sph)) return notify("Isi SPH mata kanan dan kiri.");
        if (needsRx && !settings.lensService) return notify("Layanan pemasangan lensa sedang nonaktif.");
        const id = addOrder(form.name.trim(), form.phone.trim(), {
            type: form.type,
            frame: form.type === "lensa" ? "" : form.frame,
            lens: needsRx ? form.lens : "",
            rx: needsRx ? form.rx : undefined,
            photo: needsRx ? form.photo : "",
            doctor: form.doctor,
            note: form.note,
            total,
        });
        notify(`Pesanan ${id} disimpan.`);
        router.push(needsRx ? `/admin/validasi?id=${id}` : `/admin/pesanan?open=${id}`);
    };

    return (
        <form onSubmit={submit} className="flex flex-col gap-5">
            <PageHeader title="Catat Pesanan & Resep" desc="Unggah foto resep atau isi ukuran lensa secara manual.">
                <button type="button" className={btn.ghost} onClick={() => setForm(initial)}><Icon name="restart_alt" /> Reset</button>
                <button type="submit" className={btn.primary}><Icon name="save" /> Simpan Pesanan</button>
            </PageHeader>

            <Tabs
                value={form.type}
                onChange={(v) => set("type", v)}
                items={[
                    ["frame-lensa", ORDER_TYPE["frame-lensa"]],
                    ["lensa", ORDER_TYPE["lensa"]],
                ] as [OrderType, string][]}
            />

            <div className="grid gap-4 xl:grid-cols-5">
                {needsRx && (
                    <section className={`${card} flex flex-col gap-3 xl:col-span-2`}>
                        <h2 className="font-bold">Foto Resep</h2>
                        <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-4 text-center text-sm hover:bg-slate-50"
                            onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); upload(e.dataTransfer.files[0]); }}>
                            {form.photo ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={form.photo} alt="Foto resep" className="max-h-64 rounded-lg" />
                            ) : (
                                <><Icon name="cloud_upload" />Tarik foto ke sini atau klik untuk memilih</>
                            )}
                            <input type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files?.[0])} />
                        </label>
                        <p className="text-xs text-slate-500">Pembacaan otomatis masih simulasi: pilih contoh di bawah.</p>
                        <select className={input} value={sample} onChange={(e) => setSample(Number(e.target.value))}>
                            {SAMPLES.map((s, i) => <option key={s.label} value={i}>Contoh: {s.label}</option>)}
                        </select>
                        <button type="button" className={btn.lime} onClick={scan} disabled={scanning}>
                            <Icon name="auto_awesome" /> {scanning ? "Membaca resep..." : "Isi Data dari Foto"}
                        </button>
                    </section>
                )}

                <div className={`flex min-w-0 flex-col gap-4 ${needsRx ? "xl:col-span-3" : "xl:col-span-5"}`}>
                    <section className={`${card} grid gap-3 sm:grid-cols-2`}>
                        <h2 className="font-bold sm:col-span-2">Data Pembeli</h2>
                        <Field label="Nama Pembeli"><input className={input} value={form.name} onChange={(e) => set("name", e.target.value)} /></Field>
                        <Field label="No. WhatsApp"><input className={input} inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
                        {needsRx && <Field label="Dokter / Klinik"><input className={input} value={form.doctor} onChange={(e) => set("doctor", e.target.value)} /></Field>}
                    </section>

                    {needsRx && (
                        <section className={card}>
                            <div className="mb-2 flex justify-between"><h2 className="font-bold">Ukuran Lensa</h2><span className="text-sm">Total PD: <b>{totalPD(form.rx)} mm</b></span></div>
                            <RxTable rx={form.rx} onChange={(rx: Rx) => set("rx", rx)} />
                            {touched && (
                                <ul className={`mt-3 rounded-xl p-3 text-sm ${issues.length ? "bg-amber-50 text-amber-800" : "bg-green-50 text-green-800"}`}>
                                    {issues.length ? issues.map((i) => <li key={i}>• {i}</li>) : <li>Ukuran lensa terlihat wajar.</li>}
                                </ul>
                            )}
                        </section>
                    )}

                    <section className={`${card} grid gap-3 sm:grid-cols-2`}>
                        <h2 className="font-bold sm:col-span-2">Produk</h2>
                        {form.type !== "lensa" && (
                            <Field label="Model Frame">
                                <select className={input} value={form.frame} onChange={(e) => set("frame", e.target.value)}>
                                    {FRAMES.map((f) => <option key={f.name}>{f.name}</option>)}
                                </select>
                            </Field>
                        )}
                        {needsRx && (
                            <Field label="Jenis Lensa">
                                <select className={input} value={form.lens} onChange={(e) => set("lens", e.target.value)}>
                                    {LENSES.map((l) => <option key={l.name}>{l.name}</option>)}
                                </select>
                            </Field>
                        )}
                        <div className="sm:col-span-2"><Field label="Catatan"><textarea className={input} rows={2} value={form.note} onChange={(e) => set("note", e.target.value)} /></Field></div>
                        <div className="text-lg sm:col-span-2">Total Tagihan: <b className="tabular-nums">{rupiah(total)}</b></div>
                    </section>
                </div>
            </div>
        </form>
    );
}