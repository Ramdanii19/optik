"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ShoppingBag, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  clearCart,
  getCartItems,
  getEmptyCartItems,
  removeFromCart,
  subscribeToCart,
} from "@/features/cart/services/cartService";
import { createOrder } from "@/features/orders/services/orderService";
import { getCurrentUser, subscribeToAuthChanges } from "@/services/userService";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function CartPageContent() {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [checkingOutId, setCheckingOutId] = useState<string | null>(null);
  const currentUser = useSyncExternalStore(
    subscribeToAuthChanges,
    getCurrentUser,
    () => null
  );
  const items = useSyncExternalStore(
    subscribeToCart,
    getCartItems,
    getEmptyCartItems
  );

  const subtotal = items.reduce((sum, item) => sum + item.price, 0);

  async function handleClearCart() {
    setIsUpdating(true);
    try {
      await clearCart();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengosongkan keranjang."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleRemoveItem(frameId: string) {
    setIsUpdating(true);
    try {
      await removeFromCart(frameId);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal menghapus item dari keranjang."
      );
    } finally {
      setIsUpdating(false);
    }
  }

  async function handleCheckoutFrameOnly(frameId: string) {
    setCheckingOutId(frameId);
    try {
      const created = await createOrder({
        type: "FRAME_ONLY",
        frameId,
      });
      await removeFromCart(frameId).catch(() => {});
      toast.success("Pesanan frame dibuat", {
        description: `Kode pesanan ${created.code}. Silakan lanjutkan pembayaran.`,
      });
      router.push(`/pesanan/${encodeURIComponent(created.code)}`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal membuat pesanan frame."
      );
    } finally {
      setCheckingOutId(null);
    }
  }

  return (
    <section
      aria-labelledby="cart-heading"
      className="min-h-[75vh] bg-page px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:px-10"
    >
      <div className="mx-auto max-w-5xl">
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
              KERANJANG SAYA
            </p>
            <h1
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl"
              id="cart-heading"
            >
              Frame Tersimpan
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Pilih salah satu frame di keranjang untuk melanjutkan pengisian resep dan pemilihan lensa.
            </p>
          </div>

          {currentUser && items.length > 0 && (
            <button
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
              disabled={isUpdating}
              onClick={() => void handleClearCart()}
              type="button"
            >
              <Trash2 aria-hidden="true" className="size-3.5" />
              Kosongkan Keranjang
            </button>
          )}
        </header>

        {!currentUser ? (
          <div className="rounded-3xl border border-border-light bg-white px-6 py-16 text-center shadow-sm">
            <ShoppingCart
              aria-hidden="true"
              className="mx-auto size-10 text-muted-foreground"
            />
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Masuk untuk melihat keranjang
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Silakan masuk ke akun Anda untuk menyimpan dan melihat daftar frame di keranjang.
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
            <ShoppingCart
              aria-hidden="true"
              className="mx-auto size-10 text-muted-foreground"
            />
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Keranjang Anda masih kosong
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Jelajahi koleksi frame Optik ABC dan simpan frame pilihan Anda di sini.
            </p>
            <Link
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-main px-5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
              href="/katalog"
            >
              <ShoppingBag aria-hidden="true" className="size-4" />
              Jelajahi Frame
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => (
                <article
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-border-light bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                  key={item.id}
                >
                  <div className="flex items-center gap-4">
                    <Link
                      className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-tint p-2"
                      href={`/katalog/${item.id}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={item.name}
                        className="size-full object-contain mix-blend-multiply"
                        src={item.image}
                      />
                    </Link>

                    <div className="min-w-0">
                      <Link
                        className="font-serif text-lg font-bold text-ink hover:text-main"
                        href={`/katalog/${item.id}`}
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        {item.material} • {item.size}
                      </p>
                      <p className="mt-2 text-base font-extrabold text-main">
                        {rupiah.format(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
                    <button
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-main px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
                      disabled={isUpdating || checkingOutId !== null}
                      onClick={() => void handleCheckoutFrameOnly(item.id)}
                      type="button"
                    >
                      {checkingOutId === item.id
                        ? "Membuat Pesanan..."
                        : "Checkout Frame Saja"}
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </button>
                    <Link
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-main/30 bg-surface-tint px-4 text-xs font-semibold text-main transition-colors hover:bg-main/10"
                      href={`/lensa/paket?frame=${encodeURIComponent(item.id)}`}
                    >
                      Tambah Lensa &amp; Resep
                    </Link>
                    <button
                      aria-label={`Hapus ${item.name} dari keranjang`}
                      className="inline-flex h-9 cursor-pointer items-center gap-1 rounded-xl border border-border-light px-3 text-xs font-medium text-muted-foreground hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60"
                      disabled={isUpdating || checkingOutId !== null}
                      onClick={() => void handleRemoveItem(item.id)}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      Hapus
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <aside className="rounded-2xl border border-border-light bg-white p-6 shadow-sm lg:sticky lg:top-28 lg:col-span-4">
              <h2 className="font-serif text-xl font-bold text-ink">
                Ringkasan Keranjang
              </h2>
              <div className="mt-4 space-y-2 border-b border-border-light pb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Jumlah frame</span>
                  <strong>{items.length} frame</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal frame</span>
                  <strong className="text-main">{rupiah.format(subtotal)}</strong>
                </div>
              </div>
              <p className="mt-4 text-xs leading-5 text-muted-foreground">
                Anda bisa langsung melakukan <strong>Checkout Frame Saja</strong> menuju pembayaran QRIS, atau klik <strong>Tambah Lensa &amp; Resep</strong> jika ingin melengkapi frame dengan lensa.
              </p>
              <button
                className="mt-5 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-main px-4 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
                disabled={isUpdating || checkingOutId !== null}
                onClick={() => void handleCheckoutFrameOnly(items[0].id)}
                type="button"
              >
                {checkingOutId === items[0].id
                  ? "Membuat Pesanan..."
                  : "Checkout Frame Pertama"}
                <ArrowRight aria-hidden="true" className="size-4" />
              </button>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
