import { useState } from "react";
import Link from "next/link";
import { ShoppingBag, ShoppingCart, Sparkles } from "lucide-react";
import RatingStars from "@/components/custom-ui/RatingStars";
import type { Frame } from "@/features/catalog/data/frames";
import type { ReviewSummary } from "@/features/reviews/services/reviewService";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface FramePurchasePanelProps {
  frame: Frame;
  reviewSummary?: ReviewSummary | null;
  isLoadingReviews?: boolean;
}

export default function FramePurchasePanel({
  frame,
  reviewSummary = null,
  isLoadingReviews = false,
}: FramePurchasePanelProps) {
  const [notice, setNotice] = useState("");

  function showNotice(message: string) {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  }

  const averageRating = reviewSummary?.average ?? 0;
  const reviewCount = reviewSummary?.count ?? 0;

  return (
    <div className="flex min-w-0 flex-col space-y-6 lg:col-span-5">
      <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#0F4C4A] sm:text-4xl">
        {frame.name}
      </h1>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <RatingStars
          className="text-amber-400"
          label={
            reviewSummary?.average !== null &&
            reviewSummary?.average !== undefined
              ? `Rating ${reviewSummary.average} dari 5 bintang`
              : "Belum ada rating"
          }
          rating={averageRating}
        />
        <span className="text-xs font-medium text-gray-700 sm:text-sm">
          {isLoadingReviews
            ? "Memuat ulasan..."
            : reviewCount > 0 && reviewSummary?.average !== null
              ? `${reviewSummary?.average.toFixed(1).replace(".", ",")} (${reviewCount} ulasan pelanggan)`
              : "Belum ada ulasan"}
        </span>
      </div>

      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="text-3xl font-extrabold tracking-tight text-gray-900">
            {rupiah.format(frame.price)}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Stok tersedia
          </span>
        </div>
        <p className="text-xs text-gray-500">
          Harga frame. Lensa dihitung sesuai resep di langkah berikutnya.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-teal-100 bg-teal-50/60 p-3 text-xs text-gray-800">
        <Sparkles size={16} className="text-[#0F4C4A]" />
        <span className="font-medium">
          Cocok untuk wajah:{" "}
          <strong className="text-[#0F4C4A]">
            {frame.faceShapes.join(", ")}
          </strong>
        </span>
        <span className="text-gray-300">•</span>
        <Link
          href="/"
          className="font-semibold text-[#0F4C4A] underline underline-offset-2 hover:text-teal-900"
        >
          Cek bentuk wajah Anda
        </Link>
      </div>

      <div>
        <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-gray-900">
          Ukuran Frame
        </p>
        <p className="font-mono text-xs font-semibold text-gray-900">
          {frame.size}
        </p>
      </div>

      <div className="space-y-3 pt-2">
        <button
          type="button"
          onClick={() => showNotice("Langkah isi resep segera hadir.")}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F4C4A] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#0a3433] active:scale-[0.99]"
        >
          <ShoppingBag size={18} />
          Beli Sekarang
        </button>
        <button
          type="button"
          onClick={() => showNotice("Fitur keranjang belum terhubung.")}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-[#0F4C4A] bg-white px-6 py-3 text-sm font-medium text-[#0F4C4A] transition-all hover:bg-gray-50 active:scale-[0.99]"
        >
          <ShoppingCart size={18} />
          Masukkan ke Keranjang
        </button>
        <p
          role="status"
          className={`rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition-opacity ${
            notice ? "opacity-100" : "opacity-0"
          }`}
        >
          {notice || "\u00A0"}
        </p>
      </div>
    </div>
  );
}
