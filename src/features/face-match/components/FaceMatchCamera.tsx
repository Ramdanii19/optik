"use client";

import { Camera, LoaderCircle, RotateCw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface FaceMatchCameraProps {
  onPhotoReady: (file: File) => void;
}

function getCameraErrorMessage(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return "Izin kamera belum diberikan. Izinkan akses kamera, lalu coba lagi.";
    }

    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "Kamera tidak ditemukan pada perangkat ini.";
    }

    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut, lalu coba lagi.";
    }
  }

  if (error instanceof Error && error.message === "CAMERA_UNAVAILABLE") {
    return "Browser ini tidak mendukung akses kamera. Silakan unggah foto.";
  }

  return "Kamera tidak dapat diaktifkan. Pastikan browser mengizinkan akses kamera.";
}

export default function FaceMatchCamera({
  onPhotoReady,
}: FaceMatchCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    try {
      const stream = await Promise.resolve().then(() => {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("CAMERA_UNAVAILABLE");
        }

        return navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: "user" },
        });
      });

      if (requestId !== requestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setCameraStream(stream);
      setIsStarting(false);
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setCameraError(getCameraErrorMessage(error));
      setIsStarting(false);
    }
  }, []);

  useEffect(() => {
    const startupId = window.setTimeout(() => {
      void startCamera();
    }, 0);

    return () => {
      window.clearTimeout(startupId);
      requestIdRef.current += 1;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, [startCamera]);

  useEffect(() => {
    const video = videoRef.current;
    if (!cameraStream || !video) return;

    video.srcObject = cameraStream;
    void video.play().catch(() => {
      setCameraError("Pratinjau kamera tidak dapat dimulai. Coba aktifkan kembali.");
    });
  }, [cameraStream]);

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setCameraError("Kamera belum siap. Tunggu sebentar, lalu coba lagi.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Foto tidak dapat diambil. Silakan coba kembali.");
      return;
    }

    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Foto tidak dapat disimpan. Silakan coba kembali.");
          return;
        }

        onPhotoReady(
          new File([blob], "face-match-camera.jpg", { type: "image/jpeg" }),
        );
      },
      "image/jpeg",
      0.92,
    );
  }

  function retryCamera() {
    setIsStarting(true);
    setCameraError(null);
    void startCamera();
  }

  return (
    <div className="flex flex-col items-center">
      <div className="relative aspect-[0.82] w-full max-w-[390px] overflow-hidden rounded-[26px] border border-white/15 bg-primary-dark shadow-2xl shadow-black/25 md:aspect-square">
        {cameraStream ? (
          <video
            aria-label="Pratinjau kamera wajah"
            autoPlay
            className="absolute inset-0 size-full object-cover [transform:scaleX(-1)]"
            muted
            playsInline
            ref={videoRef}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary-dark px-5 text-center text-white">
            {isStarting ? (
              <LoaderCircle
                aria-hidden="true"
                className="mb-3 size-8 animate-spin text-accent-gold"
              />
            ) : (
              <Camera aria-hidden="true" className="mb-3 size-8 text-accent-gold" />
            )}
            <p className="text-sm font-semibold">
              {isStarting ? "Mengaktifkan kamera..." : "Kamera belum aktif"}
            </p>
            {cameraError && (
              <>
                <p className="mt-2 max-w-[260px] text-xs leading-5 text-white/75">
                  {cameraError}
                </p>
                {!isStarting && (
                  <button
                    className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg bg-white px-4 text-xs font-bold text-primary-dark transition-colors hover:bg-primary-mint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    onClick={retryCamera}
                    type="button"
                  >
                    <RotateCw aria-hidden="true" className="size-3.5" />
                    Coba Lagi
                  </button>
                )}
              </>
            )}
          </div>
        )}

        {cameraStream && (
          <>
            <div className="absolute left-1/2 top-3 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/10 bg-primary-dark/75 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-primary-mint" />
              Kamera aktif
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[62%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-dashed border-white/75 shadow-[0_0_0_999px_rgba(7,45,44,0.12)]"
            >
              <span className="absolute left-1/2 top-0 h-full -translate-x-1/2 border-l border-white/25" />
              <span className="absolute left-0 top-1/2 w-full -translate-y-1/2 border-t border-white/25" />
            </div>
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary-dark/80 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur-sm">
              Posisikan wajah di dalam oval
            </span>
          </>
        )}
      </div>

      <button
        aria-label="Ambil foto"
        className="mt-1 flex size-14 items-center justify-center rounded-full border-[3px] border-accent-gold bg-white p-1.5 shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!cameraStream || isStarting}
        onClick={capturePhoto}
        type="button"
      >
        <span className="size-full rounded-full border border-primary-dark/10 bg-white" />
      </button>
    </div>
  );
}
