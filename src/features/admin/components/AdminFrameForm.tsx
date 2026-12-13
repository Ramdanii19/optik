"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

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
}

const SHAPES = [
    "Round",
    "Rectangle",
    "Square",
    "Oval",
    "Cat-eye",
    "Wayfarer",
    "Aviator",
    "Butterfly",
];

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function AdminFrameForm({
    frame,
    onClose,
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

    const [shape, setShape] = useState(frame?.shape ?? "");
    const [color, setColor] = useState(frame?.color ?? "");
    const [style, setStyle] = useState(frame?.style ?? "");
    const [weight, setWeight] = useState(frame?.weight ?? "");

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

    const [inStock, setInStock] = useState(
        frame?.inStock ?? true
    );

    const [mainImage, setMainImage] = useState<File | null>(null);
    const [frontImage, setFrontImage] = useState<File | null>(null);
    const [galleryImages, setGalleryImages] = useState<File[]>([]);

    const [mainPreview, setMainPreview] = useState("");
    const [frontPreview, setFrontPreview] = useState("");
    const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

    const [error, setError] = useState("");
    const [validated, setValidated] = useState(false);

    useEffect(() => {
        if (!mainImage) {
            setMainPreview("");
            return;
        }

        const url = URL.createObjectURL(mainImage);
        setMainPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [mainImage]);

    useEffect(() => {
        if (!frontImage) {
            setFrontPreview("");
            return;
        }

        const url = URL.createObjectURL(frontImage);
        setFrontPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [frontImage]);

    useEffect(() => {
        const urls = galleryImages.map((file) =>
            URL.createObjectURL(file)
        );

        setGalleryPreviews(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [galleryImages]);

    function validateImage(file: File) {
        const allowed = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowed.includes(file.type)) {
            setError("Gunakan gambar JPG, PNG, atau WEBP.");
            return false;
        }

        if (file.size === 0) {
            setError("File gambar kosong.");
            return false;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            setError("Ukuran setiap foto maksimal 5 MB.");
            return false;
        }

        return true;
    }

    function selectImage(
        file: File | undefined,
        target: "main" | "front"
    ) {
        if (!file) return;

        setError("");
        setValidated(false);

        if (!validateImage(file)) return;

        if (target === "main") {
            setMainImage(file);
        } else {
            setFrontImage(file);
        }
    }

    function selectGallery(files: FileList | null) {
        if (!files) return;

        setError("");
        setValidated(false);

        const selected = Array.from(files);

        if ((frame?.gallery?.length ?? 0) + galleryImages.length + selected.length > 5) {
            setError("Maksimal 5 foto tambahan.");
            return;
        }

        if (!selected.every(validateImage)) return;

        setGalleryImages((previous) => [
            ...previous,
            ...selected,
        ]);
    }

    function toggleFace(face: string) {
        setSelectedFaces((previous) =>
            previous.includes(face)
                ? previous.filter((item) => item !== face)
                : [...previous, face]
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setValidated(false);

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

        if (!mainImage && !frame?.image) {
            setError("Foto utama frame wajib diunggah.");
            return;
        }

        if (!frontImage && !frame?.tryOnAsset && !frame) {
            setError("Unggah foto tampak depan untuk Live Try-On.");
            return;
        }

        // Belum mengirim data karena API tambah/edit frame
        // dari backend belum tersedia.
        setValidated(true);
    }

    const imageBox =
        "relative flex min-h-48 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50";

    return (
        <form
            onSubmit={handleSubmit}
            onChange={() => setValidated(false)}
            className="space-y-5"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={onClose}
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

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <div className="flex items-start gap-2">
                    <Icon name="info" />

                </div>
            </div>

            <div className="grid items-start gap-5 xl:grid-cols-[1fr_380px]">
                <div className="space-y-5">

                    {/* TODO: Integrasikan API penyimpanan produk,
    upload foto, dan generate asset Virtual Try-On. */}
                    <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-800">
                        <Icon name="info" />
                        <div>
                            <p className="font-semibold">
                                Informasi Produk
                            </p>
                            <p className="mt-1 text-sm">
                                Form dapat diisi dan diperiksa. Penyimpanan
                                produk dan pembuatan asset Virtual Try-On
                                belum tersedia.
                            </p>
                        </div>
                    </div>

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

                                <Field label="Warna">
                                    <input
                                        className={input}
                                        value={color}
                                        onChange={(e) => setColor(e.target.value)}
                                        placeholder="Gold"
                                    />
                                </Field>

                                <Field label="Bentuk Frame">
                                    <select
                                        className={input}
                                        value={shape}
                                        onChange={(e) => setShape(e.target.value)}
                                    >
                                        <option value="">Pilih bentuk frame</option>

                                        {Array.from(
                                            new Set([...SHAPES, shape].filter(Boolean))
                                        ).map((item) => (
                                            <option key={item}>{item}</option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Style">
                                    <input
                                        className={input}
                                        value={style}
                                        onChange={(e) => setStyle(e.target.value)}
                                        placeholder="Classic, Modern, Minimalist"
                                    />
                                </Field>

                                <Field label="Berat Frame">
                                    <input
                                        className={input}
                                        value={weight}
                                        onChange={(e) => setWeight(e.target.value)}
                                        placeholder="Contoh: 7.8 g"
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
                                                setValidated(false);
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

                    {/* KETERSEDIAAN PRODUK */}

                    <section className={card}>
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <h2 className="font-bold">
                                    Ketersediaan Produk
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Tentukan apakah frame tersedia untuk dipesan.
                                </p>
                            </div>

                            <button
                                type="button"
                                role="switch"
                                aria-checked={inStock}
                                aria-label="Ketersediaan frame"
                                onClick={() => {
                                    setInStock(!inStock);
                                    setValidated(false);
                                }}
                                className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition ${inStock ? "bg-[#186764]" : "bg-slate-300"
                                    }`}
                            >
                                <span
                                    className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${inStock ? "left-6" : "left-1"
                                        }`}
                                />
                            </button>
                        </div>

                        <p className="mt-3 text-sm font-semibold text-slate-600">
                            {inStock ? "Stok tersedia" : "Stok tidak tersedia"}
                        </p>
                    </section>
                </div>

                {/* BAGIAN UPLOAD FOTO */}

                <div className="space-y-5">
                    <section className={card}>
                        <h2 className="font-bold">Foto Produk</h2>

                        <p className="mb-4 mt-1 text-xs text-slate-500">
                            JPG, PNG, WEBP. Maksimal 5 MB per foto.
                        </p>

                        <p className="mb-2 text-sm font-semibold">
                            Foto Utama *
                        </p>

                        <label className={`${imageBox} cursor-pointer`}>
                            {mainPreview || frame?.image ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src={mainPreview || frame?.image}
                                    alt="Preview foto utama"
                                    className="h-48 w-full object-contain p-3"
                                />
                            ) : (
                                <div className="p-5 text-center">
                                    <Icon
                                        name="add_photo_alternate"
                                        className="!text-[40px] text-[#186764]"
                                    />

                                    <p className="mt-2 text-sm font-semibold">
                                        Upload Foto Utama
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Klik untuk memilih gambar
                                    </p>
                                </div>
                            )}

                            <input
                                type="file"
                                aria-label="Upload foto utama"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                    selectImage(e.target.files?.[0], "main");
                                    e.target.value = "";
                                }}
                            />
                        </label>

                        {mainImage && (
                            <button
                                type="button"
                                className="mt-2 cursor-pointer text-xs text-red-600"
                                onClick={() => {
                                    setMainImage(null);
                                    setValidated(false);
                                }}
                            >
                                Hapus foto pilihan
                            </button>
                        )}

                        <p className="mb-2 mt-5 text-sm font-semibold">
                            Foto Tambahan
                        </p>

                        <div className="grid grid-cols-3 gap-2">
                            {frame?.gallery?.map((photo, index) => (
                                <div key={`existing-${index}`} className="relative aspect-square overflow-hidden rounded-xl border border-slate-200">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={photo.src} alt={photo.label} className="h-full w-full object-contain" />
                                    <span className="absolute bottom-0 inset-x-0 bg-black/60 p-1 text-center text-[10px] text-white">Tersimpan</span>
                                </div>
                            ))}
                            {galleryPreviews.map((url, index) => (
                                <div
                                    key={url}
                                    className="relative aspect-square overflow-hidden rounded-xl border border-slate-200"
                                >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={url}
                                        alt={`Foto tambahan ${index + 1}`}
                                        className="h-full w-full object-contain"
                                    />

                                    <button
                                        type="button"
                                        aria-label={`Hapus foto ${index + 1}`}
                                        className="absolute right-1 top-1 cursor-pointer rounded-full bg-black/60 p-1 text-white"
                                        onClick={() => {
                                            setGalleryImages((previous) =>
                                                previous.filter((_, i) => i !== index)
                                            );
                                            setValidated(false);
                                        }}
                                    >
                                        <Icon
                                            name="close"
                                            className="!text-[14px]"
                                        />
                                    </button>
                                </div>
                            ))}

                            {(frame?.gallery?.length ?? 0) + galleryImages.length < 5 && (
                                <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50">
                                    <Icon name="add" />

                                    <span className="text-[10px] text-slate-500">
                                        Tambah Foto
                                    </span>

                                    <input
                                        type="file"
                                        multiple
                                        aria-label="Upload foto tambahan"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="sr-only"
                                        onChange={(e) => {
                                            selectGallery(e.target.files);
                                            e.target.value = "";
                                        }}
                                    />
                                </label>
                            )}
                        </div>
                    </section>

                    {/* ASSET LIVE TRY-ON */}

                    <section className={card}>
                        <div className="mb-4 flex items-center gap-3">
                            <span className="rounded-xl bg-[#eaf3ef] p-3 text-[#186764]">
                                <Icon name="face" />
                            </span>

                            <div>
                                <h2 className="font-bold">Live Try-On</h2>
                                <p className="text-xs text-slate-500">
                                    Persiapan asset virtual kacamata.
                                </p>
                            </div>
                        </div>

                        <label className={`${imageBox} cursor-pointer`}>
                            {frontPreview || frame?.tryOnAsset ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src={frontPreview || frame?.tryOnAsset}
                                    alt={frontPreview ? "Preview foto tampak depan" : "Asset Try-On tersimpan"}
                                    className="h-48 w-full object-contain p-3"
                                />
                            ) : (
                                <div className="p-5 text-center">
                                    <Icon
                                        name="eyeglasses"
                                        className="!text-[42px] text-[#186764]"
                                    />

                                    <p className="mt-2 text-sm font-semibold">
                                        Upload Foto Tampak Depan
                                    </p>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Gunakan latar belakang polos.
                                    </p>
                                </div>
                            )}

                            <input
                                type="file"
                                aria-label="Upload foto tampak depan"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                onChange={(e) => {
                                    selectImage(e.target.files?.[0], "front");
                                    e.target.value = "";
                                }}
                            />
                        </label>

                        {frontImage && (
                            <button
                                type="button"
                                className="mt-2 cursor-pointer text-xs text-red-600"
                                onClick={() => {
                                    setFrontImage(null);
                                    setValidated(false);
                                }}
                            >
                                Hapus foto pilihan
                            </button>
                        )}

                        <div className="mt-4 rounded-xl bg-[#f1f6f4] p-3">
                            <p className="text-xs font-bold text-[#186764]">
                                Panduan Foto Try-On
                            </p>

                            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-slate-600">
                                <li>• Frame menghadap lurus ke depan.</li>
                                <li>• Gunakan pencahayaan yang merata.</li>
                                <li>• Seluruh bagian depan frame terlihat.</li>
                                <li>• Hindari bayangan dan pantulan berlebihan.</li>
                            </ul>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-500">
                                Status Asset
                            </span>

                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${frontImage || !frame?.tryOnAsset
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-emerald-50 text-emerald-700"
                                }`}>
                                {frontImage
                                    ? "Foto baru dipilih"
                                    : frame?.tryOnAsset
                                        ? "Asset tersedia"
                                        : "Asset belum tersedia"}
                            </span>
                        </div>

                        <button
                            type="button"
                            disabled
                            className={`${btn.ghost} mt-4 w-full`}
                        >
                            <Icon name="auto_awesome" />
                            Generate Asset
                        </button>

                        <p className="mt-2 text-center text-[11px] text-slate-400">
                            Foto baru belum diproses. Menunggu layanan generate asset dari backend.
                        </p>
                    </section>
                </div>
            </div>

            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {validated && (
                <div
                    role="status"
                    className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
                >
                    <p className="font-bold">
                        Data frame berhasil divalidasi.
                    </p>

                    <p className="mt-1">
                        Data belum disimpan ke database karena API
                        katalog admin belum tersedia.
                    </p>
                </div>
            )}

            <div className={`${card} flex flex-wrap justify-end gap-3`}>
                <button
                    type="button"
                    className={btn.ghost}
                    onClick={onClose}
                >
                    Batal
                </button>

                <button
                    type="submit"
                    className={btn.primary}
                >
                    <Icon name="fact_check" />
                    Periksa Data Frame
                </button>
            </div>
        </form>
    );
}