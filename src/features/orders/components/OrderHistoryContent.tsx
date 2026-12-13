"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  CreditCard,
  Glasses,
  LoaderCircle,
  Package,
  QrCode,
  RefreshCw,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  cancelOrder,
  fetchOrderPayment,
  fetchOrders,
  ORDER_STATUS_META,
  ORDER_STATUS_VALUES,
  OrderApiError,
  payOrder,
  type OrderPaymentInfo,
  type OrderRecord,
  type OrderStatus,
} from "@/features/orders/services/orderService";
import { getCurrentUser, logoutUser, subscribeToAuthChanges } from "@/services/userService";

type StatusFilter = "ALL" | OrderStatus;

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function formatOrderDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export default function OrderHistoryContent() {
  const router = useRouter();
  const currentUser = useSyncExternalStore(
    subscribeToAuthChanges,
    getCurrentUser,
    () => null
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");

  const [paymentTarget, setPaymentTarget] = useState<OrderRecord | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<OrderPaymentInfo | null>(null);
  const [isLoadingPayment, setIsLoadingPayment] = useState(false);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const reloadOrders = useCallback(() => {
    setIsLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    const controller = new AbortController();

    async function loadOrders() {
      try {
        const items = await fetchOrders(controller.signal);
        setOrders(items);
        setLoadError("");
      } catch (error) {
        if (controller.signal.aborted) return;

        if (error instanceof OrderApiError && error.status === 401) {
          logoutUser();
          toast.error("Sesi berakhir", {
            description: "Silakan masuk kembali untuk melihat riwayat pesanan.",
          });
          router.replace("/login");
          return;
        }

        setLoadError(
          error instanceof Error
            ? error.message
            : "Riwayat pesanan tidak dapat dimuat. Coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadOrders();
    return () => controller.abort();
  }, [currentUser, reloadKey, router]);

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      ALL: orders.length,
      PENDING_PAYMENT: 0,
      PRESCRIPTION_REVIEW: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };

    for (const order of orders) {
      counts[order.status] += 1;
    }

    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const haystack = `${order.code} ${order.lens?.name ?? ""} ${order.frame?.name ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [orders, statusFilter, search]);

  async function openPaymentModal(order: OrderRecord) {
    setPaymentTarget(order);
    setPaymentInfo(null);
    setPaymentError("");
    setIsLoadingPayment(true);

    try {
      const info = await fetchOrderPayment(order.code);
      setPaymentInfo(info);
    } catch (error) {
      if (error instanceof OrderApiError && error.status === 401) {
        logoutUser();
        router.replace("/login");
        return;
      }
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Gagal memuat info pembayaran QRIS."
      );
    } finally {
      setIsLoadingPayment(false);
    }
  }

  function closePaymentModal() {
    if (isPaying) return;
    setPaymentTarget(null);
    setPaymentInfo(null);
    setPaymentError("");
  }

  async function handleConfirmPayment() {
    if (!paymentTarget) return;
    setIsPaying(true);
    setPaymentError("");

    try {
      const updated = await payOrder(paymentTarget.code);
      setOrders((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      toast.success("Pembayaran simulasi berhasil", {
        description: `Status pesanan ${updated.code}: ${ORDER_STATUS_META[updated.status].label}.`,
      });
      setPaymentTarget(null);
      setPaymentInfo(null);
    } catch (error) {
      if (error instanceof OrderApiError && error.status === 401) {
        logoutUser();
        router.replace("/login");
        return;
      }
      setPaymentError(
        error instanceof Error ? error.message : "Pembayaran gagal diproses."
      );
    } finally {
      setIsPaying(false);
    }
  }

  async function handleCancelOrder(order: OrderRecord) {
    setCancellingId(order.id);
    try {
      const updated = await cancelOrder(order.code);
      setOrders((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      setConfirmCancelId(null);
      toast.success(`Pesanan ${updated.code} dibatalkan.`);
    } catch (error) {
      if (error instanceof OrderApiError && error.status === 401) {
        logoutUser();
        router.replace("/login");
        return;
      }
      toast.error(
        error instanceof Error ? error.message : "Gagal membatalkan pesanan."
      );
    } finally {
      setCancellingId(null);
    }
  }

  return (
    <section
      aria-labelledby="order-history-heading"
      className="min-h-[75vh] bg-page px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-main transition-colors hover:text-accent-amber"
          href="/"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Kembali ke beranda
        </Link>

        <header className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
              AKUN & TRANSAKSI
            </p>
            <h1
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl"
              id="order-history-heading"
            >
              Riwayat Pesanan
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Pantau status pesanan kacamata dan lensa Anda, selesaikan pembayaran
              QRIS simulasi, atau lihat detail resep tiap pesanan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-light bg-white px-4 text-xs font-semibold text-ink transition-colors hover:border-main hover:text-main"
              href="/lensa/pesan"
            >
              Pesan Lensa
            </Link>
            <Link
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-main px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
              href="/katalog"
            >
              Jelajahi Frame
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </header>

        {currentUser && (
          <div className="mb-6 space-y-4 rounded-2xl border border-border-light bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 sm:max-w-sm">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                aria-label="Cari kode pesanan, frame, atau lensa"
                className="h-10 w-full rounded-xl border border-border-light bg-page pl-9 pr-3 text-sm text-ink outline-none transition focus:border-main focus:ring-2 focus:ring-main/15"
                onChange={(event) => setSearch(event.currentTarget.value)}
                placeholder="Cari kode (OPT-...), frame, atau lensa..."
                type="search"
                value={search}
              />
            </div>

            <button
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-light bg-page px-3.5 text-xs font-semibold text-ink transition-colors hover:border-main hover:text-main"
              onClick={reloadOrders}
              type="button"
            >
              <RefreshCw
                aria-hidden="true"
                className={`size-3.5 ${isLoading ? "animate-spin" : ""}`}
              />
              Muat Ulang
            </button>
          </div>

          <div
            aria-label="Filter status pesanan"
            className="flex flex-wrap gap-2"
            role="tablist"
          >
            <button
              aria-selected={statusFilter === "ALL"}
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === "ALL"
                  ? "border-main bg-main text-white"
                  : "border-border-light bg-page text-ink hover:border-main"
              }`}
              onClick={() => setStatusFilter("ALL")}
              role="tab"
              type="button"
            >
              Semua ({statusCounts.ALL})
            </button>
            {ORDER_STATUS_VALUES.map((status) => {
              const meta = ORDER_STATUS_META[status];
              const active = statusFilter === status;

              return (
                <button
                  aria-selected={active}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-main bg-main text-white"
                      : "border-border-light bg-page text-ink hover:border-main"
                  }`}
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  role="tab"
                  type="button"
                >
                  {meta.label} ({statusCounts[status]})
                </button>
              );
            })}
          </div>
          </div>
        )}

        {!currentUser ? (
          <div className="rounded-3xl border border-border-light bg-white px-6 py-14 text-center shadow-sm">
            <Package
              aria-hidden="true"
              className="mx-auto size-10 text-main"
            />
            <h2 className="mt-3 font-serif text-xl font-bold text-ink">
              Masuk untuk Melihat Pesanan Anda
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Silakan masuk ke akun Optik ABC Anda untuk melihat semua riwayat
              pesanan, status terbaru, dan pembayaran QRIS.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-main px-5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                href="/login"
              >
                Masuk ke Akun
              </Link>
              <Link
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-light bg-page px-5 text-xs font-semibold text-ink transition-colors hover:border-main"
                href="/register"
              >
                Daftar Baru
              </Link>
            </div>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                className="h-44 animate-pulse rounded-2xl border border-border-light bg-white p-6"
                key={index}
              >
                <div className="flex justify-between">
                  <div className="h-4 w-40 rounded bg-border-light" />
                  <div className="h-6 w-32 rounded-full bg-border-light" />
                </div>
                <div className="mt-6 h-14 w-full rounded-xl bg-page" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div className="rounded-3xl border border-border-light bg-white px-6 py-12 text-center shadow-sm">
            <CircleAlert
              aria-hidden="true"
              className="mx-auto size-10 text-amber-600"
            />
            <h2 className="mt-3 font-serif text-xl font-bold text-ink">
              Gagal Memuat Riwayat Pesanan
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {loadError}
            </p>
            <button
              className="mt-5 inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-main px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
              onClick={reloadOrders}
              type="button"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Coba Lagi
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-border-light bg-white px-6 py-14 text-center shadow-sm">
            <Package
              aria-hidden="true"
              className="mx-auto size-10 text-muted-foreground"
            />
            <h2 className="mt-3 font-serif text-xl font-bold text-ink">
              {orders.length === 0
                ? "Belum ada pesanan"
                : "Tidak ada pesanan yang cocok"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              {orders.length === 0
                ? "Mulai pilih frame favorit atau pesan lensa sesuai resep Anda."
                : "Coba ubah kata kunci pencarian atau pilih tab status lainnya."}
            </p>
            {orders.length === 0 && (
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-main px-5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                  href="/katalog"
                >
                  Pilih Frame
                </Link>
                <Link
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-light bg-page px-5 text-xs font-semibold text-ink transition-colors hover:border-main"
                  href="/lensa/pesan"
                >
                  Pesan Lensa Saja
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusMeta = ORDER_STATUS_META[order.status];
              const canPay = order.status === "PENDING_PAYMENT";
              const canCancel =
                order.status === "PENDING_PAYMENT" ||
                order.status === "PRESCRIPTION_REVIEW";

              return (
                <article
                  className="rounded-2xl border border-border-light bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6"
                  key={order.id}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-light pb-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-mono text-sm font-bold text-ink">
                        {order.code}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatOrderDate(order.createdAt)}
                      </span>
                      <span className="rounded-md bg-page px-2 py-0.5 text-[11px] font-semibold text-ink">
                        {order.type === "FRAME_LENS"
                          ? "Frame + Lensa"
                          : order.type === "FRAME_ONLY"
                            ? "Frame Saja"
                            : "Lensa Saja"}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${statusMeta.dotClass}`}
                      />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-4">
                      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-tint">
                        {order.frame?.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            alt={order.frame.name}
                            className="size-full object-contain p-1 mix-blend-multiply"
                            src={order.frame.image}
                          />
                        ) : (
                          <Glasses
                            aria-hidden="true"
                            className="size-8 text-main"
                          />
                        )}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <h2 className="truncate font-serif text-lg font-bold text-ink">
                          {order.frame && order.lens
                            ? `${order.frame.name} + ${order.lens.name}`
                            : order.frame
                              ? order.frame.name
                              : (order.lens?.name ?? "Pesanan Optik")}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          {order.type === "FRAME_ONLY"
                            ? "Frame saja (tanpa lensa)"
                            : `Resep ${order.prescriptionSource === "OCR" ? "OCR" : "Manual"} • PD ${order.pd.total ?? "—"} mm`}
                          {order.frameSize.lensDiameter
                            ? ` • Blank ${order.frameSize.lensDiameter} mm`
                            : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {statusMeta.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-1 sm:items-end">
                      <span className="text-[11px] text-muted-foreground">
                        Total Pesanan
                      </span>
                      <span className="text-lg font-extrabold text-main">
                        {rupiah.format(order.price.total)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {order.paidAt
                          ? `Lunas • ${formatOrderDate(order.paidAt)}`
                          : order.status === "CANCELLED"
                            ? "Dibatalkan"
                            : "Belum dibayar"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5 border-t border-border-light pt-4">
                    {canCancel &&
                      (confirmCancelId === order.id ? (
                        <div className="mr-auto flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs">
                          <span className="font-medium text-rose-800">
                            Yakin batalkan pesanan ini?
                          </span>
                          <button
                            className="cursor-pointer font-bold text-rose-700 underline disabled:opacity-50"
                            disabled={cancellingId === order.id}
                            onClick={() => void handleCancelOrder(order)}
                            type="button"
                          >
                            {cancellingId === order.id
                              ? "Membatalkan..."
                              : "Ya, Batalkan"}
                          </button>
                          <button
                            className="cursor-pointer font-medium text-gray-600 hover:text-gray-900"
                            disabled={cancellingId === order.id}
                            onClick={() => setConfirmCancelId(null)}
                            type="button"
                          >
                            Tidak
                          </button>
                        </div>
                      ) : (
                        <button
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                          onClick={() => setConfirmCancelId(order.id)}
                          type="button"
                        >
                          <XCircle aria-hidden="true" className="size-3.5" />
                          Batalkan
                        </button>
                      ))}

                    {canPay && (
                      <button
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-accent-gold px-4 text-xs font-semibold text-primary-dark transition-colors hover:bg-amber-400"
                        onClick={() => void openPaymentModal(order)}
                        type="button"
                      >
                        <CreditCard aria-hidden="true" className="size-3.5" />
                        Bayar QRIS (Simulasi)
                      </button>
                    )}

                    <Link
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-main px-4 text-xs font-semibold text-white transition-colors hover:bg-primary-hover"
                      href={`/pesanan/${order.code}`}
                    >
                      Lihat Detail
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {paymentTarget && (
        <div
          aria-labelledby="qris-modal-title"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          role="dialog"
        >
          <div className="w-full max-w-md rounded-3xl border border-border-light bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-amber">
                  Simulasi Pembayaran QRIS
                </p>
                <h2
                  className="mt-1 font-serif text-xl font-bold text-ink"
                  id="qris-modal-title"
                >
                  {paymentTarget.code}
                </h2>
              </div>
              <button
                aria-label="Tutup dialog pembayaran"
                className="cursor-pointer rounded-full p-1.5 text-muted-foreground hover:bg-page hover:text-ink"
                onClick={closePaymentModal}
                type="button"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            {isLoadingPayment ? (
              <div className="flex flex-col items-center justify-center py-10 text-sm text-muted-foreground">
                <LoaderCircle
                  aria-hidden="true"
                  className="mb-2 size-6 animate-spin text-main"
                />
                Memuat tagihan QRIS...
              </div>
            ) : paymentError ? (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                {paymentError}
              </div>
            ) : paymentInfo ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl border border-border-light bg-page p-4 text-center">
                  <div className="mx-auto flex size-24 items-center justify-center rounded-2xl border border-border-light bg-white text-main">
                    <QrCode aria-hidden="true" className="size-14" />
                  </div>
                  <p className="mt-3 text-xs font-semibold text-muted-foreground">
                    Kode QRIS Simulasi
                  </p>
                  <p className="mt-1 break-all rounded-lg bg-white px-2.5 py-1.5 font-mono text-[11px] text-ink">
                    {paymentInfo.qrString}
                  </p>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-surface-tint px-4 py-3 text-sm">
                  <span className="font-medium text-ink">Total Tagihan</span>
                  <strong className="text-base text-main">
                    {rupiah.format(paymentInfo.amount)}
                  </strong>
                </div>

                <p className="text-xs leading-5 text-muted-foreground">
                  Ini adalah pembayaran simulasi (tanpa uang berpindah). Klik{" "}
                  <strong>Sudah Bayar</strong> untuk menandai pesanan lunas dan
                  mengurangi stok frame.
                </p>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    className="h-10 cursor-pointer rounded-xl border border-border-light px-4 text-xs font-semibold text-ink hover:bg-page"
                    disabled={isPaying}
                    onClick={closePaymentModal}
                    type="button"
                  >
                    Tutup
                  </button>
                  <button
                    className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-main px-5 text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
                    disabled={isPaying}
                    onClick={() => void handleConfirmPayment()}
                    type="button"
                  >
                    {isPaying && (
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    )}
                    {isPaying ? "Memproses..." : "Sudah Bayar"}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}
