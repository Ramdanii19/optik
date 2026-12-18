"use client";

import { ArrowRight, BadgeCheck, RefreshCw } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import RatingStars from "@/components/custom-ui/RatingStars";
import SectionHeading from "@/components/custom-ui/SectionHeading";
import {
  fetchReviews,
  type ApiReview,
  type ReviewSummary,
} from "@/features/reviews/services/reviewService";

export default function TestimonialsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [reviews, setReviews] = useState<ApiReview[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReviews() {
      try {
        const result = await fetchReviews({
          limit: 12,
          signal: controller.signal,
        });
        setReviews(result.items);
        setSummary(result.summary);
        setLoadError("");
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Ulasan tidak dapat dimuat. Coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadReviews();
    return () => controller.abort();
  }, [reloadKey]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    if (event.pointerType === "mouse") {
      const track = event.currentTarget;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startScrollLeft: track.scrollLeft,
      };
      track.setPointerCapture(event.pointerId);
    }

    setIsDragging(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;

    if (drag && drag.pointerId === event.pointerId) {
      event.currentTarget.scrollLeft =
        drag.startScrollLeft - (event.clientX - drag.startX);
    }
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    const track = event.currentTarget;

    if (dragRef.current?.pointerId === event.pointerId) {
      if (track.hasPointerCapture(event.pointerId)) {
        track.releasePointerCapture(event.pointerId);
      }

      dragRef.current = null;
    }

    setIsDragging(false);
  };

  const averageRating =
    summary?.average !== null && summary?.average !== undefined
      ? summary.average.toFixed(1)
      : "—";
  const totalCount = summary?.count ?? reviews.length;

  function retryLoading() {
    setIsLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  }

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="border-t border-border-light bg-page px-5 py-20 sm:px-8 lg:px-10 lg:py-24"
      id="testimonials"
    >
      <div className="mx-auto max-w-[1440px]">
      <SectionHeading
        id="testimonials-heading"
        eyebrow="Ulasan pelanggan"
        title="Cerita pengguna kacamata"
        action={
          <div className="flex w-fit items-center gap-3">
            <RatingStars
              label={
                summary?.average !== null && summary?.average !== undefined
                  ? `Rata-rata rating ${summary.average} dari 5 bintang`
                  : "Belum ada rating"
              }
              rating={summary?.average ?? 0}
            />
            <div className="border-l border-border-light pl-3">
              <p className="text-[15px] font-medium tabular-nums text-ink">
                {isLoading ? "Memuat" : `${averageRating} dari 5`}
              </p>
              <p className="text-xs text-subtle">
                {isLoading
                  ? "Mengambil data ulasan"
                  : totalCount > 0
                    ? `Berdasarkan ${totalCount} ulasan`
                    : "Belum ada ulasan"}
              </p>
            </div>
          </div>
        }
      />

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              className="h-[260px] rounded-2xl border border-border-light bg-surface p-6"
              key={index}
            >
              <div className="h-4 w-28 rounded bg-border-light" />
              <div className="mt-6 space-y-2.5">
                <div className="h-3.5 w-full rounded bg-border-light" />
                <div className="h-3.5 w-5/6 rounded bg-border-light" />
                <div className="h-3.5 w-2/3 rounded bg-border-light" />
              </div>
              <div className="mt-14 flex items-center gap-3 border-t border-border-light pt-4">
                <div className="size-10 rounded-full bg-border-light" />
                <div className="space-y-1.5">
                  <div className="h-3 w-24 rounded bg-border-light" />
                  <div className="h-2.5 w-16 rounded bg-border-light" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="rounded-2xl border border-border-light bg-surface px-6 py-10 text-center">
          <p className="text-[15px] text-ink">{loadError}</p>
          <button
            className="mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border-light bg-surface-raised px-4 text-sm text-ink transition-colors duration-150 hover:bg-surface-subtle"
            onClick={retryLoading}
            type="button"
          >
            <RefreshCw aria-hidden="true" className="size-4" strokeWidth={1.5} />
            Muat ulang ulasan
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-border-light bg-surface px-6 py-10 text-center">
          <p className="text-[15px] text-ink">Belum ada ulasan pelanggan</p>
          <p className="mt-1 text-sm text-ink-secondary">
            Ulasan pertama akan tampil di sini setelah pesanan selesai.
          </p>
        </div>
      ) : (
        <div
          aria-label="Carousel testimoni pelanggan"
          aria-live="off"
          className={`flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-4 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging ? "cursor-grabbing select-none snap-none" : "cursor-grab"
          }`}
          id="testimonials-carousel"
          onPointerCancel={handlePointerEnd}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          ref={trackRef}
          role="region"
        >
          {reviews.map((review, index) => (
            <article
              aria-label={`Ulasan ${index + 1} dari ${reviews.length}`}
              className="flex min-h-[248px] basis-[84%] shrink-0 snap-start flex-col rounded-2xl border border-border-light bg-surface p-6 sm:basis-[calc(50%-0.5rem)] lg:basis-[calc((100%-2rem)/3)]"
              key={review.id}
              role="group"
            >
              <div className="flex items-center justify-between gap-3">
                <RatingStars rating={review.rating} />
                <span className="inline-flex items-center gap-1.5 text-xs text-subtle">
                  <BadgeCheck aria-hidden="true" className="size-4" strokeWidth={1.5} />
                  Terverifikasi
                </span>
              </div>

              <blockquote className="mt-4 text-[15px] leading-6 text-ink">
                “{review.quote}”
              </blockquote>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-light pt-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-raised text-xs font-medium text-ink-secondary">
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{review.name}</p>
                    <p className="text-xs text-subtle">
                      {review.city || review.createdAt}
                    </p>
                  </div>
                </div>
                <span className="max-w-[45%] truncate text-right text-xs text-subtle">
                  {review.product}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mt-6">
        <Link
          className="group inline-flex items-center gap-2 text-[15px] text-main transition-colors duration-150 hover:text-primary-hover"
          href="/ulasan"
        >
          {totalCount > 0 ? `Lihat semua ${totalCount} ulasan` : "Lihat semua ulasan"}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.5}
          />
        </Link>
      </div>
      </div>
    </section>
  );
}
