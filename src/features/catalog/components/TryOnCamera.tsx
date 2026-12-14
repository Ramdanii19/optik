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
} from "lucide-react";

import useFaceTracking from "../hooks/useFaceTracking";

import {
    calculateFramePosition,
    drawFrameOverlay,
    type FramePosition,
} from "../utils/frameOverlay";

interface TryOnCameraProps {
    assetUrl?: string;
    frameName: string;
    scale: number;
    offsetY: number;
}

export default function TryOnCamera({
    assetUrl,
    frameName,
    scale,
    offsetY,
}: TryOnCameraProps) {
    const videoRef = useRef<HTMLVideoElement>(null);

    const canvasRef =
        useRef<HTMLCanvasElement>(null);

    const streamRef =
        useRef<MediaStream | null>(null);

    const imageRef =
        useRef<HTMLImageElement | null>(null);

    const positionRef =
        useRef<FramePosition | null>(null);

    const requestRef = useRef(0);

    const [active, setActive] = useState(false);
    const [starting, setStarting] = useState(false);

    const [faceDetected, setFaceDetected] =
        useState(false);

    const [cameraError, setCameraError] =
        useState("");

    const [assetError, setAssetError] =
        useState("");

    const [assetReady, setAssetReady] =
        useState(false);

    const {
        ready,
        loading,
        error: trackingError,
        detectFace,
    } = useFaceTracking(active);

    // ========================================
    // LOAD ASSET KACAMATA
    // ========================================

    useEffect(() => {
        imageRef.current = null;
        setAssetError("");
        setAssetReady(false);

        if (!assetUrl) return;

        let disposed = false;

        const image = new window.Image();

        image.crossOrigin = "anonymous";

        image.onload = () => {
            if (disposed) return;

            imageRef.current = image;
            setAssetReady(true);
        };

        image.onerror = () => {
            if (disposed) return;

            setAssetError(
                "Asset kacamata tidak dapat dimuat."
            );
        };

        image.src = assetUrl;

        return () => {
            disposed = true;
            image.onload = null;
            image.onerror = null;
            imageRef.current = null;
        };
    }, [assetUrl]);

    // ========================================
    // AKTIFKAN KAMERA
    // ========================================

    async function startCamera() {
        if (starting || streamRef.current) return;

        const requestId = ++requestRef.current;

        setStarting(true);
        setCameraError("");

        let stream: MediaStream | null = null;

        try {
            if (!navigator.mediaDevices?.getUserMedia) {
                throw new Error(
                    "Kamera membutuhkan localhost atau koneksi HTTPS."
                );
            }

            stream =
                await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: "user",
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    },
                    audio: false,
                });

            if (requestId !== requestRef.current) {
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

            if (requestId !== requestRef.current) {
                return;
            }

            setActive(true);
        } catch (err) {
            stream?.getTracks().forEach(
                (track) => track.stop()
            );

            if (requestId !== requestRef.current) {
                return;
            }

            streamRef.current = null;

            if (videoRef.current) {
                videoRef.current.srcObject = null;
            }

            setActive(false);

            if (
                err instanceof DOMException &&
                err.name === "NotAllowedError"
            ) {
                setCameraError(
                    "Akses kamera ditolak. Izinkan kamera melalui pengaturan browser."
                );
            } else {
                setCameraError(
                    err instanceof Error
                        ? err.message
                        : "Kamera tidak dapat diaktifkan."
                );
            }
        } finally {
            if (requestId === requestRef.current) {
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

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }

        setActive(false);
        setStarting(false);
        setFaceDetected(false);
    }

    useEffect(() => {
        return () => {
            requestRef.current += 1;

            streamRef.current
                ?.getTracks()
                .forEach((track) => track.stop());

            streamRef.current = null;
        };
    }, []);

    // ========================================
    // FACE TRACKING DAN OVERLAY
    // ========================================

    // ========================================
    // FACE TRACKING DAN OVERLAY
    // ========================================

    useEffect(() => {
        if (!active) return;

        let animationId = 0;
        let lastVideoTime = -1;
        let lastDetectionTime = -1;
        let failed = false;
        let disposed = false;

        function render(timestamp: number) {
            if (disposed) return;

            const video = videoRef.current;
            const canvas = canvasRef.current;

            if (
                !video ||
                !canvas ||
                video.readyState < 2 ||
                video.videoWidth <= 0 ||
                video.videoHeight <= 0
            ) {
                animationId = requestAnimationFrame(render);
                return;
            }

            const width = video.videoWidth;
            const height = video.videoHeight;

            if (
                canvas.width !== width ||
                canvas.height !== height
            ) {
                canvas.width = width;
                canvas.height = height;
            }

            const context = canvas.getContext("2d");

            if (!context) return;

            context.clearRect(0, 0, width, height);

            context.drawImage(
                video,
                0,
                0,
                width,
                height
            );

            // Batasi deteksi AI sekitar 30 FPS.
            if (
                ready &&
                !failed &&
                video.currentTime !== lastVideoTime &&
                timestamp - lastDetectionTime >= 33
            ) {
                lastVideoTime = video.currentTime;
                lastDetectionTime = timestamp;

                try {
                    const landmarks = detectFace(
                        video,
                        timestamp
                    );

                    positionRef.current = landmarks
                        ? calculateFramePosition(
                            landmarks,
                            width,
                            height,
                            { scale, offsetY }
                        )
                        : null;

                    setFaceDetected(
                        positionRef.current !== null
                    );
                } catch (err) {
                    failed = true;

                    positionRef.current = null;

                    setFaceDetected(false);

                    setCameraError(
                        err instanceof Error
                            ? `Deteksi wajah gagal: ${err.message}`
                            : "Deteksi wajah mengalami gangguan. Silakan aktifkan ulang kamera."
                    );
                }
            }

            // Tampilkan overlay kacamata.
            if (
                imageRef.current &&
                positionRef.current
            ) {
                drawFrameOverlay(
                    context,
                    imageRef.current,
                    positionRef.current
                );
            }

            if (!disposed) {
                animationId = requestAnimationFrame(render);
            }
        }

        animationId = requestAnimationFrame(render);

        return () => {
            disposed = true;
            cancelAnimationFrame(animationId);
        };
    }, [
        active,
        ready,
        detectFace,
        scale,
        offsetY,
    ]);
    // ========================================
    // SIMPAN FOTO KE PERANGKAT
    // ========================================

    function capturePhoto() {
        const canvas = canvasRef.current;

        if (!canvas || !active) return;

        try {
            const output =
                document.createElement("canvas");

            output.width = canvas.width;
            output.height = canvas.height;

            const context = output.getContext("2d");

            if (!context) return;

            context.translate(output.width, 0);
            context.scale(-1, 1);
            context.drawImage(canvas, 0, 0);

            output.toBlob((blob) => {
                if (!blob) {
                    setCameraError(
                        "Foto tidak berhasil disimpan."
                    );

                    return;
                }

                const url = URL.createObjectURL(blob);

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

                window.setTimeout(
                    () => URL.revokeObjectURL(url),
                    1000
                );
            }, "image/png");
        } catch {
            setCameraError(
                "Foto gagal disimpan. Periksa izin akses asset gambar."
            );
        }
    }

    // ========================================
    // UI KAMERA
    // ========================================

    return (
        <section className="overflow-hidden rounded-3xl border border-[#dce7e3] bg-white shadow-sm">
            {(cameraError ||
                trackingError ||
                assetError) && (
                    <div
                        role="alert"
                        className="flex items-start gap-2 bg-red-50 p-4 text-xs text-red-700"
                    >
                        <AlertCircle
                            size={16}
                            className="shrink-0"
                        />

                        <span>
                            {cameraError ||
                                trackingError ||
                                assetError}
                        </span>
                    </div>
                )}

            {!assetUrl && (
                <div className="bg-amber-50 p-3 text-center text-xs text-amber-800">
                    Asset Virtual Try-On untuk frame ini belum tersedia.
                    Kamera tetap dapat digunakan, tetapi kacamata belum dapat ditampilkan.
                </div>
            )}

            <div className="relative flex min-h-[280px] h-[48vh] max-h-[520px] items-center justify-center overflow-hidden bg-[#eaf1ed] sm:h-[55vh]">

                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="pointer-events-none absolute h-px w-px opacity-0"
                />

                <canvas
                    ref={canvasRef}
                    className={`absolute inset-0 h-full w-full -scale-x-100 object-contain ${active ? "block" : "hidden"
                        }`}
                />

                {!active && (
                    <div className="relative z-10 flex max-w-sm flex-col items-center p-4 text-center">
                        <div className="mb-3 flex size-16 items-center justify-center rounded-full border border-white bg-white/70 text-[#0F4C4A] shadow-sm">
                            <ScanFace size={40} />
                        </div>

                        <h2 className="font-serif text-2xl font-bold text-[#072f2e]">
                            Ready to find your style?
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            Aktifkan kamera untuk melihat
                            bagaimana frame terlihat di wajahmu.
                        </p>

                        <button
                            type="button"
                            onClick={() => void startCamera()}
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

                {active && (
                    <>
                        <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                            <span className="size-2 animate-pulse rounded-full bg-emerald-400" />
                            LIVE
                        </div>

                        <div className="absolute right-4 top-4 rounded-full bg-black/50 px-3 py-1.5 text-xs text-white backdrop-blur">
                            {trackingError || cameraError
                                ? "Deteksi gagal"
                                : loading || !ready
                                    ? "Memuat AI..."
                                    : faceDetected
                                        ? "Wajah terdeteksi"
                                        : "Posisikan wajah"}
                        </div>

                        {ready && !faceDetected && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="h-[70%] w-[42%] rounded-[50%] border-2 border-dashed border-white/70" />
                            </div>
                        )}
                    </>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#072f2e] px-4 py-4">
                <div className="text-white">
                    <p className="text-[10px] uppercase tracking-widest text-white/50">
                        Virtual Fitting Room
                    </p>

                    <p className="text-sm font-semibold">
                        {frameName}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={stopCamera}
                        disabled={!active && !starting}
                        title="Matikan kamera"
                        aria-label="Matikan kamera"
                        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30"
                    >
                        <CameraOff size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={capturePhoto}
                        disabled={
                            !active ||
                            !faceDetected ||
                            !assetReady
                        }
                        title="Simpan foto"
                        aria-label="Simpan foto"
                        className="flex size-12 cursor-pointer items-center justify-center rounded-full border-4 border-[#c99738] bg-white text-[#072f2e] transition hover:scale-105 disabled:opacity-30"
                    >
                        <Download size={20} />
                    </button>
                </div>
            </div>

            <div className="flex items-center justify-center gap-2 p-3 text-center text-xs text-slate-500">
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