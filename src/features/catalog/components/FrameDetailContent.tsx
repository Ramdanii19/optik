"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Frame } from "@/features/catalog/data/frames";
import FrameGallery from "@/features/catalog/components/FrameGallery";
import FrameInformationTabs from "@/features/catalog/components/FrameInformationTabs";
import FramePurchasePanel from "@/features/catalog/components/FramePurchasePanel";
import SimilarFramesSection from "@/features/catalog/components/SimilarFramesSection";
import {
  fetchAllReviews,
  type ApiReview,
  type ReviewSummary,
} from "@/features/reviews/services/reviewService";

export default function FrameDetailContent({ frame }: { frame: Frame }) {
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

  useEffect(() => {
    const controller = new AbortController();

    async function loadFrameReviews() {
      try {
        const result = await fetchAllReviews({
          frameId: frame.id,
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
  }, [frame.id, reloadKey]);

  return (
    <main className="w-full px-4 pb-20 pt-24 sm:px-8 lg:px-12">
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
      <SimilarFramesSection currentFrameId={frame.id} />
    </main>
  );
}
