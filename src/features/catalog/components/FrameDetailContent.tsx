"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CircleAlert, RefreshCw } from "lucide-react";
import type { Frame } from "@/features/catalog/data/frames";
import FrameGallery from "@/features/catalog/components/FrameGallery";
import FrameInformationTabs from "@/features/catalog/components/FrameInformationTabs";
import FramePurchasePanel from "@/features/catalog/components/FramePurchasePanel";
import SimilarFramesSection from "@/features/catalog/components/SimilarFramesSection";
import { fetchFrameDetail } from "@/features/catalog/services/frameService";
import {
  fetchAllReviews,
  type ApiReview,
  type ReviewSummary,
} from "@/features/reviews/services/reviewService";

interface FrameDetailContentProps {
  frameId: string;
  initialFrame: Frame | null;
}

export default function FrameDetailContent({
  frameId,
  initialFrame,
}: FrameDetailContentProps) {
  const [frame, setFrame] = useState<Frame | null>(initialFrame);
  const [similarFrames, setSimilarFrames] = useState<Frame[]>([]);
  const [isLoadingFrame, setIsLoadingFrame] = useState(!initialFrame);
  const [frameError, setFrameError] = useState("");
  const [frameReloadKey, setFrameReloadKey] = useState(0);

  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [reviewSummary, setReviewSummary] = useState<ReviewSummary | null>(null);
  const [isLoadingReviews, setIsLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reloadReviews = useCallback(() => {
    setIsLoadingReviews(true);
    setReviewsError("");
    setReloadKey((key) => key + 1);
  }, []);

  const reloadFrame = useCallback(() => {
    setIsLoadingFrame(true);
    setFrameError("");
    setFrameReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetail() {
      try {
        const detail = await fetchFrameDetail(frameId, controller.signal);
        setFrame(detail.frame);
        setSimilarFrames(detail.similar);
        setFrameError("");
      } catch (error) {
        if (controller.signal.aborted) return;
        if (!initialFrame) {
          setFrameError(
            error instanceof Error
              ? error.message
              : "Frame tidak ditemukan."
          );
        }
      } finally {
        if (!controller.signal.aborted) setIsLoadingFrame(false);
      }
    }

    void loadDetail();
    return () => controller.abort();
  }, [frameId, frameReloadKey, initialFrame]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFrameReviews() {
      try {
        const result = await fetchAllReviews({
          frameId,
          signal: controller.signal,
        });
        setReviews(result.items);
        setReviewSummary(result.summary);
        setReviewsError("");
      } catch (error) {
        if (controller.signal.aborted) return;
        setReviewsError(
          error instanceof Error
            ? error.message
            : "Ulasan tidak dapat dimuat. Coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoadingReviews(false);
      }
    }

    void loadFrameReviews();
    return () => controller.abort();
  }, [frameId, reloadKey]);

  if (isLoadingFrame && !frame) {
    return (
      <div className="w-full px-4 pb-20 pt-24 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-gray-100 lg:col-span-7" />
          <div className="h-96 animate-pulse rounded-2xl bg-gray-100 lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!frame) {
    return (
      <div className="w-full px-4 pb-20 pt-28 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-lg rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <CircleAlert aria-hidden="true" className="mx-auto size-10 text-amber-600" />
          <h1 className="mt-3 font-serif text-2xl font-bold text-gray-900">
            Frame Tidak Ditemukan
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {frameError || "Frame yang Anda cari tidak tersedia di katalog."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              className="inline-flex h-10 items-center rounded-xl bg-[#0F4C4A] px-5 text-xs font-semibold text-white hover:bg-[#0a3433]"
              href="/katalog"
            >
              Kembali ke Katalog
            </Link>
            <button
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-4 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              onClick={reloadFrame}
              type="button"
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Coba Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 pb-20 pt-24 sm:px-8 lg:px-12">
      <nav className="flex flex-wrap items-center gap-2 pb-8 pt-3 text-xs text-gray-500">
        <Link href="/" className="hover:text-gray-900">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/katalog" className="hover:text-gray-900">
          Katalog Frame
        </Link>
        <span>/</span>
        <span className="font-medium text-gray-900">{frame.name}</span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
        <FrameGallery frame={frame} />
        <FramePurchasePanel
          frame={frame}
          isLoadingReviews={isLoadingReviews}
          reviewSummary={reviewSummary}
        />
      </div>

      <FrameInformationTabs
        frame={frame}
        isLoadingReviews={isLoadingReviews}
        onRetryReviews={reloadReviews}
        onReviewCreated={reloadReviews}
        reviewSummary={reviewSummary}
        reviews={reviews}
        reviewsError={reviewsError}
      />
      <SimilarFramesSection
        currentFrameId={frame.id}
        similarFrames={similarFrames}
      />
    </div>
  );
}
