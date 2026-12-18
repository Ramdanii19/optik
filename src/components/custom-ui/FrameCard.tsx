"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Heart } from "lucide-react";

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
    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-surface-raised p-4">

      {!src?.trim() || imageError ? (
        <span className="text-center text-[13px] text-subtle">
          Gambar belum tersedia
        </span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          loading="lazy"
          decoding="async"
          onError={() => setImageError(true)}
          className="h-full w-full object-contain mix-blend-multiply"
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
    <article className="group relative isolate flex h-full min-w-0 flex-col rounded-xl border border-border-light bg-surface p-2 transition-colors duration-150 hover:border-ink/20">

      {/* SELURUH CARD BISA DIKLIK */}
      <Link
        href={href}
        aria-label={`Lihat detail ${frame.name}`}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-main"
      />

      <FrameImage
        key={`${frame.id}-${frame.image}`}
        src={frame.image}
        name={frame.name}
      />

      <button
        type="button"
        aria-label={
          favorite
            ? `Hapus ${frame.name} dari favorit`
            : `Tambahkan ${frame.name} ke favorit`
        }
        aria-pressed={favorite}
        title={favorite ? "Hapus favorit" : "Tambah favorit"}
        disabled={isToggling}
        onClick={() => void handleToggleFavorite()}
        className={`absolute right-4 top-4 z-20 flex size-8 cursor-pointer items-center justify-center rounded-md bg-surface/90 transition-colors duration-150 disabled:opacity-60 ${
          favorite ? "text-[#b42318]" : "text-ink-secondary hover:text-ink"
        }`}
      >
        <Heart
          aria-hidden="true"
          fill={favorite ? "currentColor" : "none"}
          size={16}
          strokeWidth={1.5}
        />
      </button>

      <div className="flex flex-1 flex-col px-2 pb-2 pt-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-2 text-[15px] font-medium leading-6 text-ink">
            {frame.name}
          </h3>
          <p className="shrink-0 text-[15px] leading-6 tabular-nums text-ink">
            {rupiah.format(frame.price)}
          </p>
        </div>

        <p className="mt-0.5 line-clamp-1 text-[13px] leading-5 text-ink-secondary">
          {frame.description}
        </p>

        <p className="mt-2 text-xs leading-4 tabular-nums text-subtle">
          {frame.size} · Cocok untuk {frame.faceShapes.join(", ").toLowerCase()}
        </p>

        <Link
          href={`${href}/coba`}
          aria-label={`Coba virtual ${frame.name}`}
          className="relative z-20 mt-4 inline-flex h-9 w-full items-center justify-center rounded-lg border border-border-light text-sm text-ink transition-colors duration-150 hover:bg-surface-raised"
        >
          Coba virtual
        </Link>
      </div>

    </article>
  );
}
