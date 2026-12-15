"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  Heart,
  ShoppingBag,
  ScanFace,
  ArrowUpRight,
  Glasses,
} from "lucide-react";

import { toast } from "sonner";

import {
  getEmptyFavoriteFrameIds,
  getFavoriteFrameIds,
  subscribeToFavorites,
  toggleFavoriteFrame,
} from "@/features/catalog/services/favoriteService";

import { getAuthToken } from "@/services/userService";

export interface FrameCardProduct {
  id: string;
  name: string;
  description: string;
  faceShapes: string[];
  size: string;
  price: number;
  image: string;
}

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

// ========================================
// GAMBAR PRODUK
// ========================================

function FrameImage({
  src,
  name,
}: {
  src: string;
  name: string;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="relative mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#ecf4f2] p-4">

      {!src?.trim() || imageError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-[#7a9994]">

          <Glasses
            size={56}
            strokeWidth={1.2}
          />

          <span className="text-center text-xs font-medium">
            Gambar belum tersedia
          </span>

        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setImageError(true)}
          className="h-full w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
        />
      )}

    </div>
  );
}

// ========================================
// FRAME CARD
// ========================================

export default function FrameCard({
  frame,
}: {
  frame: FrameCardProduct;
}) {
  const router = useRouter();

  const [isToggling, setIsToggling] = useState(false);

  const favoriteIds = useSyncExternalStore(
    subscribeToFavorites,
    getFavoriteFrameIds,
    getEmptyFavoriteFrameIds
  );

  const favorite = favoriteIds.includes(frame.id);

  const href = `/katalog/${encodeURIComponent(frame.id)}`;

  // ========================================
  // FAVORIT
  // ========================================

  async function handleToggleFavorite() {
    if (!getAuthToken()) {
      toast.info("Silakan masuk terlebih dahulu", {
        description: "Masuk untuk menyimpan frame favorit.",
      });

      router.push("/login");
      return;
    }

    if (isToggling) return;

    setIsToggling(true);

    try {
      await toggleFavoriteFrame(frame.id);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal memperbarui favorit."
      );
    } finally {
      setIsToggling(false);
    }
  }

  return (
    <article className="group relative isolate flex h-full min-w-0 cursor-pointer flex-col justify-between rounded-2xl border border-[#e2e8e7] bg-white p-4 transition-all duration-300 hover:border-[#0F4C4A]/30 hover:shadow-lg">

      {/* SELURUH CARD BISA DIKLIK */}
      <Link
        href={href}
        aria-label={`Lihat detail ${frame.name}`}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C4A]"
      />

      <div className="min-w-0">

        {/* GAMBAR FRAME */}
        <FrameImage
          key={`${frame.id}-${frame.image}`}
          src={frame.image}
          name={frame.name}
        />

        {/* INFORMASI PRODUK */}
        <div className="space-y-1">

          <h3 className="line-clamp-2 text-[17px] font-bold tracking-tight text-[#141d1c] transition-colors group-hover:text-[#0F4C4A]">
            {frame.name}
          </h3>

          <p className="line-clamp-1 text-xs leading-relaxed text-[#7a8785]">
            {frame.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-[#0F4C4A]">

            <span>
              Cocok: {frame.faceShapes.join(", ")}
            </span>

            <span
              aria-hidden="true"
              className="text-[#7a8785]/40"
            >
              •
            </span>

            <span className="text-[#7a8785]">
              {frame.size}
            </span>

          </div>

        </div>
      </div>

      {/* BAGIAN BAWAH CARD */}
      <div className="mt-4 space-y-3 border-t border-[#f0f4f3] pt-4">

        {/* HARGA, FAVORIT DAN KERANJANG */}
        <div className="flex flex-wrap items-center justify-between gap-2">

          {/* HARGA */}
          <div className="shrink-0 rounded-full bg-[#111817] px-3.5 py-1.5 text-xs font-bold tracking-tight text-white shadow-sm">
            {rupiah.format(frame.price)}
          </div>

          <div className="flex shrink-0 items-center gap-2">

            {/* FAVORIT */}
            <button
              type="button"
              aria-label={
                favorite
                  ? `Hapus ${frame.name} dari favorit`
                  : `Tambahkan ${frame.name} ke favorit`
              }
              aria-pressed={favorite}
              title={
                favorite
                  ? "Hapus favorit"
                  : "Tambah favorit"
              }
              disabled={isToggling}
              onClick={() => void handleToggleFavorite()}
              className={`relative z-20 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-white shadow-sm transition-all disabled:opacity-60 ${
                favorite
                  ? "border-red-400 text-red-500"
                  : "border-[#d8e2e0] text-[#111817] hover:border-red-400 hover:text-red-500"
              }`}
            >
              <Heart
                aria-hidden="true"
                fill={favorite ? "currentColor" : "none"}
                size={17}
              />
            </button>

            {/* KERANJANG */}
            <Link
              href={href}
              aria-label={`Lihat detail dan lensa ${frame.name}`}
              title="Lihat detail dan lensa"
              className="relative z-20 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0F4C4A] text-white shadow-sm transition-all hover:bg-[#155a57] active:scale-95"
            >
              <ShoppingBag
                aria-hidden="true"
                size={17}
              />
            </Link>

          </div>
        </div>

        {/* TOMBOL COBA VIRTUAL */}
        <Link
          href={`${href}/coba`}
          aria-label={`Coba virtual ${frame.name}`}
          className="relative z-20 flex w-full items-center justify-center gap-2 rounded-xl border border-[#d5e5df] bg-[#edf5f1] px-3 py-2.5 text-xs font-semibold text-[#0F4C4A] transition-all duration-300 hover:border-[#0F4C4A] hover:bg-[#0F4C4A] hover:text-white active:scale-[0.98]"
        >

          <ScanFace
            size={17}
            className="shrink-0"
          />

          <span className="whitespace-nowrap">
            Coba Virtual
          </span>

          <ArrowUpRight
            size={14}
            className="shrink-0"
          />

        </Link>

      </div>

    </article>
  );
}