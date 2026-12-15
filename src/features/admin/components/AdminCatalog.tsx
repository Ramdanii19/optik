
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { getAuthToken } from "@/services/userService";

import {
    fetchAdminFrames,
    updateFrame,
    deleteFrame,
    type AdminFrame,
} from "@/features/catalog/services/frameService";

import {
    btn,
    card,
    input,
    Icon,
    PageHeader,
    Stat,
    Modal,
} from "./AdminUI";

import AdminFrameForm from "./AdminFrameForm";

const rupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
});

type StockFilter = "all" | "available" | "unavailable";
type VisibilityFilter = "all" | "active" | "inactive";
type ViewMode = "grid" | "list";

// ========================================
// FOTO FRAME
// ========================================

function FrameImage({
    src,
    name,
    className = "",
}: {
    src: string;
    name: string;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                <Icon
                    name="eyeglasses"
                    className="!text-[36px]"
                />

                <span className="text-[10px]">
                    Foto belum tersedia
                </span>
            </div>
        );
    }

    return (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
            src={src}
            alt={name}
            loading="lazy"
            onError={() => setFailed(true)}
            className={`h-full w-full object-contain ${className}`}
        />
    );
}

// ========================================
// STATUS STOK
// ========================================

function StockBadge({
    frame,
}: {
    frame: AdminFrame;
}) {
    return (
        <span
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                frame.inStock
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
            }`}
        >
            {frame.inStock
                ? "Tersedia"
                : "Stok Habis"}
        </span>
    );
}

// ========================================
// STATUS PRODUK
// ========================================

function VisibilityBadge({
    frame,
}: {
    frame: AdminFrame;
}) {
    return (
        <span
            className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[10px] font-semibold ${
                frame.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
            }`}
        >
            {frame.isActive
                ? "Produk Aktif"
                : "Disembunyikan"}
        </span>
    );
}

// ========================================
// STATUS ASSET TRY-ON
// ========================================

function AssetBadge({
    frame,
}: {
    frame: AdminFrame;
}) {
    return (
        <span
            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                frame.tryOnAsset
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-700"
            }`}
        >
            {frame.tryOnAsset
                ? "Tersedia"
                : "Belum tersedia"}
        </span>
    );
}

// ========================================
// HALAMAN ADMIN KATALOG
// ========================================

export default function AdminCatalog() {
    const [frames, setFrames] =
        useState<AdminFrame[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    // FILTER

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");

    const [stockFilter, setStockFilter] =
        useState<StockFilter>("all");

    const [visibilityFilter, setVisibilityFilter] =
        useState<VisibilityFilter>("all");

    const [viewMode, setViewMode] =
        useState<ViewMode>("grid");

    // FORM

    const [formOpen, setFormOpen] = useState(false);

    const [editingFrame, setEditingFrame] =
        useState<AdminFrame | undefined>();

    const [detail, setDetail] =
        useState<AdminFrame | null>(null);

    // STATUS TINDAKAN ADMIN

    const [actionLoading, setActionLoading] =
        useState(false);

    const [actionError, setActionError] =
        useState("");

    const [actionSuccess, setActionSuccess] =
        useState("");

    // KONFIRMASI HAPUS

    const [deleteTarget, setDeleteTarget] =
        useState<AdminFrame | null>(null);

    // KONFIRMASI VISIBILITY

    const [visibilityTarget, setVisibilityTarget] =
        useState<AdminFrame | null>(null);

    const busy = loading || actionLoading;

    // ========================================
    // AMBIL DATA KATALOG ADMIN
    // ========================================

    useEffect(() => {
        const controller = new AbortController();

        async function loadFrames() {
            try {
                const token = getAuthToken();

                if (!token) {
                    throw new Error(
                        "Sesi login berakhir. Silakan login kembali."
                    );
                }

                const result = await fetchAdminFrames(
                    token,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setFrames(result);
                setError("");

            } catch (err) {
                if (controller.signal.aborted) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Gagal mengambil data katalog admin."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void loadFrames();

        return () => controller.abort();

    }, [reloadKey]);

    // ========================================
    // REFRESH DATA
    // ========================================

    function refreshFrames() {
        setLoading(true);
        setError("");
        setReloadKey((previous) => previous + 1);
    }

    // ========================================
    // FILTER KATEGORI
    // ========================================

    const categoryOptions = useMemo(
        () =>
            Array.from(
                new Set(
                    frames.map((frame) => frame.category)
                )
            ).sort(),
        [frames]
    );

    // ========================================
    // FILTER PRODUK
    // ========================================

    const filteredFrames = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return frames.filter((frame) => {
            const matchesSearch = [
                frame.name,
                frame.description,
                frame.category,
                frame.material,
                frame.color ?? "",
                frame.size,
            ]
                .join(" ")
                .toLowerCase()
                .includes(keyword);

            const matchesCategory =
                category === "all" ||
                frame.category === category;

            const matchesStock =
                stockFilter === "all" ||
                (
                    stockFilter === "available" &&
                    frame.inStock === true
                ) ||
                (
                    stockFilter === "unavailable" &&
                    frame.inStock === false
                );

            const matchesVisibility =
                visibilityFilter === "all" ||
                (
                    visibilityFilter === "active" &&
                    frame.isActive === true
                ) ||
                (
                    visibilityFilter === "inactive" &&
                    frame.isActive === false
                );

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStock &&
                matchesVisibility
            );
        });

    }, [
        frames,
        search,
        category,
        stockFilter,
        visibilityFilter,
    ]);

    // ========================================
    // STATISTIK
    // ========================================

    const availableFrames = frames.filter(
        (frame) => frame.inStock === true
    ).length;

    const unavailableFrames = frames.filter(
        (frame) => frame.inStock === false
    ).length;

    const tryOnReadyFrames = frames.filter(
        (frame) => Boolean(frame.tryOnAsset)
    ).length;

    const activeFrames = frames.filter(
        (frame) => frame.isActive === true
    ).length;

    const inactiveFrames = frames.filter(
        (frame) => frame.isActive === false
    ).length;

    // ========================================
    // FORM TAMBAH FRAME
    // ========================================

    function openAddForm() {
        if (busy) return;

        setActionError("");
        setActionSuccess("");
        setEditingFrame(undefined);
        setFormOpen(true);
    }

    // ========================================
    // FORM EDIT FRAME
    // ========================================

    function openEditForm(frame: AdminFrame) {
        if (busy) return;

        setActionError("");
        setActionSuccess("");
        setDetail(null);
        setEditingFrame(frame);
        setFormOpen(true);
    }

    function closeForm() {
        setFormOpen(false);
        setEditingFrame(undefined);
    }

    function handleSaved() {
        const message = editingFrame
            ? "Perubahan frame berhasil disimpan."
            : "Frame baru berhasil ditambahkan.";

        closeForm();
        setActionSuccess(message);
        refreshFrames();
    }

    // ========================================
    // RESET FILTER
    // ========================================

    function resetFilters() {
        setSearch("");
        setCategory("all");
        setStockFilter("all");
        setVisibilityFilter("all");
    }

    // ========================================
    // KONFIRMASI HAPUS FRAME
    // ========================================

    function openDeleteConfirmation(frame: AdminFrame) {
        if (busy) return;

        setDetail(null);
        setActionError("");
        setActionSuccess("");
        setDeleteTarget(frame);
    }

    // ========================================
    // HAPUS FRAME MELALUI BACKEND
    // ========================================

    async function handleDeleteFrame() {
        if (!deleteTarget || busy) return;

        const target = deleteTarget;

        setActionError("");
        setActionSuccess("");

        const token = getAuthToken();

        if (!token) {
            setActionError(
                "Sesi login berakhir. Silakan login kembali."
            );
            return;
        }

        setActionLoading(true);

        try {
            await deleteFrame(target.id, token);

            setDeleteTarget(null);

            setActionSuccess(
                `${target.name} berhasil dihapus.`
            );

            refreshFrames();

        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : "Gagal menghapus frame."
            );

        } finally {
            setActionLoading(false);
        }
    }

    // ========================================
    // KONFIRMASI STATUS PRODUK
    // ========================================

    function openVisibilityConfirmation(
        frame: AdminFrame
    ) {
        if (busy) return;

        setDetail(null);
        setActionError("");
        setActionSuccess("");
        setVisibilityTarget(frame);
    }

    // ========================================
    // TAMPILKAN / SEMBUNYIKAN PRODUK
    // ========================================

    async function handleToggleVisibility() {
        if (!visibilityTarget || busy) return;

        const target = visibilityTarget;
        const nextStatus = !target.isActive;

        setActionError("");
        setActionSuccess("");

        const token = getAuthToken();

        if (!token) {
            setActionError(
                "Sesi login berakhir. Silakan login kembali."
            );
            return;
        }

        setActionLoading(true);

        try {
            await updateFrame(
                target.id,
                {
                    isActive: nextStatus,
                },
                token
            );

            setVisibilityTarget(null);

            setActionSuccess(
                nextStatus
                    ? `${target.name} berhasil ditampilkan di katalog.`
                    : `${target.name} berhasil disembunyikan dari katalog.`
            );

            refreshFrames();

        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : "Gagal mengubah status produk."
            );

        } finally {
            setActionLoading(false);
        }
    }

    // ========================================
    // FORM TAMBAH / EDIT
    // ========================================

    if (formOpen) {
        return (
            <AdminFrameForm
                key={editingFrame?.id ?? "new"}
                frame={editingFrame}
                onClose={closeForm}
                onSaved={handleSaved}
                getToken={getAuthToken}
            />
        );
    }

    // ========================================
    // HALAMAN KATALOG
    // ========================================

    return (
        <div className="space-y-6">

            {/* HEADER */}

            <PageHeader
                title="Katalog Frame"
                desc="Kelola koleksi, spesifikasi, dan ketersediaan frame kacamata."
            >
                <button
                    type="button"
                    onClick={refreshFrames}
                    disabled={busy}
                    className={btn.ghost}
                >
                    <Icon
                        name="refresh"
                        className={
                            loading
                                ? "animate-spin"
                                : ""
                        }
                    />

                    Refresh
                </button>

                <button
                    type="button"
                    onClick={openAddForm}
                    disabled={busy}
                    className={btn.primary}
                >
                    <Icon name="add" />

                    Tambah Frame
                </button>

            </PageHeader>

            {/* NOTIFIKASI SUKSES */}

            {actionSuccess && (

                <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
                >
                    <Icon name="check_circle" />

                    <div className="flex-1">
                        {actionSuccess}
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            setActionSuccess("")
                        }
                        aria-label="Tutup notifikasi"
                        className="cursor-pointer"
                    >
                        <Icon name="close" />
                    </button>
                </div>

            )}

            {/* NOTIFIKASI ERROR */}

            {actionError &&
                !deleteTarget &&
                !visibilityTarget && (

                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    <Icon name="error" />

                    <div className="flex-1">
                        {actionError}
                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            setActionError("")
                        }
                        aria-label="Tutup pesan error"
                        className="cursor-pointer"
                    >
                        <Icon name="close" />
                    </button>
                </div>

            )}

            {/* BANNER */}

            <section className="relative overflow-hidden rounded-3xl bg-[#072f2e] p-6 text-white sm:p-8">

                <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full border-[45px] border-white/5" />

                <div className="pointer-events-none absolute -bottom-32 right-20 h-64 w-64 rounded-full border-[35px] border-white/5" />

                <div className="relative flex items-center justify-between gap-6">

                    <div>

                        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#e9c778]">

                            <Icon name="inventory_2" />

                            PRODUCT MANAGEMENT

                        </div>

                        <h2 className="text-xl font-bold sm:text-2xl">
                            Kelola koleksi terbaik Optik ABC.
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/65">
                            Atur informasi produk, foto,
                            spesifikasi frame, dan persiapkan
                            asset untuk pengalaman mencoba
                            kacamata secara virtual.
                        </p>

                        <button
                            type="button"
                            onClick={openAddForm}
                            disabled={busy}
                            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#c99738] px-5 py-2.5 text-sm font-bold text-[#072f2e] transition hover:bg-[#dfad4e] disabled:opacity-50"
                        >
                            <Icon name="add" />

                            Tambah Koleksi
                        </button>

                    </div>

                    <div className="hidden shrink-0 md:flex md:items-center md:justify-center">

                        <Image
                            src="/logo/logo.png"
                            alt="Logo Optik ABC"
                            width={220}
                            height={160}
                            className="h-40 w-56 object-contain drop-shadow-lg"
                        />

                    </div>

                </div>

            </section>

            {/* STATISTIK */}

            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">

                <Stat
                    label="Total Frame"
                    value={
                        loading || error
                            ? "—"
                            : frames.length
                    }
                    icon="eyeglasses"
                />

                <Stat
                    label="Stok Tersedia"
                    value={
                        loading || error
                            ? "—"
                            : availableFrames
                    }
                    icon="inventory"
                />

                <Stat
                    label="Stok Habis"
                    value={
                        loading || error
                            ? "—"
                            : unavailableFrames
                    }
                    icon="inventory_2"
                />

                <Stat
                    label="Asset Try-On"
                    value={
                        loading || error
                            ? "—"
                            : `${tryOnReadyFrames}/${frames.length}`
                    }
                    icon="face"
                />

            </div>

            {/* STATUS KATALOG */}

            {!loading && !error && (

                <div className="flex flex-wrap items-center gap-3">

                    <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700">

                        <Icon name="visibility" />

                        {activeFrames} Produk Aktif

                    </span>

                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">

                        <Icon name="visibility_off" />

                        {inactiveFrames} Disembunyikan

                    </span>

                </div>

            )}

            {/* SEARCH DAN FILTER */}

            <section className={card}>

                <div className="flex flex-wrap items-center gap-3">

                    {/* PENCARIAN */}

                    <div className="relative min-w-0 flex-1 basis-64">

                        <Icon
                            name="search"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            className={`${input} pl-10`}
                            aria-label="Cari frame"
                            value={search}
                            onChange={(e) =>
                                setSearch(e.target.value)
                            }
                            placeholder="Cari nama, material, warna frame..."
                        />

                    </div>

                    {/* FILTER KATEGORI */}

                    <select
                        aria-label="Filter kategori"
                        className={`${input} sm:w-auto`}
                        value={category}
                        onChange={(e) =>
                            setCategory(e.target.value)
                        }
                    >

                        <option value="all">
                            Semua Kategori
                        </option>

                        {categoryOptions.map((item) => (

                            <option
                                key={item}
                                value={item}
                            >
                                {item}
                            </option>

                        ))}

                    </select>

                    {/* FILTER STOK */}

                    <select
                        aria-label="Filter ketersediaan"
                        className={`${input} sm:w-auto`}
                        value={stockFilter}
                        onChange={(e) =>
                            setStockFilter(
                                e.target.value as StockFilter
                            )
                        }
                    >

                        <option value="all">
                            Semua Stok
                        </option>

                        <option value="available">
                            Tersedia
                        </option>

                        <option value="unavailable">
                            Stok Habis
                        </option>

                    </select>

                    {/* FILTER STATUS PRODUK */}

                    <select
                        aria-label="Filter status produk"
                        className={`${input} sm:w-auto`}
                        value={visibilityFilter}
                        onChange={(e) =>
                            setVisibilityFilter(
                                e.target.value as VisibilityFilter
                            )
                        }
                    >

                        <option value="all">
                            Semua Status
                        </option>

                        <option value="active">
                            Produk Aktif
                        </option>

                        <option value="inactive">
                            Disembunyikan
                        </option>

                    </select>

                    {/* GRID / LIST */}

                    <div className="flex rounded-xl bg-slate-100 p-1">

                        <button
                            type="button"
                            title="Tampilan grid"
                            aria-label="Tampilan grid"
                            aria-pressed={viewMode === "grid"}
                            onClick={() =>
                                setViewMode("grid")
                            }
                            className={`cursor-pointer rounded-lg p-2 ${
                                viewMode === "grid"
                                    ? "bg-white text-[#186764] shadow-sm"
                                    : "text-slate-400"
                            }`}
                        >
                            <Icon name="grid_view" />
                        </button>

                        <button
                            type="button"
                            title="Tampilan tabel"
                            aria-label="Tampilan tabel"
                            aria-pressed={viewMode === "list"}
                            onClick={() =>
                                setViewMode("list")
                            }
                            className={`cursor-pointer rounded-lg p-2 ${
                                viewMode === "list"
                                    ? "bg-white text-[#186764] shadow-sm"
                                    : "text-slate-400"
                            }`}
                        >
                            <Icon name="view_list" />
                        </button>

                    </div>

                </div>

                <div className="mt-4 flex items-center justify-between gap-3">

                    <p className="text-xs text-slate-500">

                        {loading
                            ? "Memuat data katalog..."
                            : error
                                ? "Data katalog belum tersedia"
                                : `Menampilkan ${filteredFrames.length} dari ${frames.length} frame`}

                    </p>

                    {(
                        search ||
                        category !== "all" ||
                        stockFilter !== "all" ||
                        visibilityFilter !== "all"
                    ) && (

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="cursor-pointer text-xs font-semibold text-[#186764] hover:underline"
                        >
                            Reset Filter
                        </button>

                    )}

                </div>

            </section>

            {/* LOADING */}

            {loading ? (

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

                    {Array.from({
                        length: 6,
                    }).map((_, index) => (

                        <div
                            key={index}
                            className={card}
                        >

                            <div className="aspect-[4/3] animate-pulse rounded-xl bg-slate-100" />

                            <div className="mt-4 h-5 w-3/4 animate-pulse rounded bg-slate-100" />

                            <div className="mt-3 h-4 w-1/2 animate-pulse rounded bg-slate-100" />

                            <div className="mt-5 h-9 animate-pulse rounded-full bg-slate-100" />

                        </div>

                    ))}

                </div>

            ) : error ? (

                /* ERROR */

                <div className={`${card} py-14 text-center`}>

                    <Icon
                        name="cloud_off"
                        className="!text-[48px] text-amber-600"
                    />

                    <h2 className="mt-3 font-bold">
                        Katalog Tidak Dapat Dimuat
                    </h2>

                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={refreshFrames}
                        className={`${btn.primary} mt-5`}
                    >
                        <Icon name="refresh" />

                        Coba Lagi
                    </button>

                </div>

            ) : filteredFrames.length === 0 ? (

                /* EMPTY STATE */

                <div className={`${card} py-16 text-center`}>

                    <Icon
                        name="search_off"
                        className="!text-[48px] text-slate-300"
                    />

                    <h2 className="mt-3 font-bold">

                        {frames.length === 0
                            ? "Belum Ada Frame"
                            : "Frame Tidak Ditemukan"}

                    </h2>

                    <p className="mt-2 text-sm text-slate-500">

                        {frames.length === 0
                            ? "Tambahkan koleksi frame pertama Anda."
                            : "Belum ada produk yang sesuai dengan pencarian."}

                    </p>

                    <button
                        type="button"
                        onClick={
                            frames.length === 0
                                ? openAddForm
                                : resetFilters
                        }
                        className={`${btn.ghost} mt-4`}
                    >

                        {frames.length === 0
                            ? "Tambah Frame"
                            : "Reset Filter"}

                    </button>

                </div>

            ) : viewMode === "grid" ? (

                /* ========================================
                   GRID PRODUK
                ======================================== */

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

                    {filteredFrames.map((frame) => (

                        <article
                            key={frame.id}
                            className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:border-[#186764]/30 hover:shadow-md"
                        >

                            {/* FOTO FRAME */}

                            <div className="relative m-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[#edf4f1] p-4">

                                <FrameImage
                                    key={`${frame.id}-${frame.image}`}
                                    src={frame.image}
                                    name={frame.name}
                                    className="mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                                />

                                {/* BADGE STOK */}

                                <span
                                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold shadow-sm ${
                                        frame.inStock
                                            ? "bg-white text-emerald-700"
                                            : "bg-red-50 text-red-600"
                                    }`}
                                >

                                    {frame.inStock
                                        ? "Tersedia"
                                        : "Stok Habis"}

                                </span>

                                {/* BADGE DISEMBUNYIKAN */}

                                {!frame.isActive && (

                                    <span className="absolute right-3 top-3 rounded-full bg-slate-700 px-2.5 py-1 text-[10px] font-semibold text-white">

                                        Tersembunyi

                                    </span>

                                )}

                            </div>

                            {/* INFORMASI PRODUK */}

                            <div className="flex flex-1 flex-col px-4 pb-4">

                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#186764]">
                                    {frame.category}
                                </span>

                                <h3 className="mt-1 truncate text-base font-bold">
                                    {frame.name}
                                </h3>

                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">
                                    {frame.description}
                                </p>

                                {/* MATERIAL DAN UKURAN */}

                                <div className="mt-3 flex flex-wrap gap-2">

                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
                                        {frame.material}
                                    </span>

                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
                                        {frame.size}
                                    </span>

                                </div>

                                {/* HARGA */}

                                <div className="mt-4 text-lg font-bold text-[#072f2e]">
                                    {rupiah.format(frame.price)}
                                </div>

                                {/* JUMLAH STOK */}

                                <div className="mt-2 flex flex-wrap items-center gap-2">

                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">

                                        Stok: {frame.stock ?? "—"}

                                    </span>

                                    <VisibilityBadge
                                        frame={frame}
                                    />

                                </div>

                                {/* ASSET LIVE TRY-ON */}

                                <div
                                    className={`my-4 flex items-center gap-2 rounded-xl p-2.5 ${
                                        frame.tryOnAsset
                                            ? "bg-emerald-50"
                                            : "bg-amber-50"
                                    }`}
                                >

                                    <Icon
                                        name="face"
                                        className={
                                            frame.tryOnAsset
                                                ? "text-emerald-600"
                                                : "text-amber-600"
                                        }
                                    />

                                    <div className="min-w-0 flex-1">

                                        <p className="text-[11px] font-semibold">
                                            Asset Live Try-On
                                        </p>

                                        <p
                                            className={`text-[10px] ${
                                                frame.tryOnAsset
                                                    ? "text-emerald-700"
                                                    : "text-amber-700"
                                            }`}
                                        >

                                            {frame.tryOnAsset
                                                ? "Asset tersedia"
                                                : "Asset belum tersedia"}

                                        </p>

                                    </div>

                                    {frame.tryOnAsset &&
                                        frame.isActive && (

                                        <Link
                                            href={`/katalog/${encodeURIComponent(frame.id)}/coba`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-[#186764] shadow-sm hover:bg-emerald-100"
                                        >
                                            Coba
                                        </Link>

                                    )}

                                </div>

                                {/* TOMBOL AKSI */}

                                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">

                                    {/* EDIT */}

                                    <button
                                        type="button"
                                        disabled={busy}
                                        onClick={() =>
                                            openEditForm(frame)
                                        }
                                        className={`${btn.primary} flex-1`}
                                    >
                                        <Icon name="edit" />

                                        Edit
                                    </button>

                                    {/* DETAIL */}

                                    <button
                                        type="button"
                                        title="Lihat detail"
                                        aria-label={`Lihat detail ${frame.name}`}
                                        disabled={busy}
                                        onClick={() =>
                                            setDetail(frame)
                                        }
                                        className={btn.ghost}
                                    >
                                        <Icon name="info" />
                                    </button>

                                    {/* VISIBILITY */}

                                    <button
                                        type="button"
                                        disabled={busy}
                                        title={
                                            frame.isActive
                                                ? "Sembunyikan produk"
                                                : "Tampilkan produk"
                                        }
                                        aria-label={
                                            frame.isActive
                                                ? `Sembunyikan ${frame.name}`
                                                : `Tampilkan ${frame.name}`
                                        }
                                        onClick={() =>
                                            openVisibilityConfirmation(
                                                frame
                                            )
                                        }
                                        className={btn.ghost}
                                    >

                                        <Icon
                                            name={
                                                frame.isActive
                                                    ? "visibility_off"
                                                    : "visibility"
                                            }
                                        />

                                    </button>

                                    {/* HAPUS */}

                                    <button
                                        type="button"
                                        disabled={busy}
                                        title="Hapus frame"
                                        aria-label={`Hapus ${frame.name}`}
                                        onClick={() =>
                                            openDeleteConfirmation(
                                                frame
                                            )
                                        }
                                        className={btn.danger}
                                    >
                                        <Icon name="delete" />
                                    </button>

                                </div>

                            </div>

                        </article>

                    ))}

                </div>

            ) : (

                /* ========================================
                   TAMPILAN TABEL
                ======================================== */

                <section className={`${card} overflow-x-auto`}>

                    <table className="w-full min-w-[1000px] text-left text-sm">

                        <thead>

                            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">

                                <th className="p-3">
                                    Produk
                                </th>

                                <th className="p-3">
                                    Kategori
                                </th>

                                <th className="p-3">
                                    Harga
                                </th>

                                <th className="p-3">
                                    Stok
                                </th>

                                <th className="p-3">
                                    Status
                                </th>

                                <th className="p-3">
                                    Asset Try-On
                                </th>

                                <th className="p-3">
                                    Aksi
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            {filteredFrames.map((frame) => (

                                <tr
                                    key={frame.id}
                                    className="border-b border-slate-100 hover:bg-slate-50"
                                >

                                    {/* PRODUK */}

                                    <td className="p-3">

                                        <div className="flex items-center gap-3">

                                            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#edf4f1] p-1">

                                                <FrameImage
                                                    key={`${frame.id}-${frame.image}`}
                                                    src={frame.image}
                                                    name={frame.name}
                                                />

                                            </div>

                                            <div>

                                                <p className="font-semibold">
                                                    {frame.name}
                                                </p>

                                                <p className="text-xs text-slate-500">

                                                    {frame.material} · {frame.size}

                                                </p>

                                            </div>

                                        </div>

                                    </td>

                                    {/* KATEGORI */}

                                    <td className="p-3 text-xs">
                                        {frame.category}
                                    </td>

                                    {/* HARGA */}

                                    <td className="whitespace-nowrap p-3 font-semibold">
                                        {rupiah.format(frame.price)}
                                    </td>

                                    {/* STOK */}

                                    <td className="p-3">

                                        <StockBadge
                                            frame={frame}
                                        />

                                        <p className="mt-2 text-xs text-slate-500">

                                            Jumlah: {frame.stock ?? "—"}

                                        </p>

                                    </td>

                                    {/* STATUS */}

                                    <td className="p-3">

                                        <VisibilityBadge
                                            frame={frame}
                                        />

                                    </td>

                                    {/* ASSET */}

                                    <td className="p-3">

                                        <AssetBadge
                                            frame={frame}
                                        />

                                        {frame.tryOnAsset &&
                                            frame.isActive && (

                                            <Link
                                                href={`/katalog/${encodeURIComponent(frame.id)}/coba`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-2 block text-xs font-semibold text-[#186764] hover:underline"
                                            >
                                                Coba Virtual
                                            </Link>

                                        )}

                                    </td>

                                    {/* AKSI */}

                                    <td className="p-3">

                                        <div className="flex items-center gap-2">

                                            <button
                                                type="button"
                                                title="Edit"
                                                aria-label={`Edit ${frame.name}`}
                                                disabled={busy}
                                                onClick={() =>
                                                    openEditForm(
                                                        frame
                                                    )
                                                }
                                                className={btn.ghost}
                                            >
                                                <Icon name="edit" />
                                            </button>

                                            <button
                                                type="button"
                                                title="Detail"
                                                aria-label={`Detail ${frame.name}`}
                                                disabled={busy}
                                                onClick={() =>
                                                    setDetail(frame)
                                                }
                                                className={btn.ghost}
                                            >
                                                <Icon name="info" />
                                            </button>

                                            <button
                                                type="button"
                                                disabled={busy}
                                                title={
                                                    frame.isActive
                                                        ? "Sembunyikan produk"
                                                        : "Tampilkan produk"
                                                }
                                                aria-label={
                                                    frame.isActive
                                                        ? `Sembunyikan ${frame.name}`
                                                        : `Tampilkan ${frame.name}`
                                                }
                                                onClick={() =>
                                                    openVisibilityConfirmation(
                                                        frame
                                                    )
                                                }
                                                className={btn.ghost}
                                            >

                                                <Icon
                                                    name={
                                                        frame.isActive
                                                            ? "visibility_off"
                                                            : "visibility"
                                                    }
                                                />

                                            </button>

                                            <button
                                                type="button"
                                                disabled={busy}
                                                title="Hapus frame"
                                                aria-label={`Hapus ${frame.name}`}
                                                onClick={() =>
                                                    openDeleteConfirmation(
                                                        frame
                                                    )
                                                }
                                                className={btn.danger}
                                            >
                                                <Icon name="delete" />
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </section>

            )}

            {/* ========================================
                MODAL DETAIL FRAME
            ======================================== */}

            {detail && (

                <Modal
                    title="Detail Frame"
                    onClose={() =>
                        setDetail(null)
                    }
                >

                    {/* FOTO PRODUK */}

                    <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-[#edf4f1] p-4">

                        <FrameImage
                            key={`${detail.id}-${detail.image}`}
                            src={detail.image}
                            name={detail.name}
                            className="mix-blend-multiply"
                        />

                    </div>

                    {/* INFORMASI PRODUK */}

                    <div>

                        <p className="text-xs font-bold uppercase text-[#186764]">
                            {detail.category}
                        </p>

                        <h2 className="mt-1 text-xl font-bold">
                            {detail.name}
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            {detail.description}
                        </p>

                        <p className="mt-3 text-xl font-bold text-[#186764]">
                            {rupiah.format(detail.price)}
                        </p>

                    </div>

                    {/* SPESIFIKASI */}

                    <div className="grid grid-cols-2 gap-3">

                        {[
                            [
                                "Material",
                                detail.material,
                            ],
                            [
                                "Ukuran",
                                detail.size,
                            ],
                            [
                                "Warna",
                                detail.color ?? "—",
                            ],
                            [
                                "Bentuk",
                                detail.shape ?? "—",
                            ],
                            [
                                "Berat",
                                detail.weight ?? "—",
                            ],
                            [
                                "Style",
                                detail.style ?? "—",
                            ],
                            [
                                "Jumlah Stok",
                                detail.stock ?? "—",
                            ],
                            [
                                "Ketersediaan",
                                detail.inStock
                                    ? "Tersedia"
                                    : "Stok Habis",
                            ],
                            [
                                "Status Produk",
                                detail.isActive
                                    ? "Aktif"
                                    : "Disembunyikan",
                            ],
                            [
                                "Asset Virtual Try-On",
                                detail.tryOnAsset
                                    ? "Tersedia"
                                    : "Belum tersedia",
                            ],
                            [
                                "Bentuk Wajah",
                                detail.faceShapes.join(", "),
                            ],
                        ].map(([label, value]) => (

                            <div
                                key={label}
                                className="rounded-xl bg-slate-50 p-3"
                            >

                                <p className="text-xs text-slate-500">
                                    {label}
                                </p>

                                <p className="mt-1 text-sm font-semibold">
                                    {value}
                                </p>

                            </div>

                        ))}

                    </div>

                    {/* GALERI PRODUK */}

                    {detail.gallery &&
                        detail.gallery.length > 0 && (

                        <div>

                            <p className="mb-2 text-sm font-bold">
                                Galeri Produk
                            </p>

                            <div className="grid grid-cols-3 gap-2">

                                {detail.gallery.map(
                                    (photo, index) => (

                                        <div
                                            key={`${photo.src}-${index}`}
                                        >

                                            <div className="aspect-square overflow-hidden rounded-xl bg-slate-50">

                                                <FrameImage
                                                    key={photo.src}
                                                    src={photo.src}
                                                    name={photo.label}
                                                />

                                            </div>

                                            <p className="mt-1 text-center text-[10px] text-slate-500">
                                                {photo.label}
                                            </p>

                                        </div>

                                    )
                                )}

                            </div>

                        </div>

                    )}

                    {/* PREVIEW ASSET */}

                    <div>

                        <div className="mb-3 flex items-center justify-between gap-2">

                            <p className="text-sm font-bold">
                                Asset Virtual Try-On
                            </p>

                            <AssetBadge
                                frame={detail}
                            />

                        </div>

                        {detail.tryOnAsset ? (

                            <div
                                className="flex h-40 items-center justify-center overflow-hidden rounded-xl border border-slate-200 p-4"
                                style={{
                                    backgroundColor: "#ffffff",
                                    backgroundImage:
                                        "conic-gradient(#e2e8f0 25%, transparent 0 50%, #e2e8f0 0 75%, transparent 0)",
                                    backgroundSize:
                                        "20px 20px",
                                }}
                            >

                                <FrameImage
                                    key={detail.tryOnAsset}
                                    src={detail.tryOnAsset}
                                    name={`Asset ${detail.name}`}
                                />

                            </div>

                        ) : (

                            <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-xs text-amber-700">

                                <Icon name="info" />

                                <p>
                                    Asset belum tersedia.
                                    Buka Edit Frame untuk
                                    mengupload foto tampak
                                    depan dan membuat asset.
                                </p>

                            </div>

                        )}

                    </div>

                    {/* AKSI DETAIL */}

                    <div className="flex flex-wrap gap-2">

                        <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                                openEditForm(detail)
                            }
                            className={`${btn.primary} flex-1`}
                        >

                            <Icon name="edit" />

                            Edit Frame

                        </button>

                        {detail.isActive && (

                            <Link
                                href={`/katalog/${encodeURIComponent(detail.id)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={btn.ghost}
                            >

                                <Icon name="open_in_new" />

                                Lihat Katalog

                            </Link>

                        )}

                    </div>

                    {detail.tryOnAsset &&
                        detail.isActive && (

                        <Link
                            href={`/katalog/${encodeURIComponent(detail.id)}/coba`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#eaf3ef] px-4 py-3 text-sm font-semibold text-[#186764] transition hover:bg-[#dcebe5]"
                        >

                            <Icon name="face" />

                            Coba Virtual Try-On

                        </Link>

                    )}

                </Modal>

            )}

            {/* ========================================
                MODAL KONFIRMASI HAPUS
            ======================================== */}

            {deleteTarget && (

                <Modal
                    title="Hapus Frame"
                    onClose={() => {
                        if (actionLoading) return;

                        setDeleteTarget(null);
                        setActionError("");
                    }}
                >

                    <div className="flex flex-col items-center py-4 text-center">

                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">

                            <Icon
                                name="delete"
                                className="!text-[32px]"
                            />

                        </div>

                        <h3 className="text-lg font-bold text-slate-800">
                            Hapus produk ini?
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">

                            Apakah Anda yakin ingin menghapus{" "}

                            <strong className="text-slate-700">
                                {deleteTarget.name}
                            </strong>

                            {" "}dari katalog?

                        </p>

                        <p className="mt-2 text-xs text-red-600">
                            Tindakan penghapusan dapat
                            bersifat permanen.
                        </p>

                    </div>

                    {/* ERROR HAPUS */}

                    {actionError && (

                        <div
                            role="alert"
                            className="rounded-xl bg-red-50 p-3 text-xs text-red-700"
                        >
                            {actionError}
                        </div>

                    )}

                    <div className="flex gap-3">

                        <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => {
                                setDeleteTarget(null);
                                setActionError("");
                            }}
                            className={`${btn.ghost} flex-1`}
                        >
                            Batal
                        </button>

                        <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() =>
                                void handleDeleteFrame()
                            }
                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                        >

                            <Icon
                                name={
                                    actionLoading
                                        ? "sync"
                                        : "delete"
                                }
                                className={
                                    actionLoading
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                            {actionLoading
                                ? "Menghapus..."
                                : "Hapus Frame"}

                        </button>

                    </div>

                </Modal>

            )}

            {/* ========================================
                MODAL STATUS PRODUK
            ======================================== */}

            {visibilityTarget && (

                <Modal
                    title={
                        visibilityTarget.isActive
                            ? "Sembunyikan Produk"
                            : "Tampilkan Produk"
                    }
                    onClose={() => {
                        if (actionLoading) return;

                        setVisibilityTarget(null);
                        setActionError("");
                    }}
                >

                    <div className="flex flex-col items-center py-4 text-center">

                        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#eaf3ef] text-[#186764]">

                            <Icon
                                name={
                                    visibilityTarget.isActive
                                        ? "visibility_off"
                                        : "visibility"
                                }
                                className="!text-[32px]"
                            />

                        </div>

                        <h3 className="text-lg font-bold text-slate-800">

                            {visibilityTarget.isActive
                                ? "Sembunyikan produk ini?"
                                : "Tampilkan produk ini?"}

                        </h3>

                        <p className="mt-2 text-sm text-slate-500">

                            <strong className="text-slate-700">
                                {visibilityTarget.name}
                            </strong>

                            {" "}

                            {visibilityTarget.isActive
                                ? "tidak akan ditampilkan di katalog pelanggan, tetapi tetap tersedia dalam pengelolaan admin."
                                : "akan ditampilkan kembali di katalog pelanggan."}

                        </p>

                    </div>

                    {/* ERROR VISIBILITY */}

                    {actionError && (

                        <div
                            role="alert"
                            className="rounded-xl bg-red-50 p-3 text-xs text-red-700"
                        >
                            {actionError}
                        </div>

                    )}

                    <div className="flex gap-3">

                        <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => {
                                setVisibilityTarget(null);
                                setActionError("");
                            }}
                            className={`${btn.ghost} flex-1`}
                        >
                            Batal
                        </button>

                        <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() =>
                                void handleToggleVisibility()
                            }
                            className={`${btn.primary} flex-1`}
                        >

                            <Icon
                                name={
                                    actionLoading
                                        ? "sync"
                                        : visibilityTarget.isActive
                                            ? "visibility_off"
                                            : "visibility"
                                }
                                className={
                                    actionLoading
                                        ? "animate-spin"
                                        : ""
                                }
                            />

                            {actionLoading
                                ? "Memproses..."
                                : visibilityTarget.isActive
                                    ? "Sembunyikan"
                                    : "Tampilkan"}

                        </button>

                    </div>

                </Modal>

            )}

        </div>
    );
}
