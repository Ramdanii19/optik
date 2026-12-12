"use client";

import { useState } from "react";
import { RefreshCw, Ruler } from "lucide-react";
import RatingStars from "@/components/custom-ui/RatingStars";
import type { Frame } from "@/features/catalog/data/frames";
import {
  frameDetailTabs,
  frameLensTypes,
  frameOrderSteps,
  prescriptionTerms,
  type FrameDetailTab,
} from "@/features/catalog/data/frameDetail";
import ReviewForm from "@/features/reviews/components/ReviewForm";
import type {
  ApiReview,
  ReviewSummary,
} from "@/features/reviews/services/reviewService";

interface SpecificationRow {
  label: string;
  value: string;
  mono?: boolean;
}

function SpecificationsTab({ frame }: { frame: Frame }) {
  const [lensWidth, bridge, temple] = frame.size.split("-");
  const specs: SpecificationRow[] = [
    { label: "Lebar lensa", value: `${lensWidth} mm`, mono: true },
    { label: "Jembatan", value: `${bridge} mm`, mono: true },
    { label: "Panjang gagang", value: `${temple} mm`, mono: true },
    { label: "Material", value: frame.material },
    ...(frame.weight
      ? [{ label: "Berat", value: frame.weight, mono: true }]
      : []),
    ...(frame.shape ? [{ label: "Bentuk", value: frame.shape }] : []),
    ...(frame.color ? [{ label: "Warna", value: frame.color }] : []),
  ];

  return (
    <div className="grid grid-cols-1 items-start gap-8 text-sm lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-7">
        <h3 className="mb-4 text-base font-bold text-gray-900">
          Spesifikasi Teknis Frame
        </h3>
        <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white">
          {specs.map((row, index) => (
            <div
              key={row.label}
              className={`flex items-center justify-between gap-4 px-4 py-3 text-xs ${
                index % 2 === 0 ? "bg-gray-50/70" : ""
              }`}
            >
              <span className="font-medium text-gray-600">{row.label}</span>
              <span
                className={`text-right font-semibold text-gray-900 ${
                  row.mono ? "font-mono" : ""
                }`}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-gray-500">
          Kode ukuran {frame.size} tercetak di dalam gagang kacamata.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-[#F1EEE6]/40 p-6 lg:col-span-5">
        <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-900">
          <Ruler size={18} className="text-[#0F4C4A]" />
          Panduan Ukuran
        </h4>
        <ul className="space-y-2 text-xs text-gray-700">
          <li>• Lihat kode di dalam gagang kacamata lama Anda</li>
          <li>• Bandingkan ukuran frame dengan kacamata lama Anda</li>
          <li>
            • Ragu?{" "}
            <a
              href="https://wa.me/6281279001979"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#0F4C4A] underline underline-offset-2"
            >
              Tanya optik via WhatsApp
            </a>
          </li>
        </ul>
      </div>
    </div>
  );
}

interface ReviewsTabProps {
  frame: Frame;
  reviews: ApiReview[];
  summary: ReviewSummary | null;
  isLoading: boolean;
  error: string;
  onRetry: () => void;
  onReviewCreated: () => void;
}

function ReviewsTab({
  frame,
  reviews,
  summary,
  isLoading,
  error,
  onRetry,
  onReviewCreated,
}: ReviewsTabProps) {
  const distribution = summary?.distribution ?? [5, 4, 3, 2, 1].map((star) => ({
    star,
    percent: 0,
  }));

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="flex flex-col gap-6 lg:col-span-8">
        <div className="border-b border-gray-100 pb-2">
          <h3 className="text-base font-bold text-gray-900">Ulasan Pelanggan</h3>
          <span className="text-xs text-gray-500">
            {isLoading
              ? `Memuat ulasan untuk ${frame.name}...`
              : `${summary?.count ?? reviews.length} ulasan untuk ${frame.name}`}
          </span>
        </div>

        <ReviewForm
          frameId={frame.id}
          frameName={frame.name}
          onSuccess={onReviewCreated}
        />

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                className="animate-pulse rounded-2xl border border-gray-100 p-4"
                key={index}
              >
                <div className="h-3.5 w-32 rounded bg-gray-200" />
                <div className="mt-3 h-3 w-full rounded bg-gray-100" />
                <div className="mt-1.5 h-3 w-3/4 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 text-center">
            <p className="text-xs font-medium text-gray-700">{error}</p>
            <button
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0F4C4A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0a3433]"
              onClick={onRetry}
              type="button"
            >
              <RefreshCw aria-hidden="true" className="size-3.5" />
              Muat Ulang
            </button>
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-6 text-center">
            <p className="text-sm font-semibold text-gray-900">
              Belum ada ulasan untuk frame ini
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Bagikan pengalaman Anda memakai {frame.name}.
            </p>
          </div>
        ) : (
          reviews.map((review) => (
            <div
              key={review.id}
              className="flex items-start gap-3.5 border-b border-gray-100 pb-6"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
                {review.initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-gray-900">
                    {review.name}
                    {review.city ? (
                      <span className="ml-1.5 font-normal text-gray-400">
                        • {review.city}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-[11px] text-gray-400">
                    {review.createdAt}
                  </span>
                </div>
                <div className="mt-1">
                  <RatingStars
                    className="text-amber-400"
                    rating={review.rating}
                    sizeClassName="size-3.5"
                  />
                </div>
                <p className="mt-2 text-xs font-medium leading-relaxed text-gray-700">
                  {review.quote}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-4">
        <div className="flex items-end gap-2">
          <span className="text-4xl font-extrabold text-gray-900">
            {summary?.average !== null && summary?.average !== undefined
              ? summary.average.toFixed(1).replace(".", ",")
              : "—"}
          </span>
          <span className="pb-1 text-xs text-gray-500">
            / 5.0 dari {summary?.count ?? 0} ulasan
          </span>
        </div>
        <div className="mt-2">
          <RatingStars
            className="text-amber-400"
            rating={summary?.average ?? 0}
          />
        </div>
        <div className="mt-4 space-y-2">
          {distribution.map((bar) => (
            <div
              key={bar.star}
              className="flex items-center gap-2 text-[11px] text-gray-600"
            >
              <span className="w-14 shrink-0">{bar.star} bintang</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{ width: `${bar.percent}%` }}
                />
              </div>
              <span className="w-8 text-right">{bar.percent}%</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LensesTab() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="mb-1 text-base font-bold text-gray-900">
          Cara Membaca Resep (SPH, CYL, AXIS, PD)
        </h3>
        <p className="mb-4 text-xs text-gray-500">
          Resep dokter mata atau optometris biasanya memuat empat parameter
          utama:
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {prescriptionTerms.map((term) => (
            <div key={term.title} className="rounded-xl bg-gray-50 p-4">
              <p className="font-mono text-[11px] font-bold text-gray-900">
                {term.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                {term.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 text-base font-bold text-gray-900">Jenis Lensa</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {frameLensTypes.map((lens) => (
            <div
              key={lens.title}
              className="flex flex-col justify-between rounded-xl border border-gray-100 bg-[#faf9f5] p-4"
            >
              <div>
                <p className="text-xs font-bold text-gray-900">{lens.title}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                  {lens.text}
                </p>
              </div>
              <p className="mt-4 text-[11px] font-semibold text-gray-900">
                {lens.price}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-6">
        <h3 className="mb-4 text-base font-bold text-gray-900">
          Proses Pesanan Anda
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {frameOrderSteps.map((step, index) => (
            <div key={step.title} className="rounded-xl bg-gray-50 p-4">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F4C4A] text-[10px] font-bold text-white">
                {index + 1}
              </span>
              <p className="mt-2 text-xs font-bold text-gray-900">
                {step.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                {step.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

interface FrameInformationTabsProps {
  frame: Frame;
  reviews: ApiReview[];
  reviewSummary: ReviewSummary | null;
  isLoadingReviews: boolean;
  reviewsError: string;
  onRetryReviews: () => void;
  onReviewCreated: () => void;
}

export default function FrameInformationTabs({
  frame,
  reviews,
  reviewSummary,
  isLoadingReviews,
  reviewsError,
  onRetryReviews,
  onReviewCreated,
}: FrameInformationTabsProps) {
  const [tab, setTab] = useState<FrameDetailTab>("specs");

  return (
    <div className="mt-16 border-t border-gray-100 pt-6">
      <div className="flex items-center gap-8 overflow-x-auto border-b border-gray-200 text-sm font-semibold">
        {frameDetailTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`cursor-pointer whitespace-nowrap border-b-2 pb-3 transition-colors ${
              tab === item.id
                ? "border-[#0F4C4A] font-bold text-[#0F4C4A]"
                : "border-transparent text-gray-400 hover:text-gray-900"
            }`}
          >
            {item.id === "reviews" && reviewSummary
              ? `${item.label} (${reviewSummary.count})`
              : item.label}
          </button>
        ))}
      </div>
      <div className="pt-8">
        {tab === "specs" && <SpecificationsTab frame={frame} />}
        {tab === "reviews" && (
          <ReviewsTab
            error={reviewsError}
            frame={frame}
            isLoading={isLoadingReviews}
            onRetry={onRetryReviews}
            onReviewCreated={onReviewCreated}
            reviews={reviews}
            summary={reviewSummary}
          />
        )}
        {tab === "lenses" && <LensesTab />}
      </div>
    </div>
  );
}
