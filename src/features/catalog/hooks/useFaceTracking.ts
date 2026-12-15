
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

// ========================================
// KONFIGURASI STABILISASI
// ========================================

const MIN_CUTOFF = 1.5;
const BETA = 12;
const DERIVATIVE_CUTOFF = 1;
const RESET_AFTER_MS = 250;

// ========================================
// FILTER LOG MEDIAPIPE
// ========================================

let mediaPipeLogFiltered = false;

function filterMediaPipeLog() {
    if (mediaPipeLogFiltered) return;

    const originalError =
        console.error.bind(console);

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
// ONE EURO FILTER
// ========================================

class OneEuroFilter {
    private previousValue: number | null = null;

    private previousRawValue: number | null = null;

    private previousDerivative = 0;

    private previousTimestamp: number | null = null;

    private smoothingFactor(
        deltaTime: number,
        cutoff: number
    ): number {
        const r =
            2 * Math.PI * cutoff * deltaTime;

        return r / (r + 1);
    }

    private smooth(
        alpha: number,
        value: number,
        previous: number
    ): number {
        return (
            alpha * value +
            (1 - alpha) * previous
        );
    }

    filter(
        value: number,
        timestamp: number
    ): number {
        if (
            this.previousValue === null ||
            this.previousRawValue === null ||
            this.previousTimestamp === null
        ) {
            this.previousValue = value;
            this.previousRawValue = value;
            this.previousTimestamp = timestamp;

            return value;
        }

        const elapsed =
            timestamp - this.previousTimestamp;

        if (
            elapsed <= 0 ||
            elapsed > RESET_AFTER_MS
        ) {
            this.reset();

            this.previousValue = value;
            this.previousRawValue = value;
            this.previousTimestamp = timestamp;

            return value;
        }

        const deltaTime = elapsed / 1000;

        const derivative =
            (value - this.previousRawValue) /
            deltaTime;

        const derivativeAlpha =
            this.smoothingFactor(
                deltaTime,
                DERIVATIVE_CUTOFF
            );

        const filteredDerivative =
            this.smooth(
                derivativeAlpha,
                derivative,
                this.previousDerivative
            );

        const cutoff =
            MIN_CUTOFF +
            BETA * Math.abs(filteredDerivative);

        const alpha =
            this.smoothingFactor(
                deltaTime,
                cutoff
            );

        const filteredValue =
            this.smooth(
                alpha,
                value,
                this.previousValue
            );

        this.previousValue = filteredValue;

        this.previousRawValue = value;

        this.previousDerivative =
            filteredDerivative;

        this.previousTimestamp = timestamp;

        return filteredValue;
    }

    reset() {
        this.previousValue = null;
        this.previousRawValue = null;
        this.previousDerivative = 0;
        this.previousTimestamp = null;
    }
}

// ========================================
// FILTER LANDMARK WAJAH
// ========================================

interface LandmarkFilter {
    x: OneEuroFilter;
    y: OneEuroFilter;
    z: OneEuroFilter;
}

function createLandmarkFilter(): LandmarkFilter {
    return {
        x: new OneEuroFilter(),
        y: new OneEuroFilter(),
        z: new OneEuroFilter(),
    };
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
        await FilesetResolver.forVisionTasks(
            WASM_URL
        );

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

                outputFaceBlendshapes: false,

                outputFacialTransformationMatrixes: false,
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

                outputFaceBlendshapes: false,

                outputFacialTransformationMatrixes: false,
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

    const lastFaceTimestampRef = useRef(-1);

    const filtersRef =
        useRef<LandmarkFilter[]>([]);

    const lastLandmarksRef =
        useRef<FacePoint[] | null>(null);

    const [ready, setReady] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    // ========================================
    // RESET STABILISASI
    // ========================================

    const resetTracking = useCallback(() => {
        filtersRef.current = [];

        lastLandmarksRef.current = null;

        lastFaceTimestampRef.current = -1;
    }, []);

    // ========================================
    // STABILISASI LANDMARK WAJAH
    // ========================================

    const stabilizeLandmarks = useCallback(
        (
            landmarks: FacePoint[],
            timestamp: number
        ): FacePoint[] => {
            if (
                filtersRef.current.length !==
                landmarks.length
            ) {
                filtersRef.current =
                    landmarks.map(() =>
                        createLandmarkFilter()
                    );
            }

            return landmarks.map(
                (point, index) => {
                    const filter =
                        filtersRef.current[index];

                    return {
                        ...point,

                        x: filter.x.filter(
                            point.x,
                            timestamp
                        ),

                        y: filter.y.filter(
                            point.y,
                            timestamp
                        ),

                        z: filter.z.filter(
                            point.z ?? 0,
                            timestamp
                        ),
                    };
                }
            );
        },
        []
    );

    // ========================================
    // MEMUAT MODEL AI
    // ========================================

    useEffect(() => {
        if (!enabled) {
            return;
        }

        let disposed = false;

        let instance: FaceLandmarker | null =
            null;

        async function initialize() {
            if (disposed) return;

            setLoading(true);

            setReady(false);

            setError("");

            resetTracking();

            try {
                const landmarker =
                    await createFaceLandmarker();

                // Kamera dimatikan sebelum model
                // selesai dimuat.

                if (disposed) {
                    landmarker.close();
                    return;
                }

                instance = landmarker;

                landmarkerRef.current =
                    landmarker;

                lastTimestampRef.current = -1;

                resetTracking();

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

        // Mencegah inisialisasi ganda pada
        // React Strict Mode.

        const timer = window.setTimeout(() => {
            void initialize();
        }, 100);

        // ========================================
        // CLEANUP RESOURCE
        // ========================================

        return () => {
            disposed = true;

            window.clearTimeout(timer);

            if (
                landmarkerRef.current === instance
            ) {
                landmarkerRef.current = null;
            }

            if (instance) {
                instance.close();

                instance = null;
            }

            lastTimestampRef.current = -1;

            resetTracking();
        };

    }, [enabled, resetTracking]);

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
                !enabled ||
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
                timestamp <=
                lastTimestampRef.current
            ) {
                return lastLandmarksRef.current;
            }

            lastTimestampRef.current = timestamp;

            try {
                const result =
                    landmarker.detectForVideo(
                        video,
                        timestamp
                    );

                const landmarks =
                    result.faceLandmarks[0];

                // ========================================
                // WAJAH TIDAK TERDETEKSI
                // ========================================

                if (
                    !landmarks ||
                    landmarks.length === 0
                ) {
                    resetTracking();

                    return null;
                }

                // ========================================
                // RESET JIKA TRACKING TERPUTUS
                // ========================================

                if (
                    lastFaceTimestampRef.current >= 0 &&
                    timestamp -
                        lastFaceTimestampRef.current >
                        RESET_AFTER_MS
                ) {
                    resetTracking();
                }

                // ========================================
                // STABILISASI POSISI WAJAH
                // ========================================

                const stabilizedLandmarks =
                    stabilizeLandmarks(
                        landmarks,
                        timestamp
                    );

                lastFaceTimestampRef.current =
                    timestamp;

                lastLandmarksRef.current =
                    stabilizedLandmarks;

                return stabilizedLandmarks;

            } catch (err) {
                resetTracking();

                throw err;
            }
        },
        [
            enabled,
            resetTracking,
            stabilizeLandmarks,
        ]
    );

    // ========================================
    // RETURN HOOK
    // ========================================

    return {
        ready:
            enabled &&
            ready &&
            landmarkerRef.current !== null,

        loading: enabled && loading,

        error: enabled ? error : "",

        detectFace,

        resetTracking,
    };
}
