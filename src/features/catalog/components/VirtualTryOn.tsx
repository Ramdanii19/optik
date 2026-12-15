
"use client";

import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
} from "react";

import Link from "next/link";

import {
    ArrowLeft,
    ArrowRight,
    SlidersHorizontal,
    Check,
    Search,
    RotateCcw,
    LoaderCircle,
    CircleAlert,
    Glasses,
    Camera,
    ImagePlus,
    Upload,
    Download,
    Trash2,
    ShieldCheck,
    RefreshCw,
    CheckCircle2,
} from "lucide-react";

import type {
    FaceLandmarker,
} from "@mediapipe/tasks-vision";

import type {
    Frame,
} from "@/features/catalog/data/frames";

import {
    fetchFrames,
} from "@/features/catalog/services/frameService";

import {
    calculateFramePosition,
    drawFrameOverlay,
    type FacePoint,
} from "../utils/frameOverlay";

import TryOnCamera from "./TryOnCamera";

// ========================================
// TYPES
// ========================================

interface VirtualTryOnProps {
    frameId: string;
}

interface PhotoTryOnProps {
    assetUrl?: string;
    frameName: string;
    scale: number;
    offsetY: number;
}

type TryOnMode = "camera" | "photo";

interface DetectedPhoto {
    image: HTMLImageElement;
    landmarks: FacePoint[];
}

// ========================================
// KONFIGURASI
// ========================================

const WASM_URL =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm";

const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

const MAX_PHOTO_DIMENSION = 1600;

const rupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
});

// ========================================
// HELPER LOAD IMAGE
// ========================================

function loadImage(
    src: string,
    crossOrigin = false
): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const image = new window.Image();

        if (crossOrigin) {
            image.crossOrigin = "anonymous";
        }

        image.onload = () => resolve(image);

        image.onerror = () => {
            reject(
                new Error(
                    "Gambar tidak dapat dimuat."
                )
            );
        };

        image.src = src;
    });
}

// ========================================
// MODEL AI UNTUK FOTO
// ========================================

async function createPhotoLandmarker(): Promise<FaceLandmarker> {
    const {
        FaceLandmarker,
        FilesetResolver,
    } = await import("@mediapipe/tasks-vision");

    const vision =
        await FilesetResolver.forVisionTasks(
            WASM_URL
        );

    try {
        return await FaceLandmarker.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath: MODEL_URL,
                    delegate: "GPU",
                },

                runningMode: "IMAGE",

                numFaces: 1,

                minFaceDetectionConfidence: 0.5,

                minFacePresenceConfidence: 0.5,
            }
        );

    } catch {
        return await FaceLandmarker.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath: MODEL_URL,
                    delegate: "CPU",
                },

                runningMode: "IMAGE",

                numFaces: 1,

                minFaceDetectionConfidence: 0.5,

                minFacePresenceConfidence: 0.5,
            }
        );
    }
}

// ========================================
// COMPONENT UPLOAD FOTO WAJAH
// ========================================

function PhotoTryOn({
    assetUrl,
    frameName,
    scale,
    offsetY,
}: PhotoTryOnProps) {

    const inputRef =
        useRef<HTMLInputElement>(null);

    const canvasRef =
        useRef<HTMLCanvasElement>(null);

    const requestRef = useRef(0);

    const [photo, setPhoto] =
        useState<DetectedPhoto | null>(null);

    const [photoName, setPhotoName] =
        useState("");

    const [processing, setProcessing] =
        useState(false);

    const [error, setError] =
        useState("");

    const [asset, setAsset] =
        useState<{
            url: string;
            image: HTMLImageElement;
        } | null>(null);

    const [failedAssetUrl, setFailedAssetUrl] =
        useState("");

    const [assetReloadKey, setAssetReloadKey] =
        useState(0);

    const assetReady =
        Boolean(assetUrl) &&
        asset?.url === assetUrl;

    const assetFailed =
        Boolean(assetUrl) &&
        failedAssetUrl === assetUrl &&
        !assetReady;

    // ========================================
    // LOAD ASSET DARI BACKEND
    // ========================================

    useEffect(() => {
        if (!assetUrl) return;

        let disposed = false;

        async function loadAsset() {
            try {
                const image = await loadImage(
                    assetUrl!,
                    true
                );

                if (disposed) return;

                setAsset({
                    url: assetUrl!,
                    image,
                });

                setFailedAssetUrl("");

            } catch {
                if (disposed) return;

                setAsset(null);

                setFailedAssetUrl(assetUrl!);
            }
        }

        void loadAsset();

        return () => {
            disposed = true;
        };

    }, [assetUrl, assetReloadKey]);

    // ========================================
    // CLEANUP REQUEST
    // ========================================

    useEffect(() => {
        return () => {
            requestRef.current += 1;
        };
    }, []);

    // ========================================
    // UPLOAD DAN DETEKSI FOTO
    // ========================================

    async function handleUploadPhoto(
        event: ChangeEvent<HTMLInputElement>
    ) {
        const file =
            event.target.files?.[0];

        event.target.value = "";

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (
            !allowedTypes.includes(file.type)
        ) {
            setError(
                "Gunakan foto berformat JPG, PNG, atau WEBP."
            );

            return;
        }

        if (
            file.size <= 0 ||
            file.size > MAX_PHOTO_SIZE
        ) {
            setError(
                "Ukuran foto maksimal 5 MB."
            );

            return;
        }

        const requestId =
            ++requestRef.current;

        setError("");

        setPhoto(null);

        setPhotoName(file.name);

        setProcessing(true);

        const objectUrl =
            URL.createObjectURL(file);

        let landmarker: FaceLandmarker | null =
            null;

        try {
            const image =
                await loadImage(objectUrl);

            if (
                requestId !== requestRef.current
            ) {
                return;
            }

            landmarker =
                await createPhotoLandmarker();

            if (
                requestId !== requestRef.current
            ) {
                return;
            }

            const result =
                landmarker.detect(image);

            const landmarks =
                result.faceLandmarks[0];

            if (
                !landmarks ||
                landmarks.length === 0
            ) {
                throw new Error(
                    "Wajah tidak terdeteksi. Gunakan foto wajah yang menghadap ke depan dengan pencahayaan yang cukup."
                );
            }

            setPhoto({
                image,
                landmarks,
            });

        } catch (err) {
            if (
                requestId !== requestRef.current
            ) {
                return;
            }

            setError(
                err instanceof Error
                    ? err.message
                    : "Foto gagal diproses."
            );

        } finally {
            landmarker?.close();

            URL.revokeObjectURL(objectUrl);

            if (
                requestId === requestRef.current
            ) {
                setProcessing(false);
            }
        }
    }

    // ========================================
    // RENDER FOTO DAN ASSET KACAMATA
    // ========================================

    useEffect(() => {
        const canvas = canvasRef.current;

        if (!canvas || !photo) return;

        const image = photo.image;

        const resizeRatio = Math.min(
            1,
            MAX_PHOTO_DIMENSION /
                Math.max(
                    image.naturalWidth,
                    image.naturalHeight
                )
        );

        canvas.width = Math.max(
            1,
            Math.round(
                image.naturalWidth * resizeRatio
            )
        );

        canvas.height = Math.max(
            1,
            Math.round(
                image.naturalHeight * resizeRatio
            )
        );

        const context =
            canvas.getContext("2d");

        if (!context) return;

        context.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        context.drawImage(
            image,
            0,
            0,
            canvas.width,
            canvas.height
        );

        if (
            !asset ||
            asset.url !== assetUrl
        ) {
            return;
        }

        const position =
            calculateFramePosition(
                photo.landmarks,
                canvas.width,
                canvas.height,
                {
                    scale,
                    offsetY,
                }
            );

        if (position) {
            drawFrameOverlay(
                context,
                asset.image,
                position
            );
        }

    }, [
        photo,
        asset,
        assetUrl,
        scale,
        offsetY,
    ]);

    const overlayReady =
        Boolean(
            photo &&
            assetReady &&
            calculateFramePosition(
                photo.landmarks,
                photo.image.naturalWidth,
                photo.image.naturalHeight,
                { scale, offsetY }
            )
        );

    // ========================================
    // HAPUS FOTO
    // ========================================

    function removePhoto() {
        requestRef.current += 1;

        setPhoto(null);

        setPhotoName("");

        setError("");

        setProcessing(false);

        if (inputRef.current) {
            inputRef.current.value = "";
        }

        const canvas = canvasRef.current;

        if (canvas) {
            canvas
                .getContext("2d")
                ?.clearRect(
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );
        }
    }

    // ========================================
    // DOWNLOAD HASIL TRY-ON
    // ========================================

    function downloadPhoto() {
        const canvas = canvasRef.current;

        if (
            !canvas ||
            !overlayReady ||
            processing
        ) {
            return;
        }

        try {
            canvas.toBlob((blob) => {
                if (!blob) {
                    setError(
                        "Foto gagal disimpan."
                    );

                    return;
                }

                const url =
                    URL.createObjectURL(blob);

                const link =
                    document.createElement("a");

                link.href = url;

                link.download =
                    `optik-${frameName.replace(
                        /[^a-zA-Z0-9-]/g,
                        "-"
                    )}.png`;

                document.body.appendChild(link);

                link.click();

                link.remove();

                window.setTimeout(() => {
                    URL.revokeObjectURL(url);
                }, 1000);

            }, "image/png");

        } catch {
            setError(
                "Foto gagal disimpan. Periksa konfigurasi CORS pada asset gambar."
            );
        }
    }

    // ========================================
    // TAMPILAN UPLOAD FOTO
    // ========================================

    return (
        <section className="overflow-hidden rounded-2xl border border-[#dce7e3] bg-white shadow-sm">

            {/* HEADER */}

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#dce7e3] px-4 py-3">

                <div>
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                        Frame Terpilih
                    </p>

                    <h2 className="text-sm font-bold text-[#072f2e]">
                        {frameName}
                    </h2>
                </div>

                <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                        assetReady
                            ? "bg-emerald-50 text-emerald-700"
                            : assetFailed
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700"
                    }`}
                >
                    {assetReady
                        ? "Asset tersedia"
                        : assetFailed
                            ? "Asset gagal dimuat"
                            : assetUrl
                                ? "Memuat asset"
                                : "Asset belum tersedia"}
                </span>

            </div>

            {/* INFORMASI ASSET */}

            {!assetUrl && (
                <div className="flex items-start gap-2 border-b border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">

                    <CircleAlert
                        size={17}
                        className="shrink-0"
                    />

                    Asset Virtual Try-On belum tersedia
                    untuk frame ini.

                </div>
            )}

            {assetFailed && (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-red-50 px-4 py-3 text-xs text-red-700">

                    <span>
                        Asset tidak dapat dimuat.
                    </span>

                    <button
                        type="button"
                        onClick={() => {
                            setFailedAssetUrl("");

                            setAsset(null);

                            setAssetReloadKey(
                                (key) => key + 1
                            );
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 font-semibold"
                    >
                        <RefreshCw size={13} />

                        Muat Ulang
                    </button>

                </div>
            )}

            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-2 border-b border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
                >
                    <CircleAlert
                        size={17}
                        className="shrink-0"
                    />

                    {error}
                </div>
            )}

            {/* INPUT FILE */}

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUploadPhoto}
                className="hidden"
            />

            {/* AREA PREVIEW FOTO */}

            <div className="relative flex h-[42vh] min-h-[260px] max-h-[480px] items-center justify-center overflow-hidden bg-[#eaf1ed] sm:h-[48vh]">

                <canvas
                    ref={canvasRef}
                    className={`absolute inset-0 h-full w-full object-contain ${
                        photo
                            ? "block"
                            : "hidden"
                    }`}
                />

                {processing && (
                    <div className="flex flex-col items-center gap-3 text-center">

                        <LoaderCircle
                            size={36}
                            className="animate-spin text-[#186764]"
                        />

                        <p className="text-sm font-semibold text-[#072f2e]">
                            Mendeteksi wajah...
                        </p>

                        <p className="text-xs text-slate-500">
                            Tunggu hingga foto selesai diproses.
                        </p>

                    </div>
                )}

                {!photo && !processing && (
                    <div className="flex max-w-sm flex-col items-center p-5 text-center">

                        <div className="mb-3 flex size-16 items-center justify-center rounded-full bg-white text-[#186764] shadow-sm">

                            <ImagePlus size={32} />

                        </div>

                        <h2 className="font-serif text-xl font-bold text-[#072f2e] sm:text-2xl">
                            Coba dengan Foto
                        </h2>

                        <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                            Upload foto wajah menghadap
                            ke depan untuk mencoba
                            kacamata secara virtual.
                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                inputRef.current?.click()
                            }
                            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0F4C4A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#072f2e]"
                        >
                            <Upload size={17} />

                            Upload Foto
                        </button>

                        <p className="mt-3 text-[10px] text-slate-400">
                            JPG, PNG, WEBP · Maksimal 5 MB
                        </p>

                    </div>
                )}

                {photo && !processing && (
                    <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-[#072f2e]/85 px-3 py-1.5 text-xs text-white">

                        <CheckCircle2
                            size={14}
                            className="text-emerald-400"
                        />

                        {overlayReady
                            ? "Kacamata terpasang"
                            : "Wajah terdeteksi"}

                    </div>
                )}

            </div>

            {/* TOOLBAR */}

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#072f2e] px-4 py-3">

                <div className="min-w-0 text-white">

                    <p className="text-[10px] uppercase tracking-widest text-white/50">
                        Photo Fitting Room
                    </p>

                    <p className="max-w-[180px] truncate text-sm font-semibold">
                        {photoName || frameName}
                    </p>

                </div>

                <div className="flex items-center gap-2">

                    <button
                        type="button"
                        onClick={() =>
                            inputRef.current?.click()
                        }
                        disabled={processing}
                        title="Ganti foto"
                        aria-label="Ganti foto"
                        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30"
                    >
                        <Upload size={17} />
                    </button>

                    <button
                        type="button"
                        onClick={removePhoto}
                        disabled={!photo && !processing}
                        title="Hapus foto"
                        aria-label="Hapus foto"
                        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30"
                    >
                        <Trash2 size={17} />
                    </button>

                    <button
                        type="button"
                        onClick={downloadPhoto}
                        disabled={
                            !overlayReady ||
                            processing
                        }
                        title="Simpan foto"
                        aria-label="Simpan foto"
                        className="flex size-11 cursor-pointer items-center justify-center rounded-full border-4 border-[#c99738] bg-white text-[#072f2e] hover:scale-105 disabled:opacity-30"
                    >
                        <Download size={18} />
                    </button>

                </div>

            </div>

            {/* PRIVASI */}

            <div className="flex items-center justify-center gap-2 px-3 py-2.5 text-center text-[11px] text-slate-500">

                <ShieldCheck
                    size={15}
                    className="shrink-0 text-[#186764]"
                />

                Foto diproses secara lokal dan
                tidak diunggah ke server.

            </div>

        </section>
    );
}

// ========================================
// COMPONENT UTAMA VIRTUAL TRY-ON
// ========================================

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

    const [mode, setMode] =
        useState<TryOnMode>("camera");

    const [assetOnly, setAssetOnly] =
        useState(false);

    // ========================================
    // AMBIL DATA FRAME DARI BACKEND
    // ========================================

    useEffect(() => {
        const controller =
            new AbortController();

        async function loadFrames() {
            try {
                const result =
                    await fetchFrames(
                        controller.signal
                    );

                if (
                    controller.signal.aborted
                ) {
                    return;
                }

                setFrames(result);

                setSelectedId((current) =>
                    result.some(
                        (frame) =>
                            frame.id === current
                    )
                        ? current
                        : result[0]?.id ?? ""
                );

                setError("");

            } catch (err) {
                if (
                    controller.signal.aborted
                ) {
                    return;
                }

                setError(
                    err instanceof Error
                        ? err.message
                        : "Katalog tidak dapat dimuat."
                );

            } finally {
                if (
                    !controller.signal.aborted
                ) {
                    setLoading(false);
                }
            }
        }

        void loadFrames();

        return () => controller.abort();

    }, [reloadKey]);

    // ========================================
    // DATA FRAME TERPILIH
    // ========================================

    const selected = frames.find(
        (frame) => frame.id === selectedId
    );

    const readyFrames = frames.filter(
        (frame) => Boolean(frame.tryOnAsset)
    ).length;

    const filteredFrames = frames.filter(
        (frame) => {
            const matchesSearch = [
                frame.name,
                frame.category,
                frame.material,
            ]
                .join(" ")
                .toLowerCase()
                .includes(
                    search.trim().toLowerCase()
                );

            const matchesAsset =
                !assetOnly ||
                Boolean(frame.tryOnAsset);

            return (
                matchesSearch &&
                matchesAsset
            );
        }
    );

    // ========================================
    // RESET PENGATURAN
    // ========================================

    function resetAdjustment() {
        setScale(1);

        setOffsetY(0);
    }

    function refreshCatalog() {
        setLoading(true);

        setError("");

        setReloadKey((key) => key + 1);
    }

    // ========================================
    // LOADING
    // ========================================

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

    // ========================================
    // ERROR
    // ========================================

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
                        {error ||
                            "Belum ada frame tersedia."}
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
                            onClick={refreshCatalog}
                            className="cursor-pointer rounded-full border border-slate-200 px-5 py-3 text-sm"
                        >
                            Coba Lagi
                        </button>

                    </div>

                </div>

            </div>
        );
    }

    // Asset selalu diambil dari data API.

    const assetUrl =
        selected.tryOnAsset;

    // ========================================
    // TAMPILAN UTAMA
    // ========================================

    return (
        <main className="min-h-screen bg-[#f7f8f5] px-4 pb-10 pt-20 sm:px-6 lg:px-8">

            {/* NAVIGASI */}

            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">

                <Link
                    href={`/katalog/${encodeURIComponent(
                        selected.id
                    )}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F4C4A] hover:underline"
                >
                    <ArrowLeft size={17} />

                    Kembali ke Detail
                </Link>

                <button
                    type="button"
                    onClick={refreshCatalog}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#186764] hover:underline"
                >
                    <RefreshCw size={14} />

                    Perbarui Katalog
                </button>

            </div>

            {/* LAYOUT UTAMA */}

            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">

                {/* KOLOM TRY-ON */}

                <div className="min-w-0 space-y-3">

                    {/* PILIH METODE TRY-ON */}

                    <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#dce7e3] bg-white p-1.5">

                        <button
                            type="button"
                            aria-pressed={
                                mode === "camera"
                            }
                            onClick={() =>
                                setMode("camera")
                            }
                            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                mode === "camera"
                                    ? "bg-[#0F4C4A] text-white"
                                    : "text-slate-500 hover:bg-[#eef6f2]"
                            }`}
                        >
                            <Camera size={18} />

                            Live Camera
                        </button>

                        <button
                            type="button"
                            aria-pressed={
                                mode === "photo"
                            }
                            onClick={() =>
                                setMode("photo")
                            }
                            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                                mode === "photo"
                                    ? "bg-[#0F4C4A] text-white"
                                    : "text-slate-500 hover:bg-[#eef6f2]"
                            }`}
                        >
                            <ImagePlus size={18} />

                            Upload Foto
                        </button>

                    </div>

                    {/* MODE KAMERA ATAU FOTO */}

                    {mode === "camera" ? (
                        <TryOnCamera
                            assetUrl={assetUrl}
                            frameName={selected.name}
                            scale={scale}
                            offsetY={offsetY}
                        />
                    ) : (
                        <PhotoTryOn
                            assetUrl={assetUrl}
                            frameName={selected.name}
                            scale={scale}
                            offsetY={offsetY}
                        />
                    )}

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

                            {/* UKURAN FRAME */}

                            <label className="space-y-2">

                                <span className="flex justify-between text-xs font-semibold text-slate-600">

                                    Ukuran Frame

                                    <span>
                                        {Math.round(
                                            scale * 100
                                        )}%
                                    </span>

                                </span>

                                <input
                                    type="range"
                                    min="0.7"
                                    max="1.4"
                                    step="0.01"
                                    value={scale}
                                    onChange={(event) =>
                                        setScale(
                                            Number(
                                                event.target.value
                                            )
                                        )
                                    }
                                    className="w-full cursor-pointer accent-[#0F4C4A]"
                                />

                            </label>

                            {/* POSISI VERTIKAL */}

                            <label className="space-y-2">

                                <span className="flex justify-between text-xs font-semibold text-slate-600">

                                    Posisi Vertikal

                                    <span>
                                        {offsetY}
                                    </span>

                                </span>

                                <input
                                    type="range"
                                    min="-60"
                                    max="60"
                                    step="1"
                                    value={offsetY}
                                    onChange={(event) =>
                                        setOffsetY(
                                            Number(
                                                event.target.value
                                            )
                                        )
                                    }
                                    className="w-full cursor-pointer accent-[#0F4C4A]"
                                />

                            </label>

                        </div>

                    </section>

                    <p className="text-center text-xs leading-relaxed text-slate-400">
                        Simulasi virtual merupakan
                        referensi penampilan, bukan
                        pengukuran ukuran frame atau
                        resep mata secara presisi.
                    </p>

                </div>

                {/* KOLOM PILIHAN FRAME */}

                <aside className="space-y-4">

                    <section className="rounded-3xl border border-[#dce7e3] bg-white p-5">

                        {/* HEADER KOLEKSI */}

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

                        {/* JUMLAH ASSET TERSEDIA */}

                        <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#eef6f2] px-3 py-2.5 text-xs text-[#186764]">

                            <CheckCircle2 size={15} />

                            {readyFrames} dari {frames.length}
                            {" "}frame memiliki asset

                        </div>

                        {/* PENCARIAN */}

                        <div className="relative mt-4">

                            <Search
                                size={16}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                aria-label="Cari frame"
                                value={search}
                                onChange={(event) =>
                                    setSearch(
                                        event.target.value
                                    )
                                }
                                placeholder="Cari frame favorit..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-xs outline-none focus:border-[#186764]"
                            />

                        </div>

                        {/* FILTER ASSET */}

                        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-slate-600">

                            <input
                                type="checkbox"
                                checked={assetOnly}
                                onChange={(event) =>
                                    setAssetOnly(
                                        event.target.checked
                                    )
                                }
                                className="size-4 cursor-pointer accent-[#186764]"
                            />

                            Hanya frame dengan asset

                        </label>

                        {/* DAFTAR FRAME */}

                        <div className="mt-3 max-h-[360px] space-y-2 overflow-y-auto pr-1">

                            {filteredFrames.map(
                                (frame) => {
                                    const isSelected =
                                        selectedId ===
                                        frame.id;

                                    return (
                                        <button
                                            key={frame.id}
                                            type="button"
                                            aria-pressed={
                                                isSelected
                                            }
                                            onClick={() => {
                                                setSelectedId(
                                                    frame.id
                                                );

                                                resetAdjustment();
                                            }}
                                            className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                                                isSelected
                                                    ? "border-[#186764] bg-[#eef6f2]"
                                                    : "border-slate-100 hover:border-[#186764]/40"
                                            }`}
                                        >

                                            {/* FOTO PRODUK */}

                                            <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#eaf1ed]">

                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img
                                                    src={frame.image}
                                                    alt={frame.name}
                                                    className="h-full w-full object-contain mix-blend-multiply"
                                                />

                                            </div>

                                            {/* INFORMASI */}

                                            <div className="min-w-0 flex-1">

                                                <p className="truncate text-xs font-bold text-[#072f2e]">
                                                    {frame.name}
                                                </p>

                                                <p className="mt-1 truncate text-[10px] text-slate-500">
                                                    {frame.material}
                                                </p>

                                                <p className="mt-1 text-xs font-semibold text-[#186764]">
                                                    {rupiah.format(
                                                        frame.price
                                                    )}
                                                </p>

                                                <p
                                                    className={`mt-1 flex items-center gap-1 text-[10px] font-medium ${
                                                        frame.tryOnAsset
                                                            ? "text-emerald-700"
                                                            : "text-amber-700"
                                                    }`}
                                                >

                                                    {frame.tryOnAsset && (
                                                        <CheckCircle2 size={11} />
                                                    )}

                                                    {frame.tryOnAsset
                                                        ? "Asset tersedia"
                                                        : "Asset belum tersedia"}

                                                </p>

                                            </div>

                                            {isSelected && (
                                                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#186764] text-white">

                                                    <Check size={12} />

                                                </span>
                                            )}

                                        </button>
                                    );
                                }
                            )}

                            {filteredFrames.length === 0 && (
                                <p className="py-8 text-center text-xs text-slate-500">

                                    {assetOnly
                                        ? "Tidak ada frame dengan asset yang sesuai."
                                        : "Frame tidak ditemukan."}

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
                            {selected.material}
                            {" · "}
                            {selected.size}
                        </p>

                        <p className="mt-3 text-2xl font-bold text-[#d8b56c]">
                            {rupiah.format(
                                selected.price
                            )}
                        </p>

                        {/* STATUS ASSET FRAME */}

                        <div
                            className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs ${
                                assetUrl
                                    ? "bg-emerald-400/10 text-emerald-300"
                                    : "bg-amber-400/10 text-amber-300"
                            }`}
                        >

                            {assetUrl ? (
                                <CheckCircle2 size={15} />
                            ) : (
                                <CircleAlert size={15} />
                            )}

                            {assetUrl
                                ? "Asset Virtual Try-On tersedia"
                                : "Asset Virtual Try-On belum tersedia"}

                        </div>

                        {/* CTA */}

                        {selected.inStock === false ? (

                            <div className="mt-5 rounded-full bg-white/10 p-3 text-center text-sm text-white/60">
                                Stok Tidak Tersedia
                            </div>

                        ) : (

                            <Link
                                href={`/katalog/${encodeURIComponent(
                                    selected.id
                                )}`}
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
