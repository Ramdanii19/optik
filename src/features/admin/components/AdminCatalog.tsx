"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

import type { Frame } from "@/features/catalog/data/frames";
import { getAuthToken } from "@/services/userService";
import { fetchFrames } from "@/features/catalog/services/frameService";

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

type ViewMode = "grid" | "list";

export default function AdminCatalog() {
    const [frames, setFrames] = useState<Frame[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("all");

    const [stockFilter, setStockFilter] =
        useState<StockFilter>("all");

    const [viewMode, setViewMode] =
        useState<ViewMode>("grid");

    const [formOpen, setFormOpen] = useState(false);

    const [editingFrame, setEditingFrame] =
        useState<Frame | undefined>();

    const [detail, setDetail] = useState<Frame | null>(null);

    // ========================================
    // MENGAMBIL DATA FRAME DARI BACKEND
    // ========================================

    useEffect(() => {
        const controller = new AbortController();

        async function loadFrames() {
            try {
                const result = await fetchFrames(controller.signal);

                if (controller.signal.aborted) return;

                setFrames(result);
                setError("");
            } catch (error) {
                if (controller.signal.aborted) return;

                setError(
                    error instanceof Error
                        ? error.message
                        : "Gagal mengambil data katalog."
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

    function refreshFrames() {
        setLoading(true);
        setError("");
        setReloadKey((previous) => previous + 1);
    }

    // ========================================
    // FILTER KATALOG
    // ========================================

    const categoryOptions = useMemo(
        () =>
            Array.from(
                new Set(frames.map((frame) => frame.category))
            ).sort(),
        [frames]
    );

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
                (stockFilter === "available" &&
                    frame.inStock === true) ||
                (stockFilter === "unavailable" &&
                    frame.inStock === false);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStock
            );
        });
    }, [frames, search, category, stockFilter]);

    const availableFrames = frames.filter(
        (frame) => frame.inStock === true
    ).length;

    const unavailableFrames = frames.filter(
        (frame) => frame.inStock === false
    ).length;

    const tryOnReadyFrames = frames.filter(
        (frame) => Boolean(frame.tryOnAsset)
    ).length;

    function openAddForm() {
        setEditingFrame(undefined);
        setFormOpen(true);
    }

    function openEditForm(frame: Frame) {
        setDetail(null);
        setEditingFrame(frame);
        setFormOpen(true);
    }

    function closeForm() {
        setFormOpen(false);
        setEditingFrame(undefined);
    }

    function resetFilters() {
        setSearch("");
        setCategory("all");
        setStockFilter("all");
    }

    // ========================================
    // FORM TAMBAH / EDIT FRAME
    // ========================================

    if (formOpen) {
        return (
            <AdminFrameForm
                key={editingFrame?.id ?? "new"}
                frame={editingFrame}
                onClose={closeForm}
                getToken={getAuthToken}
                onSaved={() => { closeForm(); refreshFrames(); }}
            />
        );
    }

    // ========================================
    // HALAMAN KATALOG
    // ========================================

    return (
        <div className="space-y-6">
            <PageHeader
                title="Katalog Frame"
                desc="Kelola koleksi, spesifikasi, dan ketersediaan frame kacamata."
            >
                <button
                    type="button"
                    onClick={refreshFrames}
                    disabled={loading}
                    className={btn.ghost}
                >
                    <Icon
                        name="refresh"
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>

                <button
                    type="button"
                    onClick={openAddForm}
                    className={btn.primary}
                >
                    <Icon name="add" />
                    Tambah Frame
                </button>
            </PageHeader>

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
                            Atur informasi produk, foto, spesifikasi frame,
                            dan persiapkan asset untuk pengalaman mencoba
                            kacamata secara virtual.
                        </p>

                        <button
                            type="button"
                            onClick={openAddForm}
                            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#c99738] px-5 py-2.5 text-sm font-bold text-[#072f2e] transition hover:bg-[#dfad4e]"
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
                    value={loading || error ? "—" : frames.length}
                    icon="eyeglasses"
                />

                <Stat
                    label="Stok Tersedia"
                    value={loading || error ? "—" : availableFrames}
                    icon="inventory"
                />

                <Stat
                    label="Stok Habis"
                    value={loading || error ? "—" : unavailableFrames}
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

            {/* TODO: Integrasikan API hapus frame, upload foto, dan generate asset. */}
            <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-amber-800">
                <Icon name="info" />
                <div>
                    <p className="font-semibold">
                        Pengelolaan Katalog
                    </p>
                    <p className="mt-1 text-sm">
                        Fitur hapus produk, upload file foto, dan generate asset belum terintegrasi.
                    </p>
                </div>
            </div>
            
            {/* SEARCH DAN FILTER */}

            <section className={card}>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative min-w-0 flex-1 basis-64">
                        <Icon
                            name="search"
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            className={`${input} pl-10`}
                            aria-label="Cari frame"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama, material, warna frame..."
                        />
                    </div>

                    <select
                        aria-label="Filter kategori"
                        className={`${input} sm:w-auto`}
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                    >
                        <option value="all">Semua Kategori</option>

                        {categoryOptions.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    <select
                        aria-label="Filter ketersediaan"
                        className={`${input} sm:w-auto`}
                        value={stockFilter}
                        onChange={(e) =>
                            setStockFilter(e.target.value as StockFilter)
                        }
                    >
                        <option value="all">Semua Stok</option>
                        <option value="available">Tersedia</option>
                        <option value="unavailable">Stok Habis</option>
                    </select>

                    <div className="flex rounded-xl bg-slate-100 p-1">
                        <button
                            type="button"
                            title="Tampilan grid"
                            aria-label="Tampilan grid"
                            aria-pressed={viewMode === "grid"}
                            onClick={() => setViewMode("grid")}
                            className={`cursor-pointer rounded-lg p-2 ${viewMode === "grid"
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
                            onClick={() => setViewMode("list")}
                            className={`cursor-pointer rounded-lg p-2 ${viewMode === "list"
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
                        {loading || error
                            ? "Data katalog belum tersedia"
                            : `Menampilkan ${filteredFrames.length} dari ${frames.length} frame`}
                    </p>

                    {(search ||
                        category !== "all" ||
                        stockFilter !== "all") && (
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
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div key={index} className={card}>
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
                        Frame Tidak Ditemukan
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Belum ada produk yang sesuai dengan pencarian.
                    </p>

                    <button
                        type="button"
                        onClick={resetFilters}
                        className={`${btn.ghost} mt-4`}
                    >
                        Reset Filter
                    </button>
                </div>
            ) : viewMode === "grid" ? (

                /* GRID PRODUK */

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                    {filteredFrames.map((frame) => (
                        <article
                            key={frame.id}
                            className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:border-[#186764]/30 hover:shadow-md"
                        >
                            <div className="relative m-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-[#edf4f1] p-4">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={frame.image}
                                    alt={frame.name}
                                    className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
                                />

                                <span
                                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold shadow-sm ${frame.inStock
                                        ? "bg-white text-emerald-700"
                                        : "bg-red-50 text-red-600"
                                        }`}
                                >
                                    {frame.inStock ? "Tersedia" : "Stok Habis"}
                                </span>
                            </div>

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

                                <div className="mt-3 flex flex-wrap gap-2">
                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
                                        {frame.material}
                                    </span>

                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
                                        {frame.size}
                                    </span>
                                </div>

                                <div className="mt-4 text-lg font-bold text-[#072f2e]">
                                    {rupiah.format(frame.price)}
                                </div>

                                <div className={`my-4 flex items-center gap-2 rounded-xl p-2.5 ${frame.tryOnAsset ? "bg-emerald-50" : "bg-amber-50"}`}>
                                    <Icon name="face" className={frame.tryOnAsset ? "text-emerald-600" : "text-amber-600"} />
                                    <div className="flex-1">
                                        <p className="text-[11px] font-semibold">Asset Live Try-On</p>
                                        <p className={`text-[10px] ${frame.tryOnAsset ? "text-emerald-700" : "text-amber-700"}`}>
                                            {frame.tryOnAsset ? "Asset tersedia" : "Asset belum tersedia"}
                                        </p>
                                    </div>
                                    {frame.tryOnAsset && (
                                        <Link href={`/katalog/${encodeURIComponent(frame.id)}/coba`} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-white px-3 py-2 text-[10px] font-bold text-[#186764] shadow-sm hover:bg-emerald-100">
                                            Coba
                                        </Link>
                                    )}
                                </div>

                                <div className="mt-auto flex items-center gap-2 border-t border-slate-100 pt-3">
                                    <button
                                        type="button"
                                        onClick={() => openEditForm(frame)}
                                        className={`${btn.primary} flex-1`}
                                    >
                                        <Icon name="edit" />
                                        Edit
                                    </button>

                                    <button
                                        type="button"
                                        title="Lihat detail"
                                        aria-label={`Lihat detail ${frame.name}`}
                                        onClick={() => setDetail(frame)}
                                        className={btn.ghost}
                                    >
                                        <Icon name="visibility" />
                                    </button>

                                    <button
                                        type="button"
                                        disabled
                                        title="API hapus frame belum tersedia"
                                        aria-label={`Hapus ${frame.name}`}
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

                /* TAMPILAN TABEL */

                <section className={`${card} overflow-x-auto`}>
                    <table className="w-full min-w-[850px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                                <th className="p-3">Produk</th>
                                <th className="p-3">Kategori</th>
                                <th className="p-3">Harga</th>
                                <th className="p-3">Stok</th>
                                <th className="p-3">Asset Try-On</th>
                                <th className="p-3">Aksi</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredFrames.map((frame) => (
                                <tr
                                    key={frame.id}
                                    className="border-b border-slate-100 hover:bg-slate-50"
                                >
                                    <td className="p-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#edf4f1] p-1">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={frame.image}
                                                    alt={frame.name}
                                                    className="h-full w-full object-contain"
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

                                    <td className="p-3 text-xs">
                                        {frame.category}
                                    </td>

                                    <td className="whitespace-nowrap p-3 font-semibold">
                                        {rupiah.format(frame.price)}
                                    </td>

                                    <td className="p-3">
                                        <span
                                            className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${frame.inStock
                                                ? "bg-emerald-50 text-emerald-700"
                                                : "bg-red-50 text-red-700"
                                                }`}
                                        >
                                            {frame.inStock
                                                ? "Tersedia"
                                                : "Stok Habis"}
                                        </span>
                                    </td>

                                    <td className="p-3">
                                        <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${frame.tryOnAsset ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                                            {frame.tryOnAsset ? "Tersedia" : "Belum tersedia"}
                                        </span>
                                    </td>

                                    <td className="p-3">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                title="Edit"
                                                aria-label={`Edit ${frame.name}`}
                                                onClick={() => openEditForm(frame)}
                                                className={btn.ghost}
                                            >
                                                <Icon name="edit" />
                                            </button>

                                            <button
                                                type="button"
                                                title="Detail"
                                                aria-label={`Detail ${frame.name}`}
                                                onClick={() => setDetail(frame)}
                                                className={btn.ghost}
                                            >
                                                <Icon name="visibility" />
                                            </button>

                                            <button
                                                type="button"
                                                disabled
                                                title="API hapus belum tersedia"
                                                aria-label={`Hapus ${frame.name}`}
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

            {/* MODAL DETAIL FRAME */}

            {detail && (
                <Modal
                    title="Detail Frame"
                    onClose={() => setDetail(null)}
                >
                    <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-[#edf4f1] p-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={detail.image}
                            alt={detail.name}
                            className="h-full w-full object-contain mix-blend-multiply"
                        />
                    </div>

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

                    <div className="grid grid-cols-2 gap-3">
                        {[
                            ["Material", detail.material],
                            ["Ukuran", detail.size],
                            ["Warna", detail.color ?? "—"],
                            ["Bentuk", detail.shape ?? "—"],
                            ["Berat", detail.weight ?? "—"],
                            ["Style", detail.style ?? "—"],
                            ["Asset Virtual Try-On", detail.tryOnAsset ? "Tersedia" : "Belum tersedia"],
                            ["Bentuk Wajah", detail.faceShapes.join(", ")],
                            [
                                "Ketersediaan",
                                detail.inStock ? "Tersedia" : "Stok Habis",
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

                    {detail.gallery && detail.gallery.length > 0 && (
                        <div>
                            <p className="mb-2 text-sm font-bold">
                                Galeri Produk
                            </p>

                            <div className="grid grid-cols-3 gap-2">
                                {detail.gallery.map((photo, index) => (
                                    <div key={`${photo.src}-${index}`}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={photo.src}
                                            alt={photo.label}
                                            className="aspect-square w-full rounded-xl bg-slate-50 object-contain"
                                        />

                                        <p className="mt-1 text-center text-[10px] text-slate-500">
                                            {photo.label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => openEditForm(detail)}
                            className={`${btn.primary} flex-1`}
                        >
                            <Icon name="edit" />
                            Edit Frame
                        </button>

                        <Link
                            href={`/katalog/${encodeURIComponent(detail.id)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={btn.ghost}
                        >
                            <Icon name="open_in_new" />
                            Lihat Katalog
                        </Link>
                    </div>
                </Modal>
            )}
        </div>
    );
}