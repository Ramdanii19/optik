"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Heart, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { addToCart } from "@/features/cart/services/cartService";
import {
  clearFavorites,
  getEmptyFavoriteItems,
  getFavoriteItems,
  subscribeToFavorites,
  toggleFavoriteFrame,
} from "@/features/catalog/services/favoriteService";
import { getCurrentUser, subscribeToAuthChanges } from "@/services/userService";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function FavoritesPageContent() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [addingId, setAddingId] = useState<string | null>(null);
  const currentUser = useSyncExternalStore(
    subscribeToAuthChanges,
    getCurrentUser,
    () => null
  );
  const items = useSyncExternalStore(
    subscribeToFavorites,
    getFavoriteItems,
    getEmptyFavoriteItems
  );

  async function handleClearFavorites() {
    setIsUpdating(true);
    try {
      await clearFavorites();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengosongkan favorit."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleRemoveFavorite(frameId: string) {
    setIsUpdating(true);
    try {
      await toggleFavoriteFrame(frameId);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menghapus frame dari favorit."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleAddToCart(frameId: string, frameName: string) {
    setAddingId(frameId);
    try {
      const { added } = await addToCart({ id: frameId });
      if (added) {
        toast.success("Ditambahkan ke keranjang", {
          description: `${frameName} tersimpan di keranjang.`,
        });
      } else {
        toast.info("Sudah ada di keranjang", {
          description: `${frameName} sudah ada di keranjang Anda.`,
        });
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Gagal menambahkan frame ke keranjang."
      );
    } finally {
      setAddingId(null);
    }
  }

  return (
    <section
      aria-labelledby="favorites-heading"
      className="min-h-[75vh] bg-page px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:px-10"
    >
      <div className="w-full">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-main transition-colors hover:text-accent-amber"
          href="/katalog"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Kembali ke Katalog
        </Link>

        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
              FAVORIT SAYA
            </p>
            <h1
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl"
              id="favorites-heading"
            >
              Frame Favorit
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Daftar frame yang Anda sukai. Tambahkan ke keranjang atau lihat detail untuk checkout.
            </p>
          </div>

          {currentUser && items.length > 0 && (
            <button
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
              disabled={isUpdating}
              onClick={() => void handleClearFavorites()}
              type="button"
            >
              <Trash2 aria-hidden="true" className="size-3.5" />
              Kosongkan Favorit
            </button>
          )}
        </header>

        {!currentUser ? (
          <div className="rounded-3xl border border-border-light bg-white px-6 py-16 text-center shadow-sm">
            <Heart
              aria-hidden="true"
              className="mx-auto size-10 text-muted-foreground"
            />
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Masuk untuk melihat favorit
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Silakan masuk ke akun Anda untuk menyimpan dan melihat daftar frame favorit.
            </p>
            <Link
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-main px-5 text-sm font-semibold text-white hover:bg-primary-hover"
              href="/login"
            >
              Masuk Sekarang
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-border-light bg-white px-6 py-16 text-center shadow-sm">
            <Heart
              aria-hidden="true"
              className="mx-auto size-10 text-muted-foreground"
            />
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Belum ada frame favorit
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Klik ikon hati pada frame yang Anda suka di katalog untuk menyimpannya di sini.
            </p>
            <Link
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full bg-main px-5 text-sm font-semibold text-white hover:bg-primary-hover"
              href="/katalog"
            >
              Jelajahi Katalog Frame
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {items.map((item) => (
              <article
                className="flex flex-col justify-between gap-4 rounded-2xl border border-border-light bg-white p-5 shadow-sm"
                key={item.id}
              >
                <div className="flex items-start gap-4">
                  <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-tint p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      alt={item.name}
                      className="size-full object-contain mix-blend-multiply"
                      src={item.image}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif text-lg font-bold text-ink">
                      {item.name}
                    </h2>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                      {item.description}
                    </p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {item.material} • {item.size}
                    </p>
                    <p className="mt-2 text-base font-extrabold text-main">
                      {rupiah.format(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border-light pt-3">
                  <button
                    className="inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-main px-3 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
                    disabled={isUpdating || addingId === item.id}
                    onClick={() => void handleAddToCart(item.id, item.name)}
                    type="button"
                  >
                    <ShoppingCart aria-hidden="true" className="size-3.5" />
                    {addingId === item.id ? "Menyimpan..." : "Ke Keranjang"}
                  </button>
                  <Link
                    className="inline-flex h-9 items-center justify-center gap-1 rounded-xl border border-border-light px-3 text-xs font-semibold text-ink transition-colors hover:bg-page"
                    href={`/katalog/${encodeURIComponent(item.id)}`}
                  >
                    Detail
                    <ArrowRight aria-hidden="true" className="size-3.5" />
                  </Link>
                  <button
                    aria-label={`Hapus ${item.name} dari favorit`}
                    className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-border-light px-3 text-xs font-medium text-rose-600 hover:border-rose-200 hover:bg-rose-50 disabled:opacity-60"
                    disabled={isUpdating}
                    onClick={() => void handleRemoveFavorite(item.id)}
                    type="button"
                  >
                    <Trash2 aria-hidden="true" className="size-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
