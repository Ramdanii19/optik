"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Star } from "lucide-react";
import { reviews } from "@/features/reviews/data/reviews";

type RatingFilter = "all" | "1" | "2" | "3" | "4" | "5";
type SortOrder = "newest" | "oldest" | "highest";

function RatingStars({ rating }: { rating: number }) {
  return (
    <div
      aria-label={`Rating ${rating} dari 5 bintang`}
      className="flex items-center gap-0.5 text-accent-gold"
      role="img"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          aria-hidden="true"
          className={`size-4 ${
            rating >= index + 1
              ? "fill-current"
              : rating > index
                ? "fill-current opacity-50"
                : ""
          }`}
          key={index}
        />
      ))}
    </div>
  );
}

export default function ReviewsPageContent() {
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const filteredReviews = useMemo(() => {
    const filtered = reviews.filter((review) => {
      if (ratingFilter === "all") {
        return true;
      }

      const minimumRating = Number(ratingFilter);
      return (
        review.rating >= minimumRating && review.rating < minimumRating + 1
      );
    });

    return filtered.sort((first, second) => {
      if (sortOrder === "highest") {
        return (
          second.rating - first.rating ||
          second.createdAt.localeCompare(first.createdAt)
        );
      }

      return sortOrder === "newest"
        ? second.createdAt.localeCompare(first.createdAt)
        : first.createdAt.localeCompare(second.createdAt);
    });
  }, [ratingFilter, sortOrder]);

  return (
    <section
      aria-labelledby="reviews-heading"
      className="min-h-[70vh] bg-page px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:px-10"
    >
      <div className="mb-8">
        <Link
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-main transition-colors hover:text-accent-amber"
          href="/#testimonials"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Kembali ke beranda
        </Link>
        <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
          CONTOH TESTIMONI
        </p>
        <h1
          className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl"
          id="reviews-heading"
        >
          Semua Ulasan
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
          Jelajahi contoh pengalaman pelanggan dan saring berdasarkan rating
          atau urutan ulasan.
        </p>
      </div>

      <div className="mb-6 grid gap-4 rounded-2xl border border-border-light bg-white p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
        <div className="grid gap-2">
          <label
            className="text-xs font-semibold tracking-wide text-ink"
            htmlFor="review-rating-filter"
          >
            Filter rating
          </label>
          <select
            className="h-11 rounded-xl border border-border-light bg-page px-3 text-sm text-ink outline-none transition focus:border-main focus:ring-2 focus:ring-main/15"
            id="review-rating-filter"
            onChange={(event) =>
              setRatingFilter(event.currentTarget.value as RatingFilter)
            }
            value={ratingFilter}
          >
            <option value="all">Semua bintang</option>
            <option value="5">5 bintang</option>
            <option value="4">4 bintang</option>
            <option value="3">3 bintang</option>
            <option value="2">2 bintang</option>
            <option value="1">1 bintang</option>
          </select>
        </div>

        <div className="grid gap-2">
          <label
            className="text-xs font-semibold tracking-wide text-ink"
            htmlFor="review-sort-order"
          >
            Urutkan
          </label>
          <select
            className="h-11 rounded-xl border border-border-light bg-page px-3 text-sm text-ink outline-none transition focus:border-main focus:ring-2 focus:ring-main/15"
            id="review-sort-order"
            onChange={(event) =>
              setSortOrder(event.currentTarget.value as SortOrder)
            }
            value={sortOrder}
          >
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="highest">Rating tertinggi</option>
          </select>
        </div>

        <p
          aria-live="polite"
          className="text-sm text-muted-foreground sm:col-span-2 lg:col-span-1 lg:pb-3 lg:text-right"
        >
          Menampilkan {filteredReviews.length} dari {reviews.length} ulasan
          contoh
        </p>
      </div>

      {filteredReviews.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredReviews.map((review) => (
            <article
              className="flex min-h-[260px] flex-col rounded-3xl border border-border-light bg-white p-5 shadow-sm sm:p-6"
              key={review.name}
            >
              <div className="flex items-center justify-between gap-3">
                <RatingStars rating={review.rating} />
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-tint px-2.5 py-1 text-[10px] font-semibold text-main">
                  <BadgeCheck aria-hidden="true" className="size-3" />
                  Contoh
                </span>
              </div>

              <blockquote className="mt-4 text-sm italic leading-6 text-muted-foreground">
                “{review.quote}”
              </blockquote>

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-light pt-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-accent-gold/15 bg-accent-gold/10 text-xs font-bold text-accent-amber">
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">
                      {review.name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                      {review.city}
                    </p>
                  </div>
                </div>
                <span className="max-w-[45%] rounded-lg border border-accent-gold/15 bg-accent-gold/5 px-2 py-1 text-right text-[10px] font-semibold leading-4 text-accent-amber">
                  {review.product}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-border-light bg-white px-6 py-12 text-center">
          <p className="font-serif text-xl font-bold text-ink">
            Belum ada ulasan dengan rating ini
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Coba pilih rating lain untuk melihat ulasan yang tersedia.
          </p>
        </div>
      )}
    </section>
  );
}
