"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, MessageSquarePlus, Star } from "lucide-react";
import { toast } from "sonner";
import type { Frame } from "@/features/catalog/data/frames";
import { fetchFrames } from "@/features/catalog/services/frameService";
import {
  createReview,
  ReviewApiError,
  type ApiReview,
} from "@/features/reviews/services/reviewService";
import { getCurrentUser, subscribeToAuthChanges } from "@/services/userService";

interface ReviewFormProps {
  frameId?: string;
  frameName?: string;
  onSuccess: (review: ApiReview) => void;
}

const OTHER_PRODUCT_VALUE = "__other__";

export default function ReviewForm({
  frameId,
  frameName,
  onSuccess,
}: ReviewFormProps) {
  const currentUser = useSyncExternalStore(
    subscribeToAuthChanges,
    getCurrentUser,
    () => null
  );
  const [frames, setFrames] = useState<Frame[]>([]);
  const [selectedFrameId, setSelectedFrameId] = useState(frameId ?? "");
  const [customProduct, setCustomProduct] = useState("");
  const [rating, setRating] = useState(5);
  const [city, setCity] = useState("");
  const [quote, setQuote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (frameId || !currentUser) return;

    const controller = new AbortController();
    fetchFrames(controller.signal)
      .then((list) => {
        setFrames(list);
        setSelectedFrameId((prev) => prev || list[0]?.id || OTHER_PRODUCT_VALUE);
      })
      .catch(() => {
        setSelectedFrameId((prev) => prev || OTHER_PRODUCT_VALUE);
      });

    return () => controller.abort();
  }, [frameId, currentUser]);

  if (!currentUser) {
    return (
      <div className="rounded-2xl border border-border-light bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-ink">
              Pernah belanja di Optik ABC?
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Masuk ke akun Anda untuk membagikan ulasan{frameName ? ` tentang ${frameName}` : ""}.
            </p>
          </div>
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-main px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
            href="/login"
          >
            <MessageSquarePlus aria-hidden="true" className="size-4" />
            Masuk untuk Tulis Ulasan
          </Link>
        </div>
      </div>
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setFieldErrors({});

    const trimmedQuote = quote.trim();
    if (trimmedQuote.length < 10) {
      setFieldErrors({ quote: "Ulasan minimal 10 karakter." });
      return;
    }

    const usingCustomProduct = !frameId && selectedFrameId === OTHER_PRODUCT_VALUE;
    const trimmedProduct = customProduct.trim();
    if (usingCustomProduct && !trimmedProduct) {
      setFieldErrors({ product: "Isi nama frame atau produk yang Anda ulas." });
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createReview({
        ...(frameId
          ? { frameId }
          : selectedFrameId && !usingCustomProduct
            ? { frameId: selectedFrameId }
            : { product: trimmedProduct }),
        rating,
        quote: trimmedQuote,
        ...(city.trim() ? { city: city.trim() } : {}),
      });

      setQuote("");
      setCity("");
      setCustomProduct("");
      setRating(5);
      toast.success("Terima kasih! Ulasan Anda berhasil dikirim.");
      onSuccess(created);
    } catch (error) {
      if (error instanceof ReviewApiError) {
        setFieldErrors(error.fieldErrors);
        setErrorMessage(error.message);
      } else {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Ulasan gagal dikirim. Coba lagi."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      className="rounded-2xl border border-border-light bg-white p-5 shadow-sm sm:p-6"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-ink">Tulis Ulasan</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Mengulas sebagai <span className="font-semibold text-ink">{currentUser.name}</span>
          </p>
        </div>
      </div>

      {errorMessage && (
        <div
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          role="alert"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {!frameId ? (
          <div className="grid gap-1.5">
            <label
              className="text-xs font-semibold text-ink"
              htmlFor="review-frame-select"
            >
              Produk / Frame
            </label>
            <select
              className="h-10 rounded-xl border border-border-light bg-page px-3 text-sm text-ink outline-none transition focus:border-main focus:ring-2 focus:ring-main/15"
              id="review-frame-select"
              onChange={(event) => setSelectedFrameId(event.currentTarget.value)}
              value={selectedFrameId}
            >
              {frames.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
              <option value={OTHER_PRODUCT_VALUE}>Produk lainnya...</option>
            </select>
          </div>
        ) : (
          <div className="grid gap-1.5">
            <span className="text-xs font-semibold text-ink">Produk / Frame</span>
            <p className="flex h-10 items-center rounded-xl border border-border-light bg-page px-3 text-sm font-medium text-ink">
              {frameName ?? frameId}
            </p>
          </div>
        )}

        <div className="grid gap-1.5">
          <label className="text-xs font-semibold text-ink" htmlFor="review-city">
            Kota (opsional)
          </label>
          <input
            className="h-10 rounded-xl border border-border-light bg-page px-3 text-sm text-ink outline-none transition focus:border-main focus:ring-2 focus:ring-main/15"
            id="review-city"
            maxLength={80}
            onChange={(event) => setCity(event.currentTarget.value)}
            placeholder="Contoh: Semarang"
            type="text"
            value={city}
          />
        </div>
      </div>

      {!frameId && selectedFrameId === OTHER_PRODUCT_VALUE && (
        <div className="mt-4 grid gap-1.5">
          <label
            className="text-xs font-semibold text-ink"
            htmlFor="review-custom-product"
          >
            Nama Produk
          </label>
          <input
            className="h-10 rounded-xl border border-border-light bg-page px-3 text-sm text-ink outline-none transition focus:border-main focus:ring-2 focus:ring-main/15"
            id="review-custom-product"
            maxLength={120}
            onChange={(event) => setCustomProduct(event.currentTarget.value)}
            placeholder="Contoh: Lensa Photochromic"
            type="text"
            value={customProduct}
          />
          {fieldErrors.product && (
            <p className="text-xs text-red-600">{fieldErrors.product}</p>
          )}
        </div>
      )}

      <div className="mt-4 grid gap-1.5">
        <span className="text-xs font-semibold text-ink">Rating Bintang</span>
        <div className="flex items-center gap-1.5" role="group" aria-label="Pilih rating bintang">
          {[1, 2, 3, 4, 5].map((starValue) => {
            const active = starValue <= rating;
            return (
              <button
                aria-label={`${starValue} bintang`}
                aria-pressed={rating === starValue}
                className="cursor-pointer rounded-lg p-1 text-accent-gold transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
                key={starValue}
                onClick={() => setRating(starValue)}
                type="button"
              >
                <Star
                  aria-hidden="true"
                  className={`size-6 ${active ? "fill-current" : "opacity-30"}`}
                />
              </button>
            );
          })}
          <span className="ml-2 text-xs font-semibold text-muted-foreground">
            {rating} / 5
          </span>
        </div>
        {fieldErrors.rating && (
          <p className="text-xs text-red-600">{fieldErrors.rating}</p>
        )}
      </div>

      <div className="mt-4 grid gap-1.5">
        <label className="text-xs font-semibold text-ink" htmlFor="review-quote">
          Pengalaman Anda
        </label>
        <textarea
          className="min-h-24 rounded-xl border border-border-light bg-page p-3 text-sm text-ink outline-none transition focus:border-main focus:ring-2 focus:ring-main/15"
          id="review-quote"
          maxLength={1000}
          onChange={(event) => setQuote(event.currentTarget.value)}
          placeholder="Ceritakan kenyamanan frame, kualitas lensa, atau pengalaman berbelanja..."
          value={quote}
        />
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          {fieldErrors.quote ? (
            <span className="text-red-600">{fieldErrors.quote}</span>
          ) : (
            <span>Minimal 10 karakter</span>
          )}
          <span>{quote.trim().length}/1000</span>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-main px-5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting && (
            <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          )}
          {isSubmitting ? "Mengirim..." : "Kirim Ulasan"}
        </button>
      </div>
    </form>
  );
}
