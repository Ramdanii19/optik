"use client";

import Image from "next/image";
import {
  AlertCircle,
  Camera,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import SectionHeading from "@/components/custom-ui/SectionHeading";
import FrameCard from "@/components/custom-ui/FrameCard";
import {
  analyzeFaceMatch,
  DEFAULT_FACE_SHAPE_CHOICES,
  recommendFaceShape,
  type FaceMatchAnalyzeResponse,
  type FaceMatchFrame,
  type FaceMatchRecommendation,
  type FaceShapeChoice,
} from "@/features/face-match/services/faceMatchService";

interface FaceMatchRecommendationsProps {
  photoFile: File;
  photoUrl: string;
  onScanAnother: () => void;
}

function formatConfidence(confidence: number) {
  return `${Math.round(confidence * 100)}%`;
}

export default function FaceMatchRecommendations({
  photoFile,
  photoUrl,
  onScanAnother,
}: FaceMatchRecommendationsProps) {
  const [previewFailed, setPreviewFailed] = useState(false);
  const [analysis, setAnalysis] = useState<FaceMatchAnalyzeResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [analyzeError, setAnalyzeError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [manualShape, setManualShape] = useState<FaceShapeChoice | null>(null);
  const [manualRecommendation, setManualRecommendation] =
    useState<FaceMatchRecommendation | null>(null);
  const [manualFrames, setManualFrames] = useState<FaceMatchFrame[] | null>(null);
  const [isRecommending, setIsRecommending] = useState(false);
  const [recommendError, setRecommendError] = useState("");
  const recommendAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function runAnalysis() {
      try {
        const result = await analyzeFaceMatch(photoFile, {
          explain: true,
          signal: controller.signal,
        });
        setAnalysis(result);
        setAnalyzeError("");
      } catch (error) {
        if (controller.signal.aborted) return;
        setAnalyzeError(
          error instanceof Error
            ? error.message
            : "Analisis Face Match gagal. Coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void runAnalysis();
    return () => {
      controller.abort();
      recommendAbortRef.current?.abort();
    };
  }, [photoFile, reloadKey]);

  function retryAnalysis() {
    recommendAbortRef.current?.abort();
    setManualShape(null);
    setManualRecommendation(null);
    setManualFrames(null);
    setRecommendError("");
    setAnalyzeError("");
    setIsLoading(true);
    setReloadKey((key) => key + 1);
  }

  async function handleSelectShape(choice: FaceShapeChoice) {
    recommendAbortRef.current?.abort();
    const controller = new AbortController();
    recommendAbortRef.current = controller;

    setManualShape(choice);
    setIsRecommending(true);
    setRecommendError("");

    try {
      const result = await recommendFaceShape(choice.shape, {
        explain: true,
        signal: controller.signal,
      });
      setManualShape(result.shape);
      setManualRecommendation(result.recommendation);
      setManualFrames(result.frames);
    } catch (error) {
      if (controller.signal.aborted) return;
      setRecommendError(
        error instanceof Error
          ? error.message
          : "Gagal memuat rekomendasi untuk bentuk wajah tersebut."
      );
    } finally {
      if (!controller.signal.aborted) setIsRecommending(false);
    }
  }

  const faceShape = analysis?.faceShape ?? null;
  const activeRecommendation = manualRecommendation ?? analysis?.recommendation ?? null;
  const activeFrames = manualFrames ?? analysis?.frames ?? [];
  const shapeChoices = faceShape?.choices.length
    ? faceShape.choices
    : DEFAULT_FACE_SHAPE_CHOICES;

  const isRetake =
    !manualShape &&
    faceShape !== null &&
    (faceShape.display === "retake" || faceShape.status === "no_face");

  const activeShapeLabel =
    manualShape?.label ?? faceShape?.prediction?.label ?? null;

  const headingTitle = isLoading
    ? "Menganalisis Wajah Anda..."
    : activeShapeLabel
      ? `Rekomendasi Frame untuk Wajah ${activeShapeLabel}`
      : isRetake
        ? "Foto Perlu Diambil Ulang"
        : "Rekomendasi Frame";

  const headingDescription = isLoading
    ? "AI sedang mengenali proporsi wajah Anda dan mencocokkan frame terbaik dari katalog."
    : activeRecommendation?.explanation ??
      activeRecommendation?.reason ??
      faceShape?.message ??
      (analyzeError ||
        "Pilih bentuk wajah di samping untuk melihat rekomendasi frame yang sesuai.");

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[272px_minmax(0,1fr)]">
      <aside className="self-start rounded-2xl border border-border-light bg-white p-4 shadow-sm lg:sticky lg:top-28">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-surface-tint">
          {!previewFailed ? (
            <Image
              alt="Foto wajah yang dipilih"
              className="object-cover"
              fill
              onError={() => setPreviewFailed(true)}
              sizes="272px"
              src={photoUrl}
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-xs text-muted-foreground">
              Pratinjau foto tidak didukung browser.
            </div>
          )}
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-accent-amber">
            {manualShape
              ? "Bentuk Wajah Pilihan"
              : faceShape?.display === "top2"
                ? "2 Kemungkinan Teratas"
                : "Hasil Analisis AI"}
          </p>

          {isLoading ? (
            <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-primary-dark">
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Memproses foto...
            </div>
          ) : manualShape ? (
            <div className="mt-1">
              <h2 className="font-serif text-2xl font-bold text-primary-dark">
                {manualShape.label}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Menampilkan rekomendasi berdasarkan pilihan Anda.
              </p>
            </div>
          ) : faceShape ? (
            <>
              {faceShape.display === "top2" && faceShape.top2.length > 0 ? (
                <div className="mt-2 space-y-2">
                  {faceShape.top2.slice(0, 2).map((candidate) => (
                    <button
                      className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-border-light bg-surface-tint px-3 py-2 text-left transition-colors hover:border-main"
                      key={candidate.shape}
                      onClick={() =>
                        void handleSelectShape({
                          shape: candidate.shape,
                          label: candidate.label,
                        })
                      }
                      type="button"
                    >
                      <span className="font-serif text-base font-bold text-primary-dark">
                        {candidate.label}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-main">
                        {formatConfidence(candidate.confidence)}
                      </span>
                    </button>
                  ))}
                  <p className="text-[11px] leading-4 text-muted-foreground">
                    {faceShape.message}
                  </p>
                </div>
              ) : faceShape.prediction && !isRetake ? (
                <div className="mt-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-serif text-2xl font-bold text-primary-dark">
                      {faceShape.prediction.label}
                    </h2>
                    <span className="rounded-full bg-surface-tint px-2.5 py-0.5 text-xs font-bold text-main">
                      {formatConfidence(faceShape.prediction.confidence)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                    {faceShape.message}
                  </p>
                </div>
              ) : (
                <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900">
                  <p className="font-semibold">Wajah belum terbaca jelas</p>
                  <p className="mt-1">{faceShape.message}</p>
                </div>
              )}

              {faceShape.warnings.length > 0 && (
                <ul className="mt-2.5 space-y-1 rounded-xl bg-amber-50/80 p-2.5 text-[11px] leading-4 text-amber-900">
                  {faceShape.warnings.map((warning, index) => (
                    <li key={index}>• {warning}</li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <div className="mt-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-5 text-red-700">
              {analyzeError}
            </div>
          )}
        </div>

        {!isLoading && (
          <div className="mt-4 border-t border-border-light pt-4">
            <p className="text-[11px] font-semibold text-ink">
              Atau pilih bentuk wajah sendiri:
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {shapeChoices.map((choice) => {
                const isActive =
                  manualShape?.shape === choice.shape ||
                  (!manualShape &&
                    !isRetake &&
                    faceShape?.prediction?.shape === choice.shape);

                return (
                  <button
                    className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                      isActive
                        ? "border-main bg-main text-white"
                        : "border-border-light bg-page text-ink hover:border-main hover:text-main"
                    }`}
                    disabled={isRecommending}
                    key={choice.shape}
                    onClick={() => void handleSelectShape(choice)}
                    type="button"
                  >
                    {choice.label}
                  </button>
                );
              })}
            </div>
            {recommendError && (
              <p className="mt-2 text-[11px] font-medium text-red-600">
                {recommendError}
              </p>
            )}
          </div>
        )}

        <button
          className="mt-4 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary/10 px-3 text-xs font-semibold text-primary-dark transition-colors hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          onClick={onScanAnother}
          type="button"
        >
          <Camera aria-hidden="true" className="size-4" />
          Scan Ulang Foto Wajah
        </button>

        <p className="mt-3 flex items-start gap-2 text-[10px] leading-4 text-muted-foreground">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0 text-accent-amber"
          />
          Foto diproses sementara di memori dan tidak disimpan di server.
        </p>
      </aside>

      <div className="min-w-0">
        <SectionHeading
          className="mb-4 lg:sticky lg:top-20 lg:z-40 lg:bg-surface-tint lg:py-3 lg:shadow-sm"
          description={headingDescription}
          descriptionClassName="w-full"
          eyebrow="REKOMENDASI AI FACE MATCH"
          id="face-match-recommendations-title"
          title={headingTitle}
          action={
            !isLoading && !isRecommending && activeFrames.length > 0 ? (
              <span className="text-xs text-muted-foreground">
                Menampilkan {activeFrames.length} frame
              </span>
            ) : undefined
          }
        />

        {isLoading || isRecommending ? (
          <div className="space-y-6">
            <div className="h-28 animate-pulse rounded-2xl border border-border-light bg-white p-5" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div
                  className="h-80 animate-pulse rounded-2xl border border-border-light bg-white p-4"
                  key={index}
                >
                  <div className="aspect-[4/3] rounded-xl bg-surface-tint" />
                  <div className="mt-4 h-4 w-3/4 rounded bg-border-light" />
                  <div className="mt-2 h-3 w-full rounded bg-border-light" />
                </div>
              ))}
            </div>
          </div>
        ) : analyzeError && !manualRecommendation ? (
          <div className="rounded-3xl border border-border-light bg-white p-8 text-center shadow-sm">
            <AlertCircle
              aria-hidden="true"
              className="mx-auto size-10 text-accent-amber"
            />
            <h3 className="mt-3 font-serif text-xl font-bold text-ink">
              Analisis Foto Belum Berhasil
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {analyzeError}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-main px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                onClick={retryAnalysis}
                type="button"
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                Coba Analisis Lagi
              </button>
              <button
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-border-light bg-page px-4 text-xs font-semibold text-ink transition-colors hover:border-main"
                onClick={onScanAnother}
                type="button"
              >
                <Camera aria-hidden="true" className="size-4" />
                Ganti Foto
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {activeRecommendation && (
              <div className="rounded-2xl border border-border-light bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-main">
                      <Sparkles aria-hidden="true" className="size-4 text-accent-gold" />
                      Gaya Frame yang Direkomendasikan
                    </div>
                    {activeRecommendation.explanation &&
                      activeRecommendation.reason !==
                        activeRecommendation.explanation && (
                        <p className="text-xs leading-5 text-muted-foreground">
                          {activeRecommendation.reason}
                        </p>
                      )}
                  </div>

                  {activeRecommendation.explanationSource && (
                    <span className="rounded-full bg-surface-tint px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-main">
                      Penjelasan: {activeRecommendation.explanationSource}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {activeRecommendation.styles.map((item) => (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border border-main/20 bg-surface-tint px-3 py-1 text-xs font-semibold text-main"
                      key={item.style}
                    >
                      {item.name}
                    </span>
                  ))}
                  {activeRecommendation.avoidStyles.map((item) => (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border border-border-light bg-page px-3 py-1 text-xs text-muted-foreground line-through"
                      key={item.style}
                      title="Gaya yang sebaiknya dihindari"
                    >
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeFrames.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {activeFrames.map((frame) => (
                  <div className="flex flex-col gap-2" key={frame.id}>
                    <FrameCard frame={frame} />
                    <div className="flex items-center justify-between px-1 text-[11px] text-muted-foreground">
                      <span>
                        {frame.match.matchedStyle
                          ? "Gaya cocok untuk wajah Anda"
                          : "Sesuai bentuk wajah"}
                      </span>
                      <span className="font-mono font-semibold text-main">
                        Skor {frame.match.score}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-border-light bg-white p-8 text-center shadow-sm">
                <p className="font-serif text-xl font-bold text-ink">
                  {isRetake
                    ? "Silakan ambil ulang foto atau pilih bentuk wajah"
                    : "Belum ada frame yang cocok di katalog"}
                </p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {isRetake
                    ? "Pastikan wajah terlihat jelas menghadap depan, pencahayaan merata, dan lepas kacamata."
                    : "Anda bisa mencoba memilih bentuk wajah lain di panel sebelah kiri."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
