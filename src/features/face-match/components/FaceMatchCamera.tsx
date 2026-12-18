"use client";

import {
  type ChangeEvent,
  type DragEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  FACE_PHOTO_ACCEPT,
  validateFacePhoto,
} from "@/features/face-match/components/FaceMatchPhotoUploader";

interface FaceMatchCameraProps {
  onPhotoReady: (file: File) => void;
}

type CameraState = "idle" | "starting" | "live" | "error";

function getCameraErrorMessage(error: unknown) {
  if (error instanceof DOMException) {
    if (error.name === "NotAllowedError" || error.name === "PermissionDeniedError") {
      return "Izin kamera ditolak. Izinkan kamera lewat ikon di address bar browser, lalu coba lagi, atau unggah foto saja.";
    }

    if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      return "Perangkat ini tidak punya kamera yang bisa dipakai. Unggah foto saja.";
    }

    if (error.name === "NotReadableError" || error.name === "TrackStartError") {
      return "Kamera sedang dipakai aplikasi lain. Tutup aplikasinya, lalu coba lagi.";
    }
  }

  if (error instanceof Error && error.message === "CAMERA_UNAVAILABLE") {
    return "Browser ini tidak mendukung kamera. Unggah foto saja.";
  }

  return "Kamera tidak bisa dinyalakan. Coba lagi atau unggah foto.";
}

const buttonPrimary =
  "inline-flex h-11 items-center justify-center rounded-[10px] bg-main px-5 text-[15px] font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] transition-[background-color,transform] duration-150 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";
const buttonSecondary =
  "inline-flex h-11 items-center justify-center rounded-[10px] border border-border-light bg-surface px-5 text-[15px] text-ink transition-[background-color,transform] duration-150 hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main active:scale-[0.98]";

export default function FaceMatchCamera({ onPhotoReady }: FaceMatchCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestIdRef = useRef(0);
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const stopCamera = useCallback(() => {
    requestIdRef.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraStream(null);
  }, []);

  const startCamera = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setCameraError(null);
    setCameraState("starting");

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("CAMERA_UNAVAILABLE");
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user" },
      });

      if (requestId !== requestIdRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setCameraStream(stream);
      setCameraState("live");
    } catch (error) {
      if (requestId !== requestIdRef.current) return;
      setCameraError(getCameraErrorMessage(error));
      setCameraState("error");
    }
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  useEffect(() => {
    const video = videoRef.current;
    if (!cameraStream || !video) return;

    video.srcObject = cameraStream;
    void video.play().catch(() => {
      setCameraError("Pratinjau kamera tidak bisa dimulai. Coba lagi.");
      setCameraState("error");
    });
  }, [cameraStream]);

  function selectFile(file: File | undefined) {
    if (!file) return;
    const error = validateFacePhoto(file);
    setFileError(error);
    if (error) return;
    stopCamera();
    onPhotoReady(file);
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    selectFile(event.currentTarget.files?.[0]);
    event.currentTarget.value = "";
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    selectFile(event.dataTransfer.files[0]);
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) {
      setFileError("Kamera belum siap. Tunggu sebentar, lalu ambil lagi.");
      return;
    }

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setFileError("Foto tidak bisa diambil. Coba lagi.");
      return;
    }

    context.translate(canvas.width, 0);
    context.scale(-1, 1);
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setFileError("Foto tidak bisa disimpan. Coba lagi.");
          return;
        }
        stopCamera();
        onPhotoReady(new File([blob], "face-match-camera.jpg", { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.92,
    );
  }

  const isLive = cameraState === "live" && cameraStream !== null;

  return (
    <div className="w-full">
      <input
        accept={FACE_PHOTO_ACCEPT}
        aria-label="Pilih foto wajah"
        className="sr-only"
        onChange={handleInputChange}
        ref={fileInputRef}
        tabIndex={-1}
        type="file"
      />

      <div
        className={`relative aspect-[4/5] w-full overflow-hidden rounded-[20px] border transition-colors duration-150 ${
          isDragging ? "border-main bg-surface-tint" : "border-border-light bg-surface-raised"
        }`}
        onDragLeave={() => setIsDragging(false)}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDrop={handleDrop}
      >
        {isLive && (
          <video
            aria-label="Pratinjau kamera"
            autoPlay
            className="absolute inset-0 size-full object-cover [transform:scaleX(-1)]"
            muted
            playsInline
            ref={videoRef}
          />
        )}

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full"
          preserveAspectRatio="none"
          viewBox="0 0 100 125"
        >
          {isLive && (
            <path
              d="M0 0H100V125H0Z M50 18a29 39 0 1 0 0.001 0Z"
              fill="rgba(31,27,22,0.42)"
              fillRule="evenodd"
            />
          )}
          <ellipse
            cx="50"
            cy="57"
            fill="none"
            rx="29"
            ry="39"
            stroke={isLive ? "rgba(255,255,255,0.9)" : "rgba(31,27,22,0.28)"}
            strokeWidth="0.4"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {isLive ? (
          <p className="absolute inset-x-0 bottom-5 text-center text-sm text-white">
            Posisikan wajah di dalam oval
          </p>
        ) : (
          <div className="absolute inset-x-0 bottom-0 px-6 pb-6 text-center sm:px-10 sm:pb-8">
            {cameraState === "starting" ? (
              <>
                <p className="text-[15px] font-medium text-ink">Menunggu izin kamera</p>
                <p className="mt-1 text-sm leading-[22px] text-ink-secondary">
                  Pilih Izinkan di jendela yang muncul dari browser.
                </p>
              </>
            ) : cameraState === "error" ? (
              <>
                <p className="text-[15px] font-medium text-ink">Kamera tidak bisa dipakai</p>
                <p className="mx-auto mt-1 max-w-[22rem] text-sm leading-[22px] text-ink-secondary">
                  {cameraError}
                </p>
              </>
            ) : (
              <>
                <p className="text-[15px] font-medium text-ink">Foto wajah dari depan</p>
                <p className="mx-auto mt-1 max-w-[22rem] text-sm leading-[22px] text-ink-secondary">
                  Nyalakan kamera, browser akan meminta izin dulu. Atau tarik foto ke
                  kotak ini.
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        {isLive ? (
          <button className={buttonPrimary} onClick={capturePhoto} type="button">
            Ambil foto
          </button>
        ) : (
          <button
            className={buttonPrimary}
            disabled={cameraState === "starting"}
            onClick={() => void startCamera()}
            type="button"
          >
            {cameraState === "error" ? "Coba nyalakan lagi" : "Nyalakan kamera"}
          </button>
        )}
        <button
          className={buttonSecondary}
          onClick={() => fileInputRef.current?.click()}
          type="button"
        >
          Unggah foto
        </button>
        {isLive && (
          <button
            className="inline-flex h-11 items-center px-2 text-[15px] text-ink-secondary underline decoration-ink/20 underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-ink"
            onClick={() => {
              stopCamera();
              setCameraState("idle");
            }}
            type="button"
          >
            Matikan kamera
          </button>
        )}
      </div>

      <p className="mt-3 text-[13px] leading-5 text-subtle">
        JPG, PNG, atau WEBP, maksimal 8 MB
      </p>

      {fileError && (
        <p className="mt-3 text-sm leading-[22px] text-[#b42318]" role="alert">
          {fileError}
        </p>
      )}
    </div>
  );
}
