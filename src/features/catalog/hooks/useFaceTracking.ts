"use client";

import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import type {
  FaceLandmarker,
} from "@mediapipe/tasks-vision";

import type {
    FacePoint,
} from "../utils/frameOverlay";

// ========================================
// KONFIGURASI MEDIAPIPE
// ========================================

const WASM_URL =
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.32/wasm";

const MODEL_URL =
    "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

    let mediaPipeLogFiltered = false;

function filterMediaPipeLog() {
  if (mediaPipeLogFiltered) return;

  const originalError = console.error.bind(console);

  console.error = (...args: unknown[]) => {
    const message = args.map(String).join(" ");

    if (
      message.includes(
        "Created TensorFlow Lite XNNPACK delegate for CPU"
      )
    ) {
      return;
    }

    originalError(...args);
  };

  mediaPipeLogFiltered = true;
}
// ========================================
// INISIALISASI FACE LANDMARKER
// ========================================

async function createFaceLandmarker(): Promise<FaceLandmarker> {
  filterMediaPipeLog();

  const {
    FaceLandmarker,
    FilesetResolver,
  } = await import("@mediapipe/tasks-vision");

  const vision =
    await FilesetResolver.forVisionTasks(WASM_URL);

    try {
        // Prioritaskan GPU untuk performa real-time.
        return await FaceLandmarker.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath: MODEL_URL,
                    delegate: "GPU",
                },

                runningMode: "VIDEO",
                numFaces: 1,

                minFaceDetectionConfidence: 0.5,
                minFacePresenceConfidence: 0.5,
                minTrackingConfidence: 0.5,
            }
        );
    } catch {
        // Gunakan CPU jika GPU tidak didukung.
        return await FaceLandmarker.createFromOptions(
            vision,
            {
                baseOptions: {
                    modelAssetPath: MODEL_URL,
                    delegate: "CPU",
                },

                runningMode: "VIDEO",
                numFaces: 1,

                minFaceDetectionConfidence: 0.5,
                minFacePresenceConfidence: 0.5,
                minTrackingConfidence: 0.5,
            }
        );
    }
}

// ========================================
// HOOK FACE TRACKING
// ========================================

export default function useFaceTracking(
    enabled: boolean
) {
    const landmarkerRef =
        useRef<FaceLandmarker | null>(null);

    const lastTimestampRef = useRef(-1);

    const [ready, setReady] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    // ========================================
    // MEMUAT MODEL AI
    // ========================================

    useEffect(() => {
        if (!enabled) {
            setReady(false);
            setLoading(false);
            setError("");

            lastTimestampRef.current = -1;

            return;
        }

        let disposed = false;

        let instance: FaceLandmarker | null = null;

        async function initialize() {
            if (disposed) return;

            setLoading(true);
            setReady(false);
            setError("");

            try {
                const landmarker =
                    await createFaceLandmarker();

                // Kamera sudah dimatikan atau halaman
                // sudah ditutup ketika model selesai dimuat.
                if (disposed) {
                    landmarker.close();
                    return;
                }

                instance = landmarker;

                landmarkerRef.current = landmarker;

                lastTimestampRef.current = -1;

                setReady(true);
            } catch (err) {
                if (disposed) return;

                setReady(false);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Gagal memuat model deteksi wajah."
                );
            } finally {
                if (!disposed) {
                    setLoading(false);
                }
            }
        }

        // Menunda inisialisasi agar effect sementara
        // React Strict Mode dapat dibatalkan.
        const timer = window.setTimeout(() => {
            void initialize();
        }, 100);

        // ========================================
        // CLEANUP RESOURCE
        // ========================================

        return () => {
            disposed = true;

            window.clearTimeout(timer);

            if (landmarkerRef.current === instance) {
                landmarkerRef.current = null;
            }

            if (instance) {
                instance.close();
                instance = null;
            }

            lastTimestampRef.current = -1;
        };
    }, [enabled]);

    // ========================================
    // DETEKSI WAJAH REAL-TIME
    // ========================================

    const detectFace = useCallback(
        (
            video: HTMLVideoElement,
            timestamp: number
        ): FacePoint[] | null => {
            const landmarker =
                landmarkerRef.current;

            if (
                !landmarker ||
                video.readyState < 2 ||
                video.videoWidth <= 0 ||
                video.videoHeight <= 0 ||
                !Number.isFinite(timestamp)
            ) {
                return null;
            }

            // MediaPipe membutuhkan timestamp
            // yang selalu meningkat.
            if (
                timestamp <= lastTimestampRef.current
            ) {
                return null;
            }

            lastTimestampRef.current = timestamp;

            // Mendeteksi titik wajah dari video.
            const result = landmarker.detectForVideo(
                video,
                timestamp
            );

            const landmarks =
                result.faceLandmarks[0];

            if (
                !landmarks ||
                landmarks.length === 0
            ) {
                return null;
            }

            return landmarks;
        },
        []
    );

    // ========================================
    // RETURN HOOK
    // ========================================

    return {
        ready: enabled && ready,

        loading: enabled && loading,

        error: enabled ? error : "",

        detectFace,
    };
}