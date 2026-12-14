
"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
    createFrame,
    updateFrame,
    uploadFrameImage,
    generateTryOnAsset,
    type AdminFrame,
    type UploadedFrameImage,
    type UpdateFramePayload,
} from "@/features/catalog/services/frameService";

import {
    categories,
    materials,
    faceShapes,
} from "@/features/catalog/data/frames";

import {
    btn,
    card,
    input,
    Icon,
    Field,
} from "./AdminUI";

interface AdminFrameFormProps {
    frame?: AdminFrame;
    onClose: () => void;
    onSaved: () => void;
    getToken: () => string | null | undefined;
}

// ========================================
// HELPER URL GAMBAR
// ========================================

function resolveImageUrl(value: string): string {
    if (!value.trim()) return "";

    const baseUrl = process.env.NEXT_PUBLIC_API_URL
        ?.trim()
        .replace(/\/+$/, "");

    try {
        const url = baseUrl
            ? new URL(value, `${baseUrl}/`)
            : new URL(value);

        if (
            url.protocol !== "http:" &&
            url.protocol !== "https:"
        ) {
            return "";
        }

        return url.href;
    } catch {
        return "";
    }
}

// ========================================
// VALIDASI FOTO
// ========================================

function validateImage(file: File): string {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
        return "Gunakan foto JPG, PNG, atau WEBP.";
    }

    if (
        file.size <= 0 ||
        file.size > 5 * 1024 * 1024
    ) {
        return "Ukuran foto tidak valid. Maksimal 5 MB.";
    }

    return "";
}

// ========================================
// HEADER SECTION
// ========================================

function SectionHeader({
    icon,
    title,
    description,
}: {
    icon: string;
    title: string;
    description: string;
}) {
    return (
        <div className="mb-5 flex items-center gap-3">
            <span className="rounded-xl bg-[#eaf3ef] p-3 text-[#186764]">
                <Icon name={icon} />
            </span>

            <div>
                <h2 className="font-bold text-[#072f2e]">
                    {title}
                </h2>

                <p className="text-xs text-slate-500">
                    {description}
                </p>
            </div>
        </div>
    );
}

// ========================================
// ADMIN FRAME FORM
// ========================================

export default function AdminFrameForm({
    frame,
    onClose,
    onSaved,
    getToken,
}: AdminFrameFormProps) {

    // ========================================
    // INFORMASI PRODUK
    // ========================================

    const [name, setName] = useState(
        frame?.name ?? ""
    );

    const [description, setDescription] = useState(
        frame?.description ?? ""
    );

    const [category, setCategory] = useState(
        frame?.category ?? categories[0]
    );

    const [material, setMaterial] = useState(
        frame?.material ?? materials[0]
    );

    const [style, setStyle] = useState(
        frame?.style ?? ""
    );

    const [price, setPrice] = useState(
        frame ? String(frame.price) : ""
    );

    // ========================================
    // SPESIFIKASI FRAME
    // ========================================

    const [width, setWidth] = useState(
        frame?.size.split("-")[0] ?? ""
    );

    const [bridge, setBridge] = useState(
        frame?.size.split("-")[1] ?? ""
    );

    const [temple, setTemple] = useState(
        frame?.size.split("-")[2] ?? ""
    );

    const [selectedFaces, setSelectedFaces] =
        useState<string[]>(
            frame?.faceShapes ?? []
        );

    // ========================================
    // STOK PRODUK
    // ========================================

    const [stock, setStock] = useState(
        frame
            ? typeof frame.stock === "number"
                ? String(frame.stock)
                : ""
            : "0"
    );

    // ========================================
    // FOTO PRODUK
    // ========================================

    const [image, setImage] = useState(
        frame?.image ?? ""
    );

    const [uploadedImage, setUploadedImage] =
        useState<UploadedFrameImage | null>(null);

    const [uploading, setUploading] =
        useState(false);

    const [uploadError, setUploadError] =
        useState("");

    const [failedImage, setFailedImage] =
        useState("");

    // ========================================
    // LIVE TRY-ON
    // ========================================

    const [frontImage, setFrontImage] =
        useState<File | null>(null);

    const [generatedAsset, setGeneratedAsset] =
        useState<UploadedFrameImage | null>(null);

    const [generating, setGenerating] =
        useState(false);

    const [generateError, setGenerateError] =
        useState("");

    const [failedAsset, setFailedAsset] =
        useState("");

    const [removeAsset, setRemoveAsset] =
        useState(false);

    // ========================================
    // STATUS FORM
    // ========================================

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const busy =
        saving ||
        uploading ||
        generating;

    // ========================================
    // URL FOTO PRODUK
    // ========================================

    const imageUrl = image.trim();

    const imagePreviewUrl = uploadedImage
        ? resolveImageUrl(uploadedImage.url)
        : imageUrl;

    const canPreviewImage =
        Boolean(imagePreviewUrl) &&
        (
            imagePreviewUrl.startsWith("https://") ||
            imagePreviewUrl.startsWith("http://") ||
            imagePreviewUrl === frame?.image
        ) &&
        failedImage !== imagePreviewUrl;

    // ========================================
    // URL ASSET VIRTUAL TRY-ON
    // ========================================

    const storedAssetUrl = frame?.tryOnAsset;

    const assetUrl = removeAsset
        ? ""
        : generatedAsset?.url ??
          storedAssetUrl ??
          "";

    const previewAssetUrl = resolveImageUrl(
        assetUrl
    );

    const assetFailed =
        Boolean(assetUrl) &&
        (
            !previewAssetUrl ||
            failedAsset === previewAssetUrl
        );

    const assetReady =
        Boolean(previewAssetUrl) &&
        !assetFailed;

    // ========================================
    // STATUS ASSET
    // ========================================

    const assetStatusTitle = generating
        ? "Sedang memproses asset"
        : removeAsset
            ? "Asset akan dilepas"
            : assetFailed
                ? "Asset gagal dimuat"
                : generatedAsset
                    ? "Asset berhasil dibuat"
                    : storedAssetUrl
                        ? "Asset tersedia"
                        : "Asset belum tersedia";

    const assetStatusDescription = generating
        ? "Backend sedang memproses foto kacamata."
        : removeAsset
            ? "Klik Simpan Perubahan untuk melepas asset dari produk."
            : assetFailed
                ? "Gambar asset tidak dapat dimuat. Silakan generate ulang."
                : generatedAsset
                    ? "Asset berhasil dibuat di server. Klik Simpan untuk menghubungkannya dengan produk."
                    : storedAssetUrl
                        ? "Produk memiliki asset untuk Virtual Try-On."
                        : "Upload foto kacamata tampak depan untuk membuat asset Virtual Try-On.";

    const assetStatusColor = generating
        ? "bg-blue-50 text-blue-700"
        : assetReady
            ? "bg-emerald-50 text-emerald-700"
            : "bg-amber-50 text-amber-800";

    // ========================================
    // PILIH BENTUK WAJAH
    // ========================================

    function toggleFace(face: string) {
        setSelectedFaces((previous) =>
            previous.includes(face)
                ? previous.filter(
                    (item) => item !== face
                )
                : [...previous, face]
        );
    }

    // ========================================
    // UPLOAD FOTO PRODUK KE BACKEND
    // ========================================

    async function handleUploadImage(file: File) {
        if (busy) return;

        setUploadError("");

        const validationError =
            validateImage(file);

        if (validationError) {
            setUploadError(validationError);
            return;
        }

        const token = getToken();

        if (!token) {
            setUploadError(
                "Sesi login berakhir. Silakan login kembali."
            );
            return;
        }

        setUploading(true);

        try {
            const result = await uploadFrameImage(
                file,
                token
            );

            setUploadedImage(result);
            setImage(result.url);
            setFailedImage("");

        } catch (err) {
            setUploadError(
                err instanceof Error
                    ? err.message
                    : "Gagal mengupload foto produk."
            );

        } finally {
            setUploading(false);
        }
    }

    // ========================================
    // PILIH FOTO TAMPAK DEPAN
    // ========================================

    function handleSelectFrontImage(file: File) {
        if (busy) return;

        setGenerateError("");

        const validationError =
            validateImage(file);

        if (validationError) {
            setGenerateError(validationError);
            return;
        }

        setFrontImage(file);
    }

    // ========================================
    // GENERATE ASSET MELALUI BACKEND
    // ========================================

    async function handleGenerateAsset() {
        if (!frontImage || busy) return;

        setGenerateError("");

        const token = getToken();

        if (!token) {
            setGenerateError(
                "Sesi login berakhir. Silakan login kembali."
            );
            return;
        }

        setGenerating(true);

        try {
            // POST /api/admin/images/try-on

            const result = await generateTryOnAsset(
                frontImage,
                token
            );

            if (
                result.mimeType.toLowerCase() !==
                "image/png"
            ) {
                throw new Error(
                    "Server tidak menghasilkan asset PNG."
                );
            }

            if (!resolveImageUrl(result.url)) {
                throw new Error(
                    "URL asset dari server tidak valid."
                );
            }

            setGeneratedAsset(result);
            setFailedAsset("");
            setRemoveAsset(false);

        } catch (err) {
            setGenerateError(
                err instanceof Error
                    ? err.message
                    : "Gagal membuat asset Virtual Try-On."
            );

        } finally {
            setGenerating(false);
        }
    }

    // ========================================
    // BATALKAN HASIL GENERATE BARU
    // ========================================

    function handleRemoveGeneratedAsset() {
        if (busy) return;

        setGeneratedAsset(null);
        setFrontImage(null);
        setGenerateError("");
        setFailedAsset("");
        setRemoveAsset(false);
    }

    // ========================================
    // LEPAS ASSET DARI PRODUK
    // ========================================

    function handleRemoveStoredAsset() {
        if (busy || !storedAssetUrl) return;

        setGeneratedAsset(null);
        setFrontImage(null);
        setRemoveAsset(true);
        setFailedAsset("");
        setGenerateError("");
    }

    // ========================================
    // BATALKAN PELEPASAN ASSET
    // ========================================

    function handleRestoreAsset() {
        if (busy) return;

        setRemoveAsset(false);
        setFailedAsset("");
    }

    // ========================================
    // KEMBALI KE KATALOG
    // ========================================

    function handleClose() {
        if (busy) return;

        if (
            generatedAsset ||
            uploadedImage ||
            removeAsset
        ) {
            const confirmed = window.confirm(
                "Perubahan foto atau asset belum disimpan ke produk. " +
                "Apakah Anda ingin membatalkan perubahan?"
            );

            if (!confirmed) return;
        }

        onClose();
    }

    // ========================================
    // SIMPAN FRAME KE BACKEND
    // ========================================

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (busy) return;

        setError("");

        // VALIDASI INFORMASI PRODUK

        if (!name.trim() || !description.trim()) {
            setError(
                "Nama dan deskripsi frame wajib diisi."
            );
            return;
        }

        if (
            !price.trim() ||
            !Number.isSafeInteger(Number(price)) ||
            Number(price) <= 0
        ) {
            setError(
                "Masukkan harga frame yang valid."
            );
            return;
        }

        // VALIDASI UKURAN

        if (
            ![width, bridge, temple].every(
                (value) =>
                    value.trim() !== "" &&
                    Number.isSafeInteger(
                        Number(value)
                    ) &&
                    Number(value) > 0
            )
        ) {
            setError(
                "Lengkapi seluruh ukuran frame dengan benar."
            );
            return;
        }

        if (selectedFaces.length === 0) {
            setError(
                "Pilih minimal satu bentuk wajah."
            );
            return;
        }

        if (!style.trim()) {
            setError(
                "Style frame wajib diisi."
            );
            return;
        }

        // VALIDASI FOTO PRODUK

        if (!imageUrl) {
            setError(
                "Upload foto produk atau masukkan URL foto utama."
            );
            return;
        }

        if (
            !uploadedImage &&
            imageUrl !== frame?.image
        ) {
            try {
                const url = new URL(imageUrl);

                if (
                    !["http:", "https:"].includes(
                        url.protocol
                    )
                ) {
                    throw new Error();
                }

            } catch {
                setError(
                    "Masukkan URL foto HTTP atau HTTPS yang valid."
                );
                return;
            }
        }

        // VALIDASI STOK

        if (
            (!frame || stock.trim() !== "") &&
            (
                !stock.trim() ||
                !Number.isSafeInteger(
                    Number(stock)
                ) ||
                Number(stock) < 0
            )
        ) {
            setError(
                "Jumlah stok harus bilangan bulat minimal 0."
            );
            return;
        }

        // VALIDASI ASSET BARU

        if (generatedAsset && assetFailed) {
            setError(
                "Asset baru tidak dapat dimuat. Generate ulang atau batalkan hasil generate."
            );
            return;
        }

        // TOKEN ADMIN

        const token = getToken();

        if (!token) {
            setError(
                "Sesi login berakhir. Silakan login kembali."
            );
            return;
        }

        const data = {
            name: name.trim(),
            description: description.trim(),
            category,
            material,
            faceShapes: selectedFaces,
            size: [width, bridge, temple]
                .map(Number)
                .join("-"),
            price: Number(price),
            image: imageUrl,
            style: style.trim(),
        };

        setSaving(true);

        try {

            // ========================================
            // EDIT FRAME
            // ========================================

            if (frame) {
                const patch: UpdateFramePayload = {};

                for (
                    const key of Object.keys(data) as
                    (keyof typeof data)[]
                ) {
                    if (
                        JSON.stringify(data[key]) !==
                        JSON.stringify(frame[key])
                    ) {
                        Object.assign(patch, {
                            [key]: data[key],
                        });
                    }
                }

                if (
                    stock.trim() !== "" &&
                    Number(stock) !== frame.stock
                ) {
                    patch.stock = Number(stock);
                }

                // SIMPAN ASSET BARU

                if (generatedAsset) {
                    patch.tryOnAsset =
                        generatedAsset.url;
                }

                // LEPAS ASSET LAMA

                if (removeAsset) {
                    patch.tryOnAsset = null;
                }

                // PATCH /api/admin/frames/:id

                if (Object.keys(patch).length > 0) {
                    await updateFrame(
                        frame.id,
                        patch,
                        token
                    );
                }

            } else {

                // ========================================
                // TAMBAH FRAME BARU
                // ========================================

                // POST /api/admin/frames

                await createFrame(
                    {
                        ...data,
                        stock: Number(stock),

                        ...(generatedAsset && {
                            tryOnAsset:
                                generatedAsset.url,
                        }),
                    },
                    token
                );
            }

            onSaved();

        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Gagal menyimpan frame."
            );

        } finally {
            setSaving(false);
        }
    }

    // ========================================
    // TAMPILAN FORM
    // ========================================

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div className="flex items-center gap-3">

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={busy}
                        className={btn.ghost}
                        aria-label="Kembali ke katalog"
                    >
                        <Icon name="arrow_back" />
                    </button>

                    <div>
                        <h1 className="text-2xl font-bold text-[#072f2e]">
                            {frame
                                ? "Edit Frame"
                                : "Tambah Frame Baru"}
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Lengkapi informasi produk,
                            spesifikasi, stok, dan foto frame.
                        </p>
                    </div>

                </div>

            </div>

            <fieldset
                disabled={busy}
                className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_380px]"
            >

                {/* KOLOM KIRI */}

                <div className="min-w-0 space-y-5">

                    {/* INFORMASI PRODUK */}

                    <section className={card}>

                        <SectionHeader
                            icon="inventory_2"
                            title="Informasi Produk"
                            description="Informasi utama yang ditampilkan pada katalog pelanggan."
                        />

                        <div className="space-y-4">

                            <Field label="Nama Frame *">

                                <input
                                    className={input}
                                    value={name}
                                    onChange={(e) =>
                                        setName(e.target.value)
                                    }
                                    placeholder="Contoh: Samudra Round Gold"
                                    required
                                />

                            </Field>

                            <Field label="Deskripsi Produk *">

                                <textarea
                                    className={`${input} min-h-28 resize-y`}
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(
                                            e.target.value
                                        )
                                    }
                                    placeholder="Jelaskan keunggulan dan karakteristik frame..."
                                    required
                                />

                            </Field>

                            <div className="grid gap-4 sm:grid-cols-2">

                                {/* KATEGORI */}

                                <Field label="Kategori">

                                    <select
                                        className={input}
                                        value={category}
                                        onChange={(e) =>
                                            setCategory(
                                                e.target.value
                                            )
                                        }
                                    >

                                        {Array.from(
                                            new Set([
                                                ...categories,
                                                category,
                                            ])
                                        ).map((item) => (
                                            <option
                                                key={item}
                                                value={item}
                                            >
                                                {item}
                                            </option>
                                        ))}

                                    </select>

                                </Field>

                                {/* MATERIAL */}

                                <Field label="Material">

                                    <select
                                        className={input}
                                        value={material}
                                        onChange={(e) =>
                                            setMaterial(
                                                e.target.value
                                            )
                                        }
                                    >

                                        {Array.from(
                                            new Set([
                                                ...materials,
                                                material,
                                            ])
                                        ).map((item) => (
                                            <option
                                                key={item}
                                                value={item}
                                            >
                                                {item}
                                            </option>
                                        ))}

                                    </select>

                                </Field>

                                {/* HARGA */}

                                <Field label="Harga (Rp) *">

                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        className={input}
                                        value={price}
                                        onChange={(e) =>
                                            setPrice(
                                                e.target.value
                                            )
                                        }
                                        placeholder="650000"
                                        required
                                    />

                                </Field>

                                {/* STYLE */}

                                <Field label="Style *">

                                    <input
                                        className={input}
                                        value={style}
                                        onChange={(e) =>
                                            setStyle(
                                                e.target.value
                                            )
                                        }
                                        placeholder="round, wayfarer, cat_eye"
                                        required
                                    />

                                </Field>

                            </div>

                        </div>

                    </section>

                    {/* SPESIFIKASI FRAME */}

                    <section className={card}>

                        <SectionHeader
                            icon="straighten"
                            title="Spesifikasi Frame"
                            description="Masukkan ukuran fisik frame dalam milimeter."
                        />

                        <div className="grid gap-3 sm:grid-cols-3">

                            <Field label="Lebar Lensa (mm) *">

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    className={input}
                                    value={width}
                                    onChange={(e) =>
                                        setWidth(e.target.value)
                                    }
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
                                    onChange={(e) =>
                                        setBridge(e.target.value)
                                    }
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
                                    onChange={(e) =>
                                        setTemple(e.target.value)
                                    }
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
                                {width || "—"}-
                                {bridge || "—"}-
                                {temple || "—"}
                            </span>

                        </div>

                        {/* BENTUK WAJAH */}

                        <fieldset className="mt-5">

                            <legend className="mb-3 text-sm font-semibold">
                                Cocok untuk Bentuk Wajah *
                            </legend>

                            <div className="flex flex-wrap gap-2">

                                {Array.from(
                                    new Set([
                                        ...faceShapes,
                                        ...selectedFaces,
                                    ])
                                ).map((face) => {

                                    const selected =
                                        selectedFaces.includes(face);

                                    return (
                                        <button
                                            key={face}
                                            type="button"
                                            aria-pressed={selected}
                                            onClick={() =>
                                                toggleFace(face)
                                            }
                                            className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${
                                                selected
                                                    ? "border-[#186764] bg-[#186764] text-white"
                                                    : "border-slate-200 bg-white text-slate-600 hover:border-[#186764]"
                                            }`}
                                        >
                                            {selected && (
                                                <span className="mr-1">
                                                    ✓
                                                </span>
                                            )}

                                            {face}
                                        </button>
                                    );
                                })}

                            </div>

                        </fieldset>

                    </section>

                    {/* KETERSEDIAAN STOK */}

                    <section className={card}>

                        <SectionHeader
                            icon="inventory"
                            title="Ketersediaan Stok"
                            description="Atur jumlah frame yang tersedia."
                        />

                        {frame && (

                            <div className="mb-4 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3">

                                <span className="text-sm text-slate-600">
                                    Status stok saat ini
                                </span>

                                <span
                                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                        frame.inStock === true
                                            ? "bg-emerald-50 text-emerald-700"
                                            : frame.inStock === false
                                                ? "bg-red-50 text-red-700"
                                                : "bg-slate-100 text-slate-600"
                                    }`}
                                >
                                    {frame.inStock === true
                                        ? "Tersedia"
                                        : frame.inStock === false
                                            ? "Habis"
                                            : "Belum diketahui"}
                                </span>

                            </div>

                        )}

                        <Field label="Jumlah Stok">

                            <input
                                className={input}
                                type="number"
                                min="0"
                                step="1"
                                value={stock}
                                onChange={(e) =>
                                    setStock(e.target.value)
                                }
                                required={!frame}
                                placeholder={
                                    frame
                                        ? "Kosongkan jika stok tidak diubah"
                                        : "0"
                                }
                            />

                        </Field>

                        <p className="mt-2 text-xs text-slate-500">
                            {frame
                                ? "Kosongkan untuk mempertahankan jumlah stok saat ini."
                                : "Masukkan jumlah frame yang tersedia untuk dijual."}
                        </p>

                    </section>

                </div>

                {/* KOLOM KANAN */}

                <div className="min-w-0 space-y-5">

                    {/* FOTO PRODUK */}

                    <section className={card}>

                        <SectionHeader
                            icon="image"
                            title="Foto Produk"
                            description="Gambar utama pada katalog."
                        />

                        {/* PREVIEW FOTO */}

                        <div className="mb-4 flex h-48 items-center justify-center overflow-hidden rounded-xl border border-dashed border-slate-200 bg-slate-50">

                            {uploading ? (

                                <div className="text-center text-[#186764]">

                                    <Icon
                                        name="sync"
                                        className="animate-spin"
                                    />

                                    <p className="mt-2 text-xs">
                                        Mengupload foto...
                                    </p>

                                </div>

                            ) : canPreviewImage ? (

                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    key={imagePreviewUrl}
                                    src={imagePreviewUrl}
                                    alt="Preview foto produk"
                                    onError={() =>
                                        setFailedImage(
                                            imagePreviewUrl
                                        )
                                    }
                                    className="h-full w-full object-contain p-3"
                                />

                            ) : (

                                <div className="p-4 text-center text-slate-400">

                                    <Icon name="image" />

                                    <p className="mt-2 text-xs">
                                        {imagePreviewUrl &&
                                            failedImage === imagePreviewUrl
                                            ? "Foto tidak dapat dimuat"
                                            : "Preview Foto Produk"}
                                    </p>

                                </div>

                            )}

                        </div>

                        {/* UPLOAD FOTO PRODUK */}

                        <label className="mb-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 text-center transition hover:border-[#186764] hover:bg-[#eef6f2]">

                            <span className="text-[#186764]">
                                <Icon name="cloud_upload" />
                            </span>

                            <span className="mt-2 text-sm font-semibold text-[#186764]">
                                {uploading
                                    ? "Mengupload..."
                                    : "Upload Foto Produk"}
                            </span>

                            <span className="mt-1 text-xs text-slate-500">
                                JPG, PNG, WEBP — Maksimal 5 MB
                            </span>

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                disabled={busy}
                                onChange={(e) => {
                                    const file =
                                        e.target.files?.[0];

                                    if (file) {
                                        void handleUploadImage(
                                            file
                                        );
                                    }

                                    e.target.value = "";
                                }}
                            />

                        </label>

                        {uploadedImage && (

                            <div className="mb-4 flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">

                                <Icon name="check_circle" />

                                <span>
                                    Foto berhasil diupload.
                                    Klik Simpan untuk menggunakannya
                                    pada produk.
                                </span>

                            </div>

                        )}

                        {uploadError && (

                            <div
                                role="alert"
                                className="mb-4 rounded-xl bg-red-50 p-3 text-xs text-red-700"
                            >
                                {uploadError}
                            </div>

                        )}

                        {/* URL FOTO UTAMA */}

                        <Field label="URL Foto Utama *">

                            <input
                                className={input}
                                value={image}
                                onChange={(e) => {
                                    setImage(e.target.value);
                                    setUploadedImage(null);
                                    setFailedImage("");
                                    setUploadError("");
                                }}
                                placeholder="https://..."
                                required
                            />

                        </Field>

                        <p className="mt-2 text-xs leading-relaxed text-slate-500">
                            URL otomatis terisi setelah foto
                            berhasil diupload. Anda juga dapat
                            memasukkan URL gambar secara manual.
                        </p>

                        {/* GALERI FOTO */}

                        {Boolean(frame?.gallery?.length) && (

                            <div className="mt-5 border-t border-slate-100 pt-4">

                                <h3 className="mb-3 text-sm font-semibold">
                                    Galeri Foto Tersimpan
                                </h3>

                                <div className="grid grid-cols-2 gap-3">

                                    {frame?.gallery?.map(
                                        (photo, index) => (

                                            <div
                                                key={`${photo.src}-${index}`}
                                                className="overflow-hidden rounded-xl border border-slate-100 bg-slate-50"
                                            >

                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={photo.src}
                                                    alt={photo.label}
                                                    className="h-24 w-full object-contain p-2"
                                                />

                                                <p className="px-2 pb-2 text-center text-[10px] text-slate-500">
                                                    {photo.label}
                                                </p>

                                            </div>

                                        )
                                    )}

                                </div>

                            </div>

                        )}

                    </section>

                    {/* LIVE VIRTUAL TRY-ON */}

                    <section className={card}>

                        <SectionHeader
                            icon="face"
                            title="Live Try-On"
                            description="Asset simulasi kacamata virtual."
                        />

                        {/* STATUS ASSET */}

                        <div
                            role="status"
                            className={`mb-4 flex items-start gap-3 rounded-xl p-3 ${assetStatusColor}`}
                        >

                            <span className="shrink-0">

                                <Icon
                                    name={
                                        generating
                                            ? "sync"
                                            : assetReady
                                                ? "check_circle"
                                                : "info"
                                    }
                                    className={
                                        generating
                                            ? "animate-spin"
                                            : ""
                                    }
                                />

                            </span>

                            <div>

                                <p className="text-sm font-semibold">
                                    {assetStatusTitle}
                                </p>

                                <p className="mt-1 text-xs leading-relaxed">
                                    {assetStatusDescription}
                                </p>

                            </div>

                        </div>

                        {/* UPLOAD FOTO TAMPAK DEPAN */}

                        <div className="mb-4 space-y-3">

                            <p className="text-sm font-semibold">
                                Foto Frame Tampak Depan
                            </p>

                            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-5 text-center transition hover:border-[#186764] hover:bg-[#eef6f2]">

                                <span className="text-[#186764]">
                                    <Icon name="cloud_upload" />
                                </span>

                                <span className="mt-2 break-all text-sm font-semibold text-[#186764]">

                                    {frontImage
                                        ? frontImage.name
                                        : "Klik untuk upload foto frame"}

                                </span>

                                <span className="mt-1 text-xs text-slate-500">
                                    JPG, PNG, WEBP — Maksimal 5 MB
                                </span>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    className="sr-only"
                                    disabled={busy}
                                    onChange={(e) => {

                                        const file =
                                            e.target.files?.[0];

                                        if (file) {
                                            handleSelectFrontImage(
                                                file
                                            );
                                        }

                                        e.target.value = "";
                                    }}
                                />

                            </label>

                            <p className="text-xs leading-relaxed text-slate-500">
                                Gunakan foto kacamata tampak depan
                                dengan latar belakang polos agar
                                posisi asset sesuai dengan wajah.
                            </p>

                            {/* GENERATE ASSET */}

                            <button
                                type="button"
                                onClick={() =>
                                    void handleGenerateAsset()
                                }
                                disabled={
                                    !frontImage ||
                                    busy
                                }
                                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#186764] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0F4C4A] disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                <Icon
                                    name={
                                        generating
                                            ? "sync"
                                            : "auto_awesome"
                                    }
                                    className={
                                        generating
                                            ? "animate-spin"
                                            : ""
                                    }
                                />

                                {generating
                                    ? "Memproses Asset..."
                                    : generatedAsset
                                        ? "Generate Ulang"
                                        : "Generate Asset"}

                            </button>

                            {/* ERROR GENERATE */}

                            {generateError && (

                                <div
                                    role="alert"
                                    className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700"
                                >

                                    <Icon name="error" />

                                    <span>
                                        {generateError}
                                    </span>

                                </div>

                            )}

                        </div>

                        {/* PREVIEW ASSET */}

                        <div className="space-y-3">

                            <div className="flex items-center justify-between gap-2">

                                <h3 className="text-sm font-semibold">
                                    Preview Asset
                                </h3>

                                {generatedAsset &&
                                    !assetFailed && (

                                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">
                                        Siap disimpan
                                    </span>

                                )}

                                {!generatedAsset &&
                                    storedAssetUrl &&
                                    !removeAsset &&
                                    !assetFailed && (

                                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                                        Tersimpan
                                    </span>

                                )}

                            </div>

                            <div
                                className="flex h-44 items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-4"
                                style={{
                                    backgroundColor: "#ffffff",
                                    backgroundImage:
                                        "conic-gradient(#e2e8f0 25%, transparent 0 50%, #e2e8f0 0 75%, transparent 0)",
                                    backgroundSize: "20px 20px",
                                }}
                            >

                                {generating ? (

                                    <div className="text-center text-[#186764]">

                                        <Icon
                                            name="sync"
                                            className="animate-spin"
                                        />

                                        <p className="mt-2 text-xs font-medium">
                                            Memproses foto di server...
                                        </p>

                                    </div>

                                ) : assetReady ? (

                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        key={previewAssetUrl}
                                        src={previewAssetUrl}
                                        alt="Preview Asset Virtual Try-On"
                                        onError={() =>
                                            setFailedAsset(
                                                previewAssetUrl
                                            )
                                        }
                                        className="h-full w-full object-contain"
                                    />

                                ) : (

                                    <div className="rounded-xl bg-white/90 p-4 text-center text-slate-400">

                                        <Icon name="face" />

                                        <p className="mt-2 text-xs">

                                            {assetFailed
                                                ? "Asset tidak dapat dimuat"
                                                : removeAsset
                                                    ? "Asset akan dilepas"
                                                    : "Preview Asset Virtual Try-On"}

                                        </p>

                                    </div>

                                )}

                            </div>

                            {/* INFORMASI ASSET BARU */}

                            {generatedAsset && (

                                <div className="space-y-3">

                                    <div className="grid grid-cols-2 gap-2">

                                        <div className="rounded-xl bg-slate-50 p-3">

                                            <p className="text-[10px] text-slate-500">
                                                Ukuran File
                                            </p>

                                            <p className="mt-1 text-xs font-semibold">
                                                {(
                                                    generatedAsset.size /
                                                    1024
                                                ).toFixed(1)} KB
                                            </p>

                                        </div>

                                        <div className="rounded-xl bg-slate-50 p-3">

                                            <p className="text-[10px] text-slate-500">
                                                Format
                                            </p>

                                            <p className="mt-1 text-xs font-semibold">
                                                PNG
                                            </p>

                                        </div>

                                    </div>

                                    {assetReady && (

                                        <div className="flex items-start gap-2 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">

                                            <Icon name="check_circle" />

                                            <span>
                                                Asset siap digunakan.
                                                Klik tombol Simpan di
                                                bagian bawah untuk
                                                menghubungkan asset
                                                dengan produk.
                                            </span>

                                        </div>

                                    )}

                                    <button
                                        type="button"
                                        onClick={
                                            handleRemoveGeneratedAsset
                                        }
                                        disabled={busy}
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                    >

                                        <Icon name="delete" />

                                        Batalkan Hasil Generate

                                    </button>

                                </div>

                            )}

                            {/* LEPAS ASSET TERSIMPAN */}

                            {storedAssetUrl &&
                                !generatedAsset &&
                                !removeAsset && (

                                <button
                                    type="button"
                                    onClick={
                                        handleRemoveStoredAsset
                                    }
                                    disabled={busy}
                                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                >

                                    <Icon name="delete" />

                                    Lepas Asset

                                </button>

                            )}

                            {/* BATALKAN PELEPASAN */}

                            {removeAsset && (

                                <button
                                    type="button"
                                    onClick={handleRestoreAsset}
                                    disabled={busy}
                                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                >

                                    <Icon name="undo" />

                                    Batalkan Pelepasan Asset

                                </button>

                            )}

                        </div>

                        {/* COBA VIRTUAL TRY-ON */}

                        {frame &&
                            storedAssetUrl &&
                            !generatedAsset &&
                            !removeAsset &&
                            !assetFailed && (

                            <a
                                href={`/katalog/${encodeURIComponent(frame.id)}/coba`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf3ef] px-4 py-3 text-sm font-semibold text-[#186764] transition hover:bg-[#dcebe5]"
                            >

                                <Icon name="face" />

                                Coba Virtual Try-On

                            </a>

                        )}

                    </section>

                </div>

            </fieldset>

            {/* INFORMASI ERROR */}

            {error && (

                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >

                    <Icon name="error" />

                    <div>

                        <p className="font-semibold">
                            Frame gagal disimpan
                        </p>

                        <p className="mt-1 text-xs">
                            {error}
                        </p>

                    </div>

                </div>

            )}

            {/* TOMBOL SIMPAN */}

            <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>

                <div>

                    <p className="text-xs text-slate-500">
                        Kolom bertanda (*) wajib diisi.
                    </p>

                    {generatedAsset && (

                        <p className="mt-1 text-xs font-medium text-[#186764]">
                            Asset baru akan disimpan bersama produk.
                        </p>

                    )}

                    {removeAsset && (

                        <p className="mt-1 text-xs font-medium text-amber-700">
                            Asset akan dilepas setelah perubahan disimpan.
                        </p>

                    )}

                </div>

                <div className="flex flex-wrap gap-3">

                    <button
                        type="button"
                        className={btn.ghost}
                        onClick={handleClose}
                        disabled={busy}
                    >
                        Batal
                    </button>

                    <button
                        type="submit"
                        disabled={busy}
                        className={btn.primary}
                    >

                        <Icon
                            name={
                                saving
                                    ? "sync"
                                    : "save"
                            }
                            className={
                                saving
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        {saving
                            ? "Menyimpan..."
                            : frame
                                ? "Simpan Perubahan"
                                : "Simpan Frame"}

                    </button>

                </div>

            </div>

        </form>
    );
}
