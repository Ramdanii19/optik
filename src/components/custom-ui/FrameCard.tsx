"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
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
  const href = `/katalog/${frame.id}`;

  async function handleToggleFavorite() {
    if (!getAuthToken()) {
      toast.info("Silakan masuk terlebih dahulu", {
        description: "Masuk untuk menyimpan frame favorit.",
      });
      router.push("/login");
      return;
    }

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
    <article className="group relative isolate flex cursor-pointer flex-col justify-between rounded-2xl border border-[#e2e8e7] bg-white p-4 transition-all duration-300 hover:border-[#0F4C4A]/30 hover:shadow-lg">
      <Link
        href={href}
        aria-label={`Lihat detail ${frame.name}`}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C4A]"
      />

      <div>
        <div className="relative mb-4 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-[#ecf4f2] p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={frame.image}
            alt={frame.name}
            className="h-full w-full scale-125 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.3]"
          />
        </div>

        <div className="space-y-1">
          <h3 className="text-[17px] font-bold tracking-tight text-[#141d1c] transition-colors group-hover:text-[#0F4C4A]">
            {frame.name}
          </h3>
          <p className="line-clamp-1 text-xs leading-relaxed text-[#7a8785]">
            {frame.description}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-[#0F4C4A]">
            <span>Cocok: {frame.faceShapes.join(", ")}</span>
            <span aria-hidden="true" className="text-[#7a8785]/40">
              •
            </span>
            <span className="text-[#7a8785]">{frame.size}</span>
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#f0f4f3] pt-4">
        <div className="rounded-full bg-[#111817] px-3.5 py-1.5 text-xs font-bold tracking-tight text-white shadow-sm">
          {rupiah.format(frame.price)}
        </div>

        <div className="flex items-center gap-2">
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
            className={`relative z-20 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border bg-white shadow-sm transition-all disabled:opacity-60 ${
              favorite
                ? "border-red-400 text-red-500"
                : "border-[#d8e2e0] text-[#111817] hover:border-red-400 hover:text-red-500"
            }`}
          >
            <Heart aria-hidden="true" fill={favorite ? "currentColor" : "none"} size={16} />
          </button>
          <Link
            href={href}
            aria-label={`Lihat detail dan lensa ${frame.name}`}
            title="Lihat detail dan lensa"
            className="relative z-20 flex h-8 w-8 items-center justify-center rounded-full bg-[#0F4C4A] text-white shadow-sm transition-all hover:bg-[#155a57] active:scale-95"
          >
            <ShoppingBag aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
