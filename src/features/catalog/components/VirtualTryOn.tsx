"use client";

import {
    useEffect,
    useState,
} from "react";

import Link from "next/link";

import {
    ArrowLeft,
    ArrowRight,
    ScanFace,
    SlidersHorizontal,
    Check,
    Search,
    Sparkles,
    RotateCcw,
    LoaderCircle,
    CircleAlert,
    Glasses,
} from "lucide-react";

import type {
    Frame,
} from "@/features/catalog/data/frames";

import {
    fetchFrames,
} from "@/features/catalog/services/frameService";

import TryOnCamera from "./TryOnCamera";

interface VirtualTryOnProps {
    frameId: string;
}

const rupiah = new Intl.NumberFormat(
    "id-ID",
    {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }
);

export default function VirtualTryOn({
    frameId,
}: VirtualTryOnProps) {
    const [frames, setFrames] =
        useState<Frame[]>([]);

    const [selectedId, setSelectedId] =
        useState(frameId);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [reloadKey, setReloadKey] =
        useState(0);

    const [search, setSearch] =
        useState("");

    const [scale, setScale] =
        useState(1);

    const [offsetY, setOffsetY] =
        useState(0);

    useEffect(() => {
        const controller =
            new AbortController();

        async function loadFrames() {
            try {
                const result = await fetchFrames(
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setFrames(result);

                setSelectedId((current) =>
                    result.some(
                        (frame) => frame.id === current
                    )
                        ? current
                        : result[0]?.id ?? ""
                );

                setError("");
            } catch (err) {
                if (controller.signal.aborted) return;

                setError(
                    err instanceof Error
                        ? err.message
                        : "Katalog tidak dapat dimuat."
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

    const selected = frames.find(
        (frame) => frame.id === selectedId
    );

    const filteredFrames = frames.filter(
        (frame) =>
            [
                frame.name,
                frame.category,
                frame.material,
            ]
                .join(" ")
                .toLowerCase()
                .includes(search.trim().toLowerCase())
    );

    function resetAdjustment() {
        setScale(1);
        setOffsetY(0);
    }

    if (loading) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-3 pt-24">
                <LoaderCircle
                    size={36}
                    className="animate-spin text-[#186764]"
                />

                <p className="text-sm text-slate-500">
                    Menyiapkan Virtual Fitting Room...
                </p>
            </div>
        );
    }

    if (error || !selected) {
        return (
            <div className="px-4 pb-20 pt-32">
                <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center">
                    <CircleAlert
                        size={40}
                        className="mx-auto text-amber-600"
                    />

                    <h1 className="mt-4 text-xl font-bold">
                        Virtual Try-On Tidak Tersedia
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        {error || "Belum ada frame tersedia."}
                    </p>

                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                        <Link
                            href="/katalog"
                            className="rounded-full bg-[#0F4C4A] px-5 py-3 text-sm text-white"
                        >
                            Kembali ke Katalog
                        </Link>

                        <button
                            type="button"
                            onClick={() => {
                                setLoading(true);
                                setError("");
                                setReloadKey((key) => key + 1);
                            }}
                            className="cursor-pointer rounded-full border border-slate-200 px-5 py-3 text-sm"
                        >
                            Coba Lagi
                        </button>
                    </div>
                </div>
            </div>
        );
    }

const assetUrl = selected.tryOnAsset;

    return (
        <main className="min-h-screen bg-[#f7f8f5] px-4 pb-16 pt-24 sm:px-8 lg:px-12">

            {/* NAVIGASI */}

            <div className="mb-6 flex items-center justify-between">
                <Link
                    href={`/katalog/${encodeURIComponent(selected.id)}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F4C4A] hover:underline"
                >
                    <ArrowLeft size={17} />
                    Kembali ke Detail
                </Link>

                <span className="hidden items-center gap-2 text-xs font-semibold tracking-wider text-[#186764] sm:flex">
                    <ScanFace size={17} />
                    VIRTUAL FITTING ROOM
                </span>
            </div>

            {/* HEADER */}

            <header className="mb-9 text-center">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#d7e5df] bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#186764]">
                    <Sparkles size={14} />
                    Virtual Fitting Room
                </div>

                <h1 className="mt-4 font-serif text-4xl font-bold tracking-tight text-[#072f2e] sm:text-5xl">
                    Your Face,{" "}
                    <span className="italic text-[#b58b43]">
                        Your Style.
                    </span>
                </h1>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-500">
                    Temukan frame yang cocok dengan gayamu.
                    Coba secara virtual, bandingkan koleksi,
                    dan pilih kacamata favoritmu.
                </p>
            </header>

            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
                {/* KOLOM KAMERA */}

                <div className="min-w-0 space-y-5">
                    <TryOnCamera
                        assetUrl={assetUrl}
                        frameName={selected.name}
                        scale={scale}
                        offsetY={offsetY}
                    />

                    {/* PENGATURAN FRAME */}

                    <section className="rounded-2xl border border-[#dce7e3] bg-white p-5">
                        <div className="mb-5 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <SlidersHorizontal
                                    size={18}
                                    className="text-[#186764]"
                                />

                                <h2 className="text-sm font-bold text-[#072f2e]">
                                    Sesuaikan Tampilan
                                </h2>
                            </div>

                            <button
                                type="button"
                                onClick={resetAdjustment}
                                className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#186764]"
                            >
                                <RotateCcw size={13} />
                                Reset
                            </button>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <label className="space-y-2">
                                <span className="flex justify-between text-xs font-semibold text-slate-600">
                                    Ukuran Frame
                                    <span>
                                        {Math.round(scale * 100)}%
                                    </span>
                                </span>

                                <input
                                    type="range"
                                    min="0.7"
                                    max="1.4"
                                    step="0.01"
                                    value={scale}
                                    onChange={(e) =>
                                        setScale(Number(e.target.value))
                                    }
                                    className="w-full cursor-pointer accent-[#0F4C4A]"
                                />
                            </label>

                            <label className="space-y-2">
                                <span className="flex justify-between text-xs font-semibold text-slate-600">
                                    Posisi Vertikal
                                    <span>{offsetY}</span>
                                </span>

                                <input
                                    type="range"
                                    min="-60"
                                    max="60"
                                    step="1"
                                    value={offsetY}
                                    onChange={(e) =>
                                        setOffsetY(Number(e.target.value))
                                    }
                                    className="w-full cursor-pointer accent-[#0F4C4A]"
                                />
                            </label>
                        </div>
                    </section>

                    <p className="text-center text-xs leading-relaxed text-slate-400">
                        Simulasi virtual merupakan referensi
                        penampilan, bukan pengukuran ukuran
                        frame atau resep mata secara presisi.
                    </p>
                </div>

                {/* KOLOM PILIHAN FRAME */}

                <aside className="space-y-5">
                    <section className="rounded-3xl border border-[#dce7e3] bg-white p-5">
                        <div className="flex items-center gap-3">
                            <span className="flex size-11 items-center justify-center rounded-xl bg-[#eaf3ef] text-[#186764]">
                                <Glasses size={23} />
                            </span>

                            <div>
                                <h2 className="font-bold text-[#072f2e]">
                                    Pilih Koleksi Frame
                                </h2>

                                <p className="text-xs text-slate-500">
                                    {frames.length} pilihan kacamata
                                </p>
                            </div>
                        </div>

                        <div className="relative mt-5">
                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                aria-label="Cari frame"
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                placeholder="Cari frame favorit..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-xs outline-none focus:border-[#186764]"
                            />
                        </div>

                        <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
                            {filteredFrames.map((frame) => {
                                const isSelected =
                                    selectedId === frame.id;

                                return (
                                    <button
                                        key={frame.id}
                                        type="button"
                                        aria-pressed={isSelected}
                                        onClick={() => {
                                            setSelectedId(frame.id);
                                            resetAdjustment();
                                        }}
                                        className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition ${isSelected
                                                ? "border-[#186764] bg-[#eef6f2]"
                                                : "border-slate-100 hover:border-[#186764]/40"
                                            }`}
                                    >
                                        <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#eaf1ed]">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={frame.image}
                                                alt={frame.name}
                                                className="h-full w-full object-contain mix-blend-multiply"
                                            />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-xs font-bold text-[#072f2e]">
                                                {frame.name}
                                            </p>

                                            <p className="mt-1 truncate text-[10px] text-slate-500">
                                                {frame.material}
                                            </p>

                                            <p className="mt-1 text-xs font-semibold text-[#186764]">
                                                {rupiah.format(frame.price)}
                                            </p>
                                        </div>

                                        {isSelected && (
                                            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#186764] text-white">
                                                <Check size={12} />
                                            </span>
                                        )}
                                    </button>
                                );
                            })}

                            {filteredFrames.length === 0 && (
                                <p className="py-8 text-center text-xs text-slate-500">
                                    Frame tidak ditemukan.
                                </p>
                            )}
                        </div>
                    </section>

                    {/* FRAME TERPILIH */}

                    <section className="rounded-3xl bg-[#072f2e] p-5 text-white">
                        <p className="text-[10px] font-semibold uppercase tracking-widest text-[#d8b56c]">
                            Your Selected Frame
                        </p>

                        <div className="my-3 flex h-32 w-full items-center justify-center overflow-hidden rounded-xl bg-[#edf4f1] p-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={selected.image}
                                alt={selected.name}
                                className="h-full w-full object-contain mix-blend-multiply"
                            />
                        </div>

                        <h2 className="text-lg font-bold">
                            {selected.name}
                        </h2>

                        <p className="mt-1 text-xs text-white/60">
                            {selected.material} · {selected.size}
                        </p>

                        <p className="mt-3 text-2xl font-bold text-[#d8b56c]">
                            {rupiah.format(selected.price)}
                        </p>

                        {selected.inStock === false ? (
                            <div className="mt-5 rounded-full bg-white/10 p-3 text-center text-sm text-white/60">
                                Stok Tidak Tersedia
                            </div>
                        ) : (
                            <Link
                                href={`/katalog/${encodeURIComponent(selected.id)}`}
                                className="mt-5 flex items-center justify-center gap-2 rounded-full bg-[#c99738] px-4 py-3 text-sm font-bold text-[#072f2e] transition hover:bg-[#dfad4e]"
                            >
                                Cocok! Pilih Frame Ini
                                <ArrowRight size={17} />
                            </Link>
                        )}

                        <Link
                            href="/katalog"
                            className="mt-3 block rounded-full border border-white/20 px-4 py-3 text-center text-xs font-semibold text-white hover:bg-white/10"
                        >
                            Lihat Semua Katalog
                        </Link>
                    </section>
                </aside>
            </div>
        </main>
    );
}