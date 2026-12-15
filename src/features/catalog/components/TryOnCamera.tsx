
"use client";

import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Camera,
    CameraOff,
    ScanFace,
    LoaderCircle,
    ShieldCheck,
    AlertCircle,
    Download,
    CheckCircle2,
    RefreshCw,
} from "lucide-react";

import useFaceTracking from "../hooks/useFaceTracking";

import {
    calculateFramePosition,
    drawFrameOverlay,
    type FacePoint,
    type FramePosition,
} from "../utils/frameOverlay";

// ========================================
// PROPS
// ========================================

interface TryOnCameraProps {
    assetUrl?: string;
    frameName: string;
    scale: number;
    offsetY: number;
}

// ========================================
// KONFIGURASI KAMERA
// ========================================

const DETECTION_INTERVAL = 33;

const TRACKING_TIMEOUT = 250;

// ========================================
// COMPONENT
// ========================================

export default function TryOnCamera({
    assetUrl,
    frameName,
    scale,
    offsetY,
}: TryOnCameraProps) {

    // ========================================
    // REFERENCES
    // ========================================

    const videoRef =
        useRef<HTMLVideoElement>(null);

    const canvasRef =
        useRef<HTMLCanvasElement>(null);

    const streamRef =
        useRef<MediaStream | null>(null);

    const imageRef =
        useRef<HTMLImageElement | null>(null);

    const positionRef =
        useRef<FramePosition | null>(null);

    const landmarksRef =
        useRef<FacePoint[] | null>(null);

    const requestRef = useRef(0);

    const faceDetectedRef = useRef(false);

    const overlayVisibleRef = useRef(false);

    const lastFaceTimeRef = useRef(-1);

    const optionsRef = useRef({
        scale,
        offsetY,
    });

    // ========================================
    // STATE KAMERA
    // ========================================

    const [active, setActive] =
        useState(false);

    const [starting, setStarting] =
        useState(false);

    const [faceDetected, setFaceDetected] =
        useState(false);

    const [overlayVisible, setOverlayVisible] =
        useState(false);

    const [cameraError, setCameraError] =
        useState("");

    const [assetError, setAssetError] =
        useState("");

    const [loadedAssetUrl, setLoadedAssetUrl] =
        useState<string | null>(null);

    const [assetReloadKey, setAssetReloadKey] =
        useState(0);

    // ========================================
    // STATUS ASSET
    // ========================================

    const assetReady =
        Boolean(assetUrl) &&
        loadedAssetUrl === assetUrl;

    const assetFailed =
        Boolean(assetUrl) &&
        assetError === assetUrl &&
        !assetReady;

    // ========================================
    // FACE TRACKING
    // ========================================

    const {
        ready,
        loading,
        error: trackingError,
        detectFace,
        resetTracking,
    } = useFaceTracking(active);

    // ========================================
    // UPDATE PENGATURAN OVERLAY
    // ========================================

    useEffect(() => {
        optionsRef.current = {
            scale,
            offsetY,
        };
    }, [scale, offsetY]);

    // ========================================
    // LOAD ASSET KACAMATA DARI BACKEND
    // ========================================

    useEffect(() => {
        imageRef.current = null;

        if (!assetUrl) return;

        let disposed = false;

        const image = new window.Image();

        // Dibutuhkan agar canvas dapat
        // menyimpan hasil foto dari asset API.

        image.crossOrigin = "anonymous";

        image.onload = () => {
            if (disposed) return;

            imageRef.current = image;

            setAssetError("");

            setLoadedAssetUrl(assetUrl);
        };

        image.onerror = () => {
            if (disposed) return;

            imageRef.current = null;

            setLoadedAssetUrl(null);

            setAssetError(assetUrl);
        };

        image.src = assetUrl;

        return () => {
            disposed = true;

            image.onload = null;

            image.onerror = null;

            imageRef.current = null;
        };

    }, [assetUrl, assetReloadKey]);

    // ========================================
    // MUAT ULANG ASSET
    // ========================================

    function reloadAsset() {
        if (!assetUrl) return;

        imageRef.current = null;

        setAssetError("");

        setLoadedAssetUrl(null);

        setOverlayVisible(false);

        overlayVisibleRef.current = false;

        setAssetReloadKey(
            (previous) => previous + 1
        );
    }

    // ========================================
    // AKTIFKAN KAMERA
    // ========================================

    async function startCamera() {
        if (starting || streamRef.current) {
            return;
        }

        const requestId =
            ++requestRef.current;

        setStarting(true);

        setCameraError("");

        setFaceDetected(false);

        setOverlayVisible(false);

        faceDetectedRef.current = false;

        overlayVisibleRef.current = false;

        landmarksRef.current = null;

        positionRef.current = null;

        lastFaceTimeRef.current = -1;

        resetTracking();

        let stream: MediaStream | null = null;

        try {
            if (
                !navigator.mediaDevices?.getUserMedia
            ) {
                throw new Error(
                    "Kamera membutuhkan localhost atau koneksi HTTPS."
                );
            }

            stream =
                await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: "user",

                        width: {
                            ideal: 1280,
                        },

                        height: {
                            ideal: 720,
                        },

                        frameRate: {
                            ideal: 30,
                        },
                    },

                    audio: false,
                });

            // Batalkan stream jika pengguna
            // sudah menutup halaman.

            if (
                requestId !== requestRef.current
            ) {
                stream.getTracks().forEach(
                    (track) => track.stop()
                );

                return;
            }

            const video = videoRef.current;

            if (!video) {
                throw new Error(
                    "Elemen kamera tidak tersedia."
                );
            }

            streamRef.current = stream;

            video.srcObject = stream;

            await video.play();

            if (
                requestId !== requestRef.current
            ) {
                return;
            }

            setActive(true);

        } catch (err) {

            stream?.getTracks().forEach(
                (track) => track.stop()
            );

            if (
                requestId !== requestRef.current
            ) {
                return;
            }

            streamRef.current = null;

            if (videoRef.current) {
                videoRef.current.srcObject =
                    null;
            }

            setActive(false);

            if (err instanceof DOMException) {

                if (err.name === "NotAllowedError") {
                    setCameraError(
                        "Akses kamera ditolak. Izinkan kamera melalui pengaturan browser."
                    );

                } else if (
                    err.name === "NotFoundError"
                ) {
                    setCameraError(
                        "Kamera tidak ditemukan pada perangkat."
                    );

                } else if (
                    err.name === "NotReadableError"
                ) {
                    setCameraError(
                        "Kamera sedang digunakan aplikasi lain atau tidak dapat diakses."
                    );

                } else {
                    setCameraError(err.message);
                }

            } else {
                setCameraError(
                    err instanceof Error
                        ? err.message
                        : "Kamera tidak dapat diaktifkan."
                );
            }

        } finally {

            if (
                requestId === requestRef.current
            ) {
                setStarting(false);
            }
        }
    }

    // ========================================
    // MATIKAN KAMERA
    // ========================================

    function stopCamera() {
        requestRef.current += 1;

        streamRef.current
            ?.getTracks()
            .forEach((track) => track.stop());

        streamRef.current = null;

        positionRef.current = null;

        landmarksRef.current = null;

        lastFaceTimeRef.current = -1;

        faceDetectedRef.current = false;

        overlayVisibleRef.current = false;

        resetTracking();

        if (videoRef.current) {
            videoRef.current.pause();

            videoRef.current.srcObject = null;
        }

        const canvas = canvasRef.current;

        if (canvas) {
            const context =
                canvas.getContext("2d");

            context?.clearRect(
                0,
                0,
                canvas.width,
                canvas.height
            );
        }

        setActive(false);

        setStarting(false);

        setFaceDetected(false);

        setOverlayVisible(false);

        setCameraError("");
    }

    // ========================================
    // CLEANUP KAMERA
    // ========================================

    useEffect(() => {
        return () => {
            requestRef.current += 1;

            streamRef.current
                ?.getTracks()
                .forEach((track) => track.stop());

            streamRef.current = null;

            positionRef.current = null;

            landmarksRef.current = null;
        };
    }, []);

    // ========================================
    // FACE TRACKING DAN OVERLAY REAL-TIME
    // ========================================

    useEffect(() => {
        if (!active) return;

        let animationId = 0;

        let lastVideoTime = -1;

        let lastDetectionTime = -Infinity;

        let failed = false;

        let disposed = false;

        function updateFaceStatus(
            detected: boolean
        ) {
            if (
                faceDetectedRef.current !==
                detected
            ) {
                faceDetectedRef.current =
                    detected;

                setFaceDetected(detected);
            }
        }

        function updateOverlayStatus(
            visible: boolean
        ) {
            if (
                overlayVisibleRef.current !==
                visible
            ) {
                overlayVisibleRef.current =
                    visible;

                setOverlayVisible(visible);
            }
        }

        function render(timestamp: number) {
            if (disposed) return;

            const video = videoRef.current;

            const canvas = canvasRef.current;

            // ========================================
            // VALIDASI VIDEO
            // ========================================

            if (
                !video ||
                !canvas ||
                video.readyState < 2 ||
                video.videoWidth <= 0 ||
                video.videoHeight <= 0
            ) {
                positionRef.current = null;

                landmarksRef.current = null;

                updateFaceStatus(false);

                updateOverlayStatus(false);

                animationId =
                    requestAnimationFrame(render);

                return;
            }

            const width = video.videoWidth;

            const height = video.videoHeight;

            // ========================================
            // SESUAIKAN UKURAN CANVAS
            // ========================================

            if (
                canvas.width !== width ||
                canvas.height !== height
            ) {
                canvas.width = width;

                canvas.height = height;
            }

            const context =
                canvas.getContext("2d");

            if (!context) {
                setCameraError(
                    "Canvas kamera tidak tersedia."
                );

                return;
            }

            // ========================================
            // GAMBAR VIDEO KAMERA
            // ========================================

            context.clearRect(
                0,
                0,
                width,
                height
            );

            context.drawImage(
                video,
                0,
                0,
                width,
                height
            );

            // ========================================
            // DETEKSI WAJAH SEKITAR 30 FPS
            // ========================================

            if (
                ready &&
                !failed &&
                video.currentTime !== lastVideoTime &&
                timestamp - lastDetectionTime >=
                    DETECTION_INTERVAL
            ) {
                lastVideoTime =
                    video.currentTime;

                lastDetectionTime =
                    timestamp;

                try {

                    // Landmark sudah distabilkan
                    // menggunakan One Euro Filter.

                    const landmarks = detectFace(
                        video,
                        timestamp
                    );

                    if (
                        landmarks &&
                        landmarks.length > 0
                    ) {
                        landmarksRef.current =
                            landmarks;

                        lastFaceTimeRef.current =
                            timestamp;

                    } else {
                        landmarksRef.current =
                            null;

                        positionRef.current =
                            null;

                        lastFaceTimeRef.current =
                            -1;
                    }

                } catch (err) {
                    failed = true;

                    landmarksRef.current = null;

                    positionRef.current = null;

                    updateFaceStatus(false);

                    updateOverlayStatus(false);

                    setCameraError(
                        err instanceof Error
                            ? `Deteksi wajah gagal: ${err.message}`
                            : "Deteksi wajah mengalami gangguan. Silakan aktifkan ulang kamera."
                    );
                }
            }

            // ========================================
            // HAPUS TRACKING YANG SUDAH KEDALUWARSA
            // ========================================

            if (
                lastFaceTimeRef.current >= 0 &&
                timestamp -
                    lastFaceTimeRef.current >
                    TRACKING_TIMEOUT
            ) {
                landmarksRef.current = null;

                positionRef.current = null;

                lastFaceTimeRef.current = -1;
            }

            // ========================================
            // HITUNG POSISI DAN ROTASI KACAMATA
            // ========================================

            if (
                ready &&
                !failed &&
                landmarksRef.current
            ) {
                positionRef.current =
                    calculateFramePosition(
                        landmarksRef.current,
                        width,
                        height,
                        optionsRef.current
                    );

            } else {
                positionRef.current = null;
            }

            const hasFace =
                positionRef.current !== null;

            updateFaceStatus(hasFace);

            // ========================================
            // RENDER ASSET KACAMATA
            // ========================================

            const image = imageRef.current;

            const position =
                positionRef.current;

            let rendered = false;

            if (
                image &&
                image.complete &&
                image.naturalWidth > 0 &&
                image.naturalHeight > 0 &&
                position
            ) {
                try {
                    drawFrameOverlay(
                        context,
                        image,
                        position
                    );

                    rendered = true;

                } catch {
                    rendered = false;

                    setCameraError(
                        "Asset kacamata gagal ditampilkan."
                    );
                }
            }

            updateOverlayStatus(rendered);

            // ========================================
            // LANJUTKAN ANIMASI
            // ========================================

            if (!disposed) {
                animationId =
                    requestAnimationFrame(render);
            }
        }

        animationId =
            requestAnimationFrame(render);

        return () => {
            disposed = true;

            cancelAnimationFrame(animationId);
        };

    }, [
        active,
        ready,
        detectFace,
    ]);

    // ========================================
    // SIMPAN FOTO KE PERANGKAT
    // ========================================

    function capturePhoto() {
        const canvas = canvasRef.current;

        if (
            !canvas ||
            !active ||
            !faceDetected ||
            !assetReady ||
            !overlayVisible ||
            !overlayVisibleRef.current ||
            !imageRef.current ||
            !positionRef.current
        ) {
            return;
        }

        try {
            const output =
                document.createElement("canvas");

            output.width = canvas.width;

            output.height = canvas.height;

            const context =
                output.getContext("2d");

            if (!context) return;

            // Samakan hasil foto dengan
            // tampilan kamera yang dicerminkan.

            context.translate(
                output.width,
                0
            );

            context.scale(-1, 1);

            context.drawImage(
                canvas,
                0,
                0
            );

            output.toBlob((blob) => {
                if (!blob) {
                    setCameraError(
                        "Foto tidak berhasil disimpan."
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
            setCameraError(
                "Foto gagal disimpan. Periksa izin akses gambar atau konfigurasi CORS pada backend."
            );
        }
    }

    // ========================================
    // STATUS TRACKING
    // ========================================

    const trackingStatus =
        trackingError || cameraError
            ? "Deteksi gagal"
            : loading || !ready
                ? "Memuat AI..."
                : overlayVisible && assetReady
                    ? "Kacamata terpasang"
                    : faceDetected
                        ? "Wajah terdeteksi"
                        : "Posisikan wajah";

    const canCapture =
        active &&
        faceDetected &&
        assetReady &&
        overlayVisible;

    // ========================================
    // TAMPILAN KAMERA
    // ========================================

    return (
        <section className="overflow-hidden rounded-2xl border border-[#dce7e3] bg-white shadow-sm">

            {/* INFORMASI FRAME TERPILIH */}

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
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                        assetReady
                            ? "bg-emerald-50 text-emerald-700"
                            : assetFailed
                                ? "bg-red-50 text-red-700"
                                : "bg-amber-50 text-amber-700"
                    }`}
                >

                    {assetReady && (
                        <CheckCircle2 size={13} />
                    )}

                    {assetReady
                        ? "Asset tersedia"
                        : assetFailed
                            ? "Asset gagal dimuat"
                            : assetUrl
                                ? "Memuat asset"
                                : "Asset belum tersedia"}

                </span>

            </div>

            {/* ASSET BELUM TERSEDIA */}

            {!assetUrl && (

                <div
                    role="status"
                    className="flex items-start gap-3 border-b border-amber-200 bg-amber-50 px-4 py-3"
                >

                    <AlertCircle
                        size={19}
                        className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <div>

                        <p className="text-sm font-semibold text-amber-800">
                            Asset Virtual Try-On belum tersedia
                        </p>

                        <p className="mt-1 text-xs leading-relaxed text-amber-700">
                            Kamera tetap dapat digunakan,
                            tetapi kacamata ini belum dapat
                            ditampilkan secara virtual.
                        </p>

                    </div>

                </div>

            )}

            {/* ASSET SEDANG DIMUAT */}

            {assetUrl &&
                !assetReady &&
                !assetFailed && (

                <div
                    role="status"
                    className="flex items-center gap-2 bg-[#eef6f2] px-4 py-3 text-xs text-[#186764]"
                >

                    <LoaderCircle
                        size={16}
                        className="animate-spin"
                    />

                    Memuat asset Virtual Try-On...

                </div>

            )}

            {/* INFORMASI ERROR */}

            {(cameraError ||
                trackingError ||
                assetFailed) && (

                <div
                    role="alert"
                    className="flex items-start gap-2 border-b border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
                >

                    <AlertCircle
                        size={18}
                        className="shrink-0"
                    />

                    <div className="flex-1 space-y-2">

                        {cameraError && (
                            <p>{cameraError}</p>
                        )}

                        {trackingError && (
                            <p>{trackingError}</p>
                        )}

                        {assetFailed && (

                            <div>

                                <p>
                                    Asset kacamata tidak dapat
                                    dimuat dari server.
                                </p>

                                <button
                                    type="button"
                                    onClick={reloadAsset}
                                    className="mt-2 inline-flex cursor-pointer items-center gap-1.5 font-semibold hover:underline"
                                >

                                    <RefreshCw size={13} />

                                    Muat Ulang Asset

                                </button>

                            </div>

                        )}

                    </div>

                </div>

            )}

            {/* AREA KAMERA */}

            <div className="relative flex h-[42vh] min-h-[260px] max-h-[480px] items-center justify-center overflow-hidden bg-[#eaf1ed] sm:h-[48vh]">

                {/* VIDEO ASLI */}

                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="pointer-events-none absolute h-px w-px opacity-0"
                />

                {/* CANVAS OVERLAY */}

                <canvas
                    ref={canvasRef}
                    className={`absolute inset-0 h-full w-full -scale-x-100 object-contain ${
                        active
                            ? "block"
                            : "hidden"
                    }`}
                />

                {/* KAMERA BELUM AKTIF */}

                {!active && (

                    <div className="relative z-10 flex max-w-sm flex-col items-center p-4 text-center">

                        <div className="mb-3 flex size-16 items-center justify-center rounded-full border border-white bg-white/70 text-[#0F4C4A] shadow-sm">

                            <ScanFace size={36} />

                        </div>

                        <h2 className="font-serif text-xl font-bold text-[#072f2e] sm:text-2xl">
                            Coba Kacamata Virtual
                        </h2>

                        <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">

                            {assetReady
                                ? "Aktifkan kamera untuk melihat bagaimana frame terlihat di wajahmu."
                                : "Aktifkan kamera untuk melihat tampilan wajah. Simulasi kacamata membutuhkan asset yang tersedia."}

                        </p>

                        <button
                            type="button"
                            onClick={() =>
                                void startCamera()
                            }
                            disabled={starting}
                            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#0F4C4A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#072f2e] disabled:opacity-50"
                        >

                            {starting ? (

                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />

                            ) : (

                                <Camera size={18} />

                            )}

                            {starting
                                ? "Membuka kamera..."
                                : "Aktifkan Kamera"}

                        </button>

                    </div>

                )}

                {/* KAMERA AKTIF */}

                {active && (

                    <>

                        {/* BADGE LIVE */}

                        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">

                            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />

                            LIVE

                        </div>

                        {/* STATUS TRACKING */}

                        <div
                            className={`absolute right-3 top-3 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-white backdrop-blur ${
                                overlayVisible &&
                                assetReady
                                    ? "bg-emerald-700/85"
                                    : "bg-black/50"
                            }`}
                        >

                            {overlayVisible &&
                                assetReady && (

                                <CheckCircle2 size={13} />

                            )}

                            {loading && (

                                <LoaderCircle
                                    size={13}
                                    className="animate-spin"
                                />

                            )}

                            {trackingStatus}

                        </div>

                        {/* PANDUAN POSISI WAJAH */}

                        {ready &&
                            !faceDetected &&
                            !cameraError &&
                            !trackingError && (

                            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

                                <div className="h-[70%] w-[42%] rounded-[50%] border-2 border-dashed border-white/70" />

                                <span className="absolute bottom-4 rounded-full bg-black/40 px-4 py-2 text-[11px] text-white backdrop-blur">

                                    Posisikan wajah di tengah kamera

                                </span>

                            </div>

                        )}

                        {/* STATUS ASSET TERPASANG */}

                        {overlayVisible &&
                            assetReady && (

                            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-black/45 px-4 py-2 text-[11px] font-medium text-white backdrop-blur">

                                <CheckCircle2
                                    size={14}
                                    className="text-emerald-400"
                                />

                                {frameName} sedang dicoba

                            </div>

                        )}

                    </>

                )}

            </div>

            {/* TOOLBAR KAMERA */}

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#072f2e] px-4 py-3">

                <div className="text-white">

                    <p className="text-[10px] uppercase tracking-widest text-white/50">
                        Virtual Fitting Room
                    </p>

                    <p className="text-sm font-semibold">
                        {frameName}
                    </p>

                </div>

                <div className="flex items-center gap-3">

                    {/* MATIKAN KAMERA */}

                    <button
                        type="button"
                        onClick={stopCamera}
                        disabled={!active && !starting}
                        title="Matikan kamera"
                        aria-label="Matikan kamera"
                        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
                    >

                        <CameraOff size={18} />

                    </button>

                    {/* SIMPAN FOTO */}

                    <button
                        type="button"
                        onClick={capturePhoto}
                        disabled={!canCapture}
                        title={
                            canCapture
                                ? "Simpan foto"
                                : "Aktifkan kamera dan pastikan kacamata terpasang"
                        }
                        aria-label="Simpan foto"
                        className="flex size-11 cursor-pointer items-center justify-center rounded-full border-4 border-[#c99738] bg-white text-[#072f2e] transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-30"
                    >

                        <Download size={18} />

                    </button>

                </div>

            </div>

            {/* INFORMASI PRIVASI */}

            <div className="flex items-center justify-center gap-2 px-3 py-2.5 text-center text-[11px] text-slate-500">

                <ShieldCheck
                    size={15}
                    className="shrink-0 text-[#186764]"
                />

                Video kamera diproses secara lokal
                dan tidak diunggah ke server.

            </div>

        </section>
    );
}
