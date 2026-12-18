"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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

function toPercent(confidence: number) {
  return Math.round(confidence * 100);
}

const textButton =
  "inline-flex h-10 cursor-pointer items-center text-sm text-ink-secondary underline decoration-ink/20 underline-offset-4 transition-colors duration-150 hover:text-ink hover:decoration-ink";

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
  const activeShapeKey =
    manualShape?.shape ?? (!isRetake ? faceShape?.prediction?.shape : undefined);

  const headingTitle = isLoading
    ? "Membaca proporsi wajahmu"
    : activeShapeLabel
      ? `Frame untuk wajah ${activeShapeLabel.toLowerCase()}`
      : isRetake
        ? "Foto perlu diambil ulang"
        : "Rekomendasi frame";

  const headingDescription = isLoading
    ? "Fotomu sedang dicocokkan dengan frame di katalog."
    : activeRecommendation?.explanation ??
      activeRecommendation?.reason ??
      faceShape?.message ??
      (analyzeError || "Pilih bentuk wajah untuk melihat frame yang sesuai.");

  const candidates =
    faceShape?.display === "top2" && faceShape.top2.length > 0
      ? faceShape.top2.slice(0, 2)
      : faceShape?.prediction && !isRetake
        ? [faceShape.prediction]
        : [];

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
      <aside className="self-start lg:sticky lg:top-24">
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-raised">
          {!previewFailed ? (
            <Image
              alt="Foto wajah yang dianalisis"
              className="object-cover"
              fill
              onError={() => setPreviewFailed(true)}
              sizes="320px"
              src={photoUrl}
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-[13px] text-subtle">
              Pratinjau foto tidak didukung browser
            </div>
          )}
        </div>

        <div className="mt-6">
          <p className="text-[13px] leading-5 text-subtle">
            {manualShape
              ? "Bentuk wajah pilihanmu"
              : faceShape?.display === "top2"
                ? "Dua kemungkinan teratas"
                : "Hasil Face Match"}
          </p>

          {isLoading ? (
            <p className="mt-2 text-[15px] text-ink-secondary">Memproses foto</p>
          ) : manualShape ? (
            <p className="mt-2 font-display text-[32px] leading-none text-ink">
              {manualShape.label}
            </p>
          ) : candidates.length > 0 ? (
            <dl className="mt-3 grid gap-4">
              {candidates.map((candidate, index) => {
                const percent = toPercent(candidate.confidence);
                const isTop2 = faceShape?.display === "top2";

                return (
                  <div key={candidate.shape}>
                    <div className="flex items-baseline justify-between gap-3">
                      <dt
                        className={
                          index === 0
                            ? "font-display text-[32px] leading-none text-ink"
                            : "text-[15px] leading-6 text-ink-secondary"
                        }
                      >
                        {isTop2 ? (
                          <button
                            className="cursor-pointer underline decoration-transparent underline-offset-4 transition-colors duration-150 hover:decoration-current"
                            onClick={() =>
                              void handleSelectShape({
                                shape: candidate.shape,
                                label: candidate.label,
                              })
                            }
                            type="button"
                          >
                            {candidate.label}
                          </button>
                        ) : (
                          candidate.label
                        )}
                      </dt>
                      <dd className="text-[13px] tabular-nums text-subtle">{percent}%</dd>
                    </div>
                    <div className="mt-2 h-1 rounded-full bg-surface-raised">
                      <div
                        className={`h-1 rounded-full ${index === 0 ? "bg-main" : "bg-subtle/40"}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </dl>
          ) : faceShape ? (
            <p className="mt-2 text-[15px] font-medium text-ink">Wajah belum terbaca jelas</p>
          ) : (
            <p className="mt-2 text-[15px] font-medium text-ink">Analisis belum berhasil</p>
          )}

          {!isLoading && !manualShape && faceShape?.message && (
            <p className="mt-4 text-sm leading-[22px] text-ink-secondary">{faceShape.message}</p>
          )}

          {!isLoading && faceShape && faceShape.warnings.length > 0 && (
            <ul className="mt-4 grid gap-1 border-l-2 border-accent-gold/60 pl-3 text-[13px] leading-5 text-ink-secondary">
              {faceShape.warnings.map((warning, index) => (
                <li key={index}>{warning}</li>
              ))}
            </ul>
          )}
        </div>

        {!isLoading && (
          <fieldset className="mt-6 border-t border-border-light pt-5">
            <legend className="sr-only">Pilih bentuk wajah sendiri</legend>
            <p className="text-[13px] leading-5 text-subtle">Bukan bentuk ini? Pilih sendiri</p>
            <div className="mt-3 grid grid-cols-5 gap-1 rounded-[10px] bg-surface-raised p-1">
              {shapeChoices.map((choice) => {
                const isActive = activeShapeKey === choice.shape;

                return (
                  <button
                    aria-pressed={isActive}
                    className={`h-8 cursor-pointer rounded-md px-1 text-[13px] transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                      isActive
                        ? "bg-surface text-ink shadow-[0_1px_2px_rgba(31,27,22,0.08)]"
                        : "text-ink-secondary hover:text-ink"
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
              <p className="mt-2 text-[13px] text-[#b42318]" role="alert">
                {recommendError}
              </p>
            )}
          </fieldset>
        )}

        <div className="mt-5 flex flex-col items-start">
          <button className={textButton} onClick={onScanAnother} type="button">
            Ganti foto
          </button>
          <p className="text-[13px] leading-5 text-subtle">
            Foto diproses sementara di memori dan tidak disimpan di server.
          </p>
        </div>
      </aside>

      <div className="min-w-0">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <p className="text-[13px] leading-5 text-subtle">Rekomendasi Face Match</p>
            <h1
              className="mt-3 font-display text-[32px] font-normal leading-[1.1] tracking-[-0.01em] text-ink sm:text-[40px]"
              id="face-match-recommendations-title"
            >
              {headingTitle}
            </h1>
            <p className="mt-3 max-w-[44rem] text-[15px] leading-6 text-ink-secondary">
              {headingDescription}
            </p>
          </div>
          {!isLoading && !isRecommending && activeFrames.length > 0 && (
            <p className="shrink-0 text-[13px] tabular-nums text-subtle">
              {activeFrames.length} frame
            </p>
          )}
        </div>

        {isLoading || isRecommending ? (
          <div aria-busy="true" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                className="rounded-xl border border-border-light bg-surface p-2"
                key={index}
              >
                <div className="aspect-[4/3] animate-pulse rounded-lg bg-surface-raised" />
                <div className="mx-2 mt-4 h-4 w-3/4 rounded bg-surface-raised" />
                <div className="mx-2 mb-4 mt-2 h-3 w-1/2 rounded bg-surface-raised" />
              </div>
            ))}
          </div>
        ) : analyzeError && !manualRecommendation ? (
          <div className="rounded-xl border border-border-light bg-surface px-6 py-10">
            <p className="text-[15px] font-medium text-ink">Analisis foto belum berhasil</p>
            <p className="mt-1 max-w-md text-sm leading-[22px] text-ink-secondary">
              {analyzeError}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <button
                className="inline-flex h-10 cursor-pointer items-center rounded-[10px] bg-main px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-primary-hover"
                onClick={retryAnalysis}
                type="button"
              >
                Coba analisis lagi
              </button>
              <button className={textButton} onClick={onScanAnother} type="button">
                Ganti foto
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-8">
            {activeRecommendation &&
              (activeRecommendation.styles.length > 0 ||
                activeRecommendation.avoidStyles.length > 0) && (
                <dl className="grid gap-x-10 gap-y-4 border-y border-border-light py-5 sm:grid-cols-2">
                  {activeRecommendation.styles.length > 0 && (
                    <div>
                      <dt className="text-[13px] leading-5 text-subtle">Gaya yang cocok</dt>
                      <dd className="mt-1 text-[15px] leading-6 text-ink">
                        {activeRecommendation.styles.map((item) => item.name).join(", ")}
                      </dd>
                    </div>
                  )}
                  {activeRecommendation.avoidStyles.length > 0 && (
                    <div>
                      <dt className="text-[13px] leading-5 text-subtle">Sebaiknya dihindari</dt>
                      <dd className="mt-1 text-[15px] leading-6 text-ink-secondary">
                        {activeRecommendation.avoidStyles.map((item) => item.name).join(", ")}
                      </dd>
                    </div>
                  )}
                  {activeRecommendation.explanation &&
                    activeRecommendation.reason !== activeRecommendation.explanation && (
                      <p className="text-sm leading-[22px] text-ink-secondary sm:col-span-2">
                        {activeRecommendation.reason}
                      </p>
                    )}
                </dl>
              )}

            {activeFrames.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {activeFrames.map((frame) => (
                  <div className="flex flex-col" key={frame.id}>
                    <FrameCard frame={frame} />
                    <p className="mt-2 flex justify-between px-1 text-xs tabular-nums text-subtle">
                      <span>
                        {frame.match.matchedStyle
                          ? "Gayanya cocok untuk wajahmu"
                          : "Sesuai bentuk wajah"}
                      </span>
                      <span>Skor {frame.match.score}</span>
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border-light bg-surface px-6 py-10">
                <p className="text-[15px] font-medium text-ink">
                  {isRetake
                    ? "Ambil ulang foto atau pilih bentuk wajah sendiri"
                    : "Belum ada frame yang cocok di katalog"}
                </p>
                <p className="mt-1 max-w-md text-sm leading-[22px] text-ink-secondary">
                  {isRetake
                    ? "Pastikan wajah menghadap depan, cahaya merata, dan kacamata dilepas."
                    : "Coba pilih bentuk wajah lain di panel kiri."}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
