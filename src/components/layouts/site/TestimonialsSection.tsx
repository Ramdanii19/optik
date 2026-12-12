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

function getCardOffset(track: HTMLDivElement, card: Element) {
  return (
    track.scrollLeft +
    card.getBoundingClientRect().left -
    track.getBoundingClientRect().left
  );
}

function getLoopDistance(track: HTMLDivElement, itemCount: number) {
  const firstCard = track.children.item(0);
  const firstDuplicate = track.children.item(itemCount);

  if (!firstCard || !firstDuplicate) {
    return 0;
  }

  return getCardOffset(track, firstDuplicate) - getCardOffset(track, firstCard);
}

export default function TestimonialsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startScrollLeft: number;
  } | null>(null);
  const [isPaused, setIsPaused] = useState(false);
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

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = (
      event: MediaQueryList | MediaQueryListEvent
    ) => setIsPaused(event.matches);

    updateMotionPreference(mediaQuery);
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  const shouldLoop = reviews.length >= 2;

  useEffect(() => {
    if (isPaused || isDragging || !shouldLoop) {
      return;
    }

    const track = trackRef.current;

    if (!track) {
      return;
    }

    let animationFrameId = 0;
    let previousTime = 0;

    const animate = (time: number) => {
      if (previousTime > 0) {
        const loopDistance = getLoopDistance(track, reviews.length);

        if (loopDistance > 0) {
          const current = track.scrollLeft % loopDistance;
          track.scrollLeft =
            (current + (time - previousTime) * 0.024) % loopDistance;
        }
      }

      previousTime = time;
      animationFrameId = window.requestAnimationFrame(animate);
    };

    animationFrameId = window.requestAnimationFrame(animate);

    return () => window.cancelAnimationFrame(animationFrameId);
  }, [isDragging, isPaused, reviews.length, shouldLoop]);

  const averageRating =
    summary?.average !== null && summary?.average !== undefined
      ? summary.average.toFixed(1)
      : "—";
  const totalCount = summary?.count ?? reviews.length;
  const displayReviews = shouldLoop ? [...reviews, ...reviews] : reviews;

  function retryLoading() {
    setIsLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  }

  return (
    <section
      aria-labelledby="testimonials-heading"
      className="bg-page px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
      id="testimonials"
    >
      <SectionHeading
        id="testimonials-heading"
        eyebrow="TESTIMONI"
        title="Cerita Pengguna Kacamata"
        className="mb-8 items-start gap-6 text-left md:flex-col md:items-start lg:mb-10 lg:flex-row lg:items-end lg:justify-between"
        action={
          <div className="flex w-fit items-center gap-3 rounded-2xl border border-border-light bg-white px-4 py-3 shadow-sm">
            <RatingStars
              label={
                summary?.average !== null && summary?.average !== undefined
                  ? `Rata-rata rating ${summary.average} dari 5 bintang`
                  : "Belum ada rating"
              }
              rating={summary?.average ?? 0}
            />
            <div className="border-l border-border-light pl-3">
              <p className="text-sm font-bold text-ink">
                {isLoading ? "Memuat..." : `${averageRating} / 5.0`}
              </p>
              <p className="text-[10px] text-muted-foreground">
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
              className="h-[260px] animate-pulse rounded-3xl border border-border-light bg-white/80 p-6"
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
        <div className="rounded-3xl border border-border-light bg-white px-6 py-10 text-center">
          <p className="text-sm font-semibold text-ink">{loadError}</p>
          <button
            className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-main px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
            onClick={retryLoading}
            type="button"
          >
            <RefreshCw aria-hidden="true" className="size-3.5" />
            Muat Ulang Ulasan
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-3xl border border-border-light bg-white px-6 py-10 text-center">
          <p className="text-sm font-semibold text-ink">
            Belum ada ulasan pelanggan.
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Jadilah yang pertama membagikan pengalaman Anda!
          </p>
        </div>
      ) : (
        <div
          aria-label="Carousel testimoni pelanggan"
          aria-live="off"
          className={`flex gap-4 overflow-x-auto overscroll-x-contain pb-4 touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isDragging
              ? "cursor-grabbing select-none scroll-auto"
              : "cursor-grab scroll-auto"
          }`}
          id="testimonials-carousel"
          onPointerCancel={handlePointerEnd}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          ref={trackRef}
          role="region"
        >
          {displayReviews.map((review, index) => {
            const reviewIndex = index % reviews.length;
            const isDuplicate = shouldLoop && index >= reviews.length;
            const isDarkCard = reviewIndex % 2 === 0;

            return (
              <article
                aria-hidden={isDuplicate}
                aria-label={`Ulasan ${reviewIndex + 1} dari ${reviews.length}`}
                className={`flex min-h-[260px] basis-[84%] shrink-0 flex-col rounded-3xl border p-5 shadow-sm transition-shadow hover:shadow-lg sm:basis-[calc(50%-0.5rem)] sm:p-6 lg:basis-[calc((100%-2rem)/3)] ${
                  isDarkCard
                    ? "border-primary-mint/20 bg-gradient-to-br from-primary-dark via-main to-primary-light text-white"
                    : "border-border-light bg-white text-ink"
                }`}
                key={`${review.id}-${index}`}
                role="group"
              >
                <div className="flex items-center justify-between gap-3">
                  <RatingStars rating={review.rating} />
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      isDarkCard
                        ? "bg-white/10 text-primary-mint"
                        : "bg-surface-tint text-main"
                    }`}
                  >
                    <BadgeCheck aria-hidden="true" className="size-3" />
                    Terverifikasi
                  </span>
                </div>

                <blockquote
                  className={`mt-4 text-sm italic leading-6 ${
                    isDarkCard ? "text-white/90" : "text-muted-foreground"
                  }`}
                >
                  “{review.quote}”
                </blockquote>

                <div
                  className={`mt-auto flex items-center justify-between gap-3 border-t pt-4 ${
                    isDarkCard ? "border-white/15" : "border-border-light"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        isDarkCard
                          ? "border border-white/15 bg-white/10 text-primary-mint"
                          : "border border-accent-gold/15 bg-accent-gold/10 text-accent-amber"
                      }`}
                    >
                      {review.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold">{review.name}</p>
                      <p
                        className={`mt-0.5 text-[10px] ${
                          isDarkCard ? "text-white/65" : "text-muted-foreground"
                        }`}
                      >
                        {review.city || review.createdAt}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`max-w-[45%] rounded-lg px-2 py-1 text-right text-[10px] font-semibold leading-4 ${
                      isDarkCard
                        ? "border border-white/15 bg-white/10 text-white/85"
                        : "border border-accent-gold/15 bg-accent-gold/5 text-accent-amber"
                    }`}
                  >
                    {review.product}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="mt-5 flex justify-center">
        <Link
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-accent-gold/70 px-5 text-xs font-semibold text-primary-dark shadow-sm transition-colors hover:bg-accent-gold sm:text-sm"
          href="/ulasan"
        >
          {totalCount > 0
            ? `Lihat Semua Ulasan (${totalCount})`
            : "Lihat Semua Ulasan"}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
    </section>
  );
}
