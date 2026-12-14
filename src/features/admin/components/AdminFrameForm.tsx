"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { createFrame, updateFrame, type UpdateFramePayload } from "@/features/catalog/services/frameService";

import {
    categories,
    materials,
    faceShapes,
    type Frame,
} from "@/features/catalog/data/frames";

import {
    btn,
    card,
    input,
    Icon,
    Field,
} from "./AdminUI";

interface AdminFrameFormProps {
    frame?: Frame;
    onClose: () => void;
    onSaved: () => void;
    getToken: () => string | null | undefined;
}

export default function AdminFrameForm({
    frame,
    onClose,
    onSaved,
    getToken,
}: AdminFrameFormProps) {
    const [name, setName] = useState(frame?.name ?? "");
    const [description, setDescription] = useState(
        frame?.description ?? ""
    );

    const [category, setCategory] = useState(
        frame?.category ?? categories[0]
    );

    const [material, setMaterial] = useState(
        frame?.material ?? materials[0]
    );

    const [style, setStyle] = useState(frame?.style ?? "");

    const [price, setPrice] = useState(
        frame ? String(frame.price) : ""
    );

    const [width, setWidth] = useState(
        frame?.size.split("-")[0] ?? ""
    );

    const [bridge, setBridge] = useState(
        frame?.size.split("-")[1] ?? ""
    );

    const [temple, setTemple] = useState(
        frame?.size.split("-")[2] ?? ""
    );

    const [selectedFaces, setSelectedFaces] = useState<string[]>(
        frame?.faceShapes ?? []
    );

    const [stock, setStock] = useState(frame ? "" : "0");
    const [image, setImage] = useState(frame?.image ?? "");
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    function toggleFace(face: string) {
        setSelectedFaces((previous) =>
            previous.includes(face)
                ? previous.filter((item) => item !== face)
                : [...previous, face]
        );
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        if (saving) return;

        if (!name.trim() || !description.trim()) {
            setError("Nama dan deskripsi frame wajib diisi.");
            return;
        }

        if (
            !price.trim() ||
            !Number.isSafeInteger(Number(price)) ||
            Number(price) <= 0
        ) {
            setError("Masukkan harga frame yang valid.");
            return;
        }

        if (
            ![width, bridge, temple].every(
                (value) =>
                    value.trim() !== "" &&
                    Number.isInteger(Number(value)) &&
                    Number(value) > 0
            )
        ) {
            setError("Lengkapi seluruh ukuran frame dengan benar.");
            return;
        }

        if (selectedFaces.length === 0) {
            setError("Pilih minimal satu bentuk wajah.");
            return;
        }

        const imageUrl = image.trim();
        if (!style.trim()) { setError("Style wajib diisi."); return; }
        if (!frame || imageUrl !== frame.image) {
            try {
                const url = new URL(imageUrl);
                if (!["https:", "http:"].includes(url.protocol)) throw new Error();
            } catch { setError("Masukkan URL foto HTTP atau HTTPS yang valid."); return; }
        }
        if ((!frame || stock.trim() !== "") && (!stock.trim() || !Number.isSafeInteger(Number(stock)) || Number(stock) < 0)) {
            setError("Jumlah stok harus bilangan bulat minimal 0."); return;
        }
        const token = getToken();
        if (!token) { setError("Silakan login kembali."); return; }
        const data = { name: name.trim(), description: description.trim(), category, material, faceShapes: selectedFaces, size: [width, bridge, temple].map(Number).join("-"), price: Number(price), image: imageUrl, style: style.trim() };
        setSaving(true);
        try {
            if (frame) {
                const patch: UpdateFramePayload = {};
                for (const key of Object.keys(data) as (keyof typeof data)[]) {
                    if (JSON.stringify(data[key]) !== JSON.stringify(frame[key])) Object.assign(patch, { [key]: data[key] });
                }
                if (stock.trim() !== "") patch.stock = Number(stock);
                if (Object.keys(patch).length) await updateFrame(frame.id, patch, token);
            } else {
                const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "frame";
                await createFrame({ ...data, id: `${slug}-${crypto.randomUUID()}`, stock: Number(stock) }, token);
            }
            onSaved();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Gagal menyimpan frame.");
        } finally { setSaving(false); }
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className={btn.ghost}
                        aria-label="Kembali ke katalog"
                    >
                        <Icon name="arrow_back" />
                    </button>

                    <div>
                        <h1 className="text-2xl font-bold">
                            {frame ? "Edit Frame" : "Tambah Frame Baru"}
                        </h1>

                        <p className="text-sm text-slate-500">
                            Lengkapi informasi produk dan foto frame.
                        </p>
                    </div>
                </div>
            </div>

            <fieldset disabled={saving} className="grid min-w-0 items-start gap-5 xl:grid-cols-[1fr_380px]">
                <div className="space-y-5">

                    {/* INFORMASI PRODUK */}

                    <section className={card}>
                        <div className="mb-5 flex items-center gap-3">
                            <span className="rounded-xl bg-[#eaf3ef] p-3 text-[#186764]">
                                <Icon name="inventory_2" />
                            </span>

                            <div>
                                <h2 className="font-bold">Informasi Produk</h2>
                                <p className="text-xs text-slate-500">
                                    Informasi utama yang ditampilkan pada katalog.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <Field label="Nama Frame *">
                                <input
                                    className={input}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Contoh: Samudra Round Gold"
                                    required
                                />
                            </Field>

                            <Field label="Deskripsi Produk *">
                                <textarea
                                    className={`${input} min-h-28 resize-y`}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Jelaskan keunggulan dan karakteristik frame..."
                                    required
                                />
                            </Field>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Kategori">
                                    <select
                                        className={input}
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                    >
                                        {Array.from(
                                            new Set([...categories, category])
                                        ).map((item) => (
                                            <option key={item}>{item}</option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Material">
                                    <select
                                        className={input}
                                        value={material}
                                        onChange={(e) => setMaterial(e.target.value)}
                                    >
                                        {Array.from(
                                            new Set([...materials, material])
                                        ).map((item) => (
                                            <option key={item}>{item}</option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Harga (Rp) *">
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        className={input}
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        placeholder="650000"
                                        required
                                    />
                                </Field>

                                <Field label="Style">
                                    <input
                                        className={input}
                                        value={style}
                                        onChange={(e) => setStyle(e.target.value)}
                                        placeholder="Classic, Modern, Minimalist"
                                    />
                                </Field>

                            </div>
                        </div>
                    </section>

                    {/* SPESIFIKASI FRAME */}

                    <section className={card}>
                        <div className="mb-5 flex items-center gap-3">
                            <span className="rounded-xl bg-[#eaf3ef] p-3 text-[#186764]">
                                <Icon name="straighten" />
                            </span>

                            <div>
                                <h2 className="font-bold">Spesifikasi Frame</h2>
                                <p className="text-xs text-slate-500">
                                    Masukkan ukuran fisik frame dalam milimeter.
                                </p>
                            </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3">
                            <Field label="Lebar Lensa (mm) *">
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    className={input}
                                    value={width}
                                    onChange={(e) => setWidth(e.target.value)}
                                    placeholder="49"
                                    required
                                />
                            </Field>

                            <Field label="Bridge (mm) *">
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    className={input}
                                    value={bridge}
                                    onChange={(e) => setBridge(e.target.value)}
                                    placeholder="20"
                                    required
                                />
                            </Field>

                            <Field label="Tangkai (mm) *">
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    className={input}
                                    value={temple}
                                    onChange={(e) => setTemple(e.target.value)}
                                    placeholder="142"
                                    required
                                />
                            </Field>
                        </div>

                        <div className="mt-4 rounded-xl bg-[#eaf3ef] p-4 text-sm">
                            <span className="text-slate-600">
                                Ukuran Frame:
                            </span>

                            <span className="ml-2 font-bold text-[#186764]">
                                {width || "—"}-{bridge || "—"}-{temple || "—"}
                            </span>
                        </div>

                        <fieldset className="mt-5">
                            <legend className="mb-3 text-sm font-semibold">
                                Cocok untuk Bentuk Wajah *
                            </legend>

                            <div className="flex flex-wrap gap-2">
                                {Array.from(new Set([...faceShapes, ...selectedFaces])).map((face) => {
                                    const selected = selectedFaces.includes(face);

                                    return (
                                        <button
                                            key={face}
                                            type="button"
                                            aria-pressed={selected}
                                            onClick={() => {
                                                toggleFace(face);
                                            }}
                                            className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${selected
                                                    ? "border-[#186764] bg-[#186764] text-white"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-[#186764]"
                                                }`}
                                        >
                                            {selected && (
                                                <span className="mr-1">✓</span>
                                            )}

                                            {face}
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>
                    </section>

                    <section className={card}>
                        <Field label="Jumlah Stok">
                            <input className={input} type="number" min="0" step="1" value={stock} onChange={(e) => setStock(e.target.value)} required={!frame} placeholder={frame ? "Kosongkan jika stok tidak diubah" : "0"} />
                        </Field>
                        {frame && <p className="mt-2 text-xs text-slate-500">Kosongkan untuk mempertahankan stok saat ini.</p>}
                    </section>
                </div>
                <div className="space-y-5">
                    <section className={card}>
                        <h2 className="mb-3 font-bold">Foto Produk</h2>
                        <Field label="URL Foto Utama *">
                            <input className={input} value={image} onChange={(e) => setImage(e.target.value)} required placeholder="https://..." />
                        </Field>
                        {(image.startsWith("https://") || image.startsWith("http://") || image === frame?.image) && image && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={image} alt="Foto produk" className="mt-4 h-48 w-full rounded-xl bg-slate-50 object-contain" />
                        )}
                        <p className="mt-2 text-xs text-slate-500">Gunakan URL gambar publik. Upload file dan perubahan galeri belum didukung API yang terdokumentasi.</p>
                        {frame?.gallery?.map((photo, i) => (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img key={i} src={photo.src} alt={photo.label} className="mt-2 h-24 w-full object-contain" />
                        ))}
                    </section>
                    <section className={card}>
                        <h2 className="font-bold">Live Try-On</h2>
                        {frame?.tryOnAsset && (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={frame.tryOnAsset} alt="Asset Try-On" className="mt-3 h-40 w-full object-contain" />
                        )}
                        <p className="mt-2 text-sm text-slate-500">{frame?.tryOnAsset ? "Asset tersedia" : "Asset belum tersedia"}. Generate asset belum terintegrasi.</p>
                        <button type="button" disabled className={`${btn.ghost} mt-4 w-full`}>Generate Asset</button>
                    </section>
                </div>
            </fieldset>

            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            <div className={`${card} flex flex-wrap justify-end gap-3`}>
                <button
                    type="button"
                    className={btn.ghost}
                    onClick={onClose}
                        disabled={saving}
                >
                    Batal
                </button>

                <button
                    type="submit"
                    disabled={saving}
                    className={btn.primary}
                >
                    <Icon name="save" />
                    {saving ? "Menyimpan..." : "Simpan Frame"}
                </button>
            </div>
        </form>
    );
}