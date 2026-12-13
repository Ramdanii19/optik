"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CircleAlert,
  CreditCard,
  Download,
  Eye,
  Glasses,
  LoaderCircle,
  Package,
  QrCode,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  cancelOrder,
  fetchOrderDetail,
  fetchOrderPayment,
  ORDER_STATUS_META,
  OrderApiError,
  payOrder,
  type OrderPaymentInfo,
  type OrderRecord,
  type OrderStatus,
} from "@/features/orders/services/orderService";
import { getCurrentUser, logoutUser } from "@/services/userService";

const cardClass =
  "rounded-2xl border border-border-light bg-white p-6 shadow-sm";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function formatDateTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatPower(value: number | null, isAxis = false) {
  if (value === null) return "—";
  if (isAxis) return `${value}°`;
  if (value === 0) return "0.00";
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}`;
}

function formatFrameType(value: OrderRecord["frameSize"]["type"]) {
  switch (value) {
    case "full_rim":
      return "Full Rim";
    case "semi_rimless":
      return "Semi-Rimless";
    case "rimless":
      return "Rimless";
    default:
      return "—";
  }
}

const TIMELINE_STEPS: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PRESCRIPTION_REVIEW",
  "PROCESSING",
  "SHIPPED",
  "COMPLETED",
];

function getStepIndex(status: OrderStatus): number {
  return TIMELINE_STEPS.indexOf(status);
}

export default function OrderDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const orderParam = params.id;

  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [paymentInfo, setPaymentInfo] = useState<OrderPaymentInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [isPaying, setIsPaying] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const reloadDetail = useCallback(() => {
    setIsLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const currentUser = getCurrentUser();

    if (!currentUser) {
      router.replace("/login");
      return () => controller.abort();
    }

    async function loadDetail() {
      try {
        const detail = await fetchOrderDetail(orderParam, controller.signal);
        setOrder(detail);
        setLoadError("");

        if (detail.status === "PENDING_PAYMENT") {
          const payment = await fetchOrderPayment(
            detail.code,
            controller.signal
          ).catch(() => null);
          if (!controller.signal.aborted) {
            setPaymentInfo(payment);
          }
        } else {
          setPaymentInfo(null);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        if (error instanceof OrderApiError && error.status === 401) {
          logoutUser();
          toast.error("Sesi berakhir", {
            description: "Silakan masuk kembali untuk melihat detail pesanan.",
          });
          router.replace("/login");
          return;
        }

        setLoadError(
          error instanceof Error
            ? error.message
            : "Detail pesanan tidak dapat dimuat. Coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadDetail();
    return () => controller.abort();
  }, [orderParam, reloadKey, router]);

  async function handlePay() {
    if (!order) return;
    setIsPaying(true);
    try {
      const updated = await payOrder(order.code);
      setOrder(updated);
      setPaymentInfo(null);
      toast.success("Pembayaran simulasi berhasil", {
        description: `Status pesanan sekarang: ${ORDER_STATUS_META[updated.status].label}.`,
      });
    } catch (error) {
      if (error instanceof OrderApiError && error.status === 401) {
        logoutUser();
        router.replace("/login");
        return;
      }
      toast.error(
        error instanceof Error ? error.message : "Pembayaran gagal diproses."
      );
    } finally {
      setIsPaying(false);
    }
  }

  async function handleCancel() {
    if (!order) return;
    setIsCancelling(true);
    try {
      const updated = await cancelOrder(order.code);
      setOrder(updated);
      setPaymentInfo(null);
      setConfirmCancel(false);
      toast.success(`Pesanan ${updated.code} berhasil dibatalkan.`);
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
      setIsCancelling(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-page px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1240px] space-y-6">
          <div className="h-36 animate-pulse rounded-2xl border border-border-light bg-white" />
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-2xl border border-border-light bg-white lg:col-span-8" />
            <div className="h-96 animate-pulse rounded-2xl border border-border-light bg-white lg:col-span-4" />
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="min-h-screen bg-page px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl rounded-3xl border border-border-light bg-white p-8 text-center shadow-sm">
          <CircleAlert
            aria-hidden="true"
            className="mx-auto size-10 text-amber-600"
          />
          <h1 className="mt-3 font-serif text-2xl font-bold text-ink">
            Pesanan Tidak Dapat Dimuat
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {loadError || "Pesanan tidak ditemukan."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-border-light px-4 text-xs font-semibold text-ink hover:bg-page"
              href="/pesanan"
            >
              <ArrowLeft aria-hidden="true" className="size-4" />
              Riwayat Pesanan
            </Link>
            <button
              className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-main px-4 text-xs font-semibold text-white hover:bg-primary-hover"
              onClick={reloadDetail}
              type="button"
            >
              <RefreshCw aria-hidden="true" className="size-4" />
              Coba Lagi
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_META[order.status];
  const canPay = order.status === "PENDING_PAYMENT";
  const canCancel =
    order.status === "PENDING_PAYMENT" ||
    order.status === "PRESCRIPTION_REVIEW";
  const currentStepIndex = getStepIndex(order.status);

  const prescriptionRows = order.prescription
    ? [
        { eye: "OD (Kanan)", data: order.prescription.od },
        { eye: "OS (Kiri)", data: order.prescription.os },
      ]
    : [];
  const orderTypeLabel =
    order.type === "FRAME_LENS"
      ? "Frame + Lensa"
      : order.type === "FRAME_ONLY"
        ? "Frame Saja"
        : "Lensa Saja";

  return (
    <div className="min-h-screen bg-page pb-16 pt-24 text-ink">
      <div className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link className="hover:text-main" href="/">
              Beranda
            </Link>
            <span>/</span>
            <Link className="hover:text-main" href="/pesanan">
              Riwayat Pesanan
            </Link>
            <span>/</span>
            <span className="font-semibold text-main">{order.code}</span>
          </nav>

          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-main hover:text-accent-amber"
            href="/pesanan"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Kembali ke Riwayat Pesanan
          </Link>
        </div>

        <section className={`${cardClass} mb-7`}>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 rounded-full ${statusMeta.dotClass}`}
                  />
                  {statusMeta.label}
                </span>

                <span className="rounded-full bg-page px-3 py-1 text-xs font-medium text-muted-foreground">
                  {orderTypeLabel}
                </span>
              </div>

              <h1 className="font-serif text-3xl font-bold text-main">
                Detail Pesanan
              </h1>

              <p className="mt-2 font-mono text-lg font-semibold text-ink">
                #{order.code}
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Dibuat pada {formatDateTime(order.createdAt)}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                {statusMeta.description}
              </p>
            </div>

            <button
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-border-light px-5 py-3 text-sm font-semibold hover:bg-page print:hidden"
              onClick={() => window.print()}
              type="button"
            >
              <Download aria-hidden="true" size={17} />
              Cetak / Simpan PDF
            </button>
          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3 border-b border-border-light pb-4">
                <Package aria-hidden="true" className="text-main" size={21} />
                <h2 className="font-serif text-xl font-bold">Produk Pesanan</h2>
              </div>

              <div className="space-y-4">
                {order.frame && (
                  <div className="flex flex-wrap items-center gap-5 border-b border-border-light pb-4">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-surface-tint">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt={order.frame.name}
                        className="size-full object-contain p-1.5 mix-blend-multiply"
                        src={order.frame.image}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Frame
                      </span>
                      <h3 className="mt-1 font-serif text-xl font-bold text-main">
                        {order.frame.name}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-muted-foreground">
                        Ukuran: {order.frame.size}
                      </p>
                    </div>
                    <strong className="text-base text-main">
                      {rupiah.format(order.price.frame)}
                    </strong>
                  </div>
                )}

                {order.lens && (
                  <div className="flex flex-wrap items-center gap-5">
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-surface-tint">
                      <Glasses
                        aria-hidden="true"
                        className="text-main"
                        size={48}
                        strokeWidth={1.3}
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {order.type === "FRAME_LENS"
                          ? "Lensa Terpasang"
                          : "Lensa Saja"}
                      </span>
                      <h3 className="mt-1 font-serif text-xl font-bold text-main">
                        {order.lens.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground">
                        1 pasang lensa sesuai resep
                      </p>
                    </div>

                    <strong className="text-base text-main">
                      {order.price.lens === 0
                        ? "Termasuk"
                        : rupiah.format(order.price.lens)}
                    </strong>
                  </div>
                )}
              </div>
            </section>

            {order.prescription && (
            <section className={cardClass}>
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-border-light pb-4">
                <div className="flex items-center gap-3">
                  <Eye aria-hidden="true" className="text-main" size={21} />
                  <h2 className="font-serif text-xl font-bold">
                    Parameter Resep Mata
                  </h2>
                </div>
                <span className="rounded-full bg-surface-tint px-3 py-1 text-xs font-semibold text-main">
                  Sumber: {order.prescriptionSource === "OCR" ? "Scan Resep (OCR)" : "Input Manual"}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] text-center text-sm">
                  <thead className="bg-page text-xs text-muted-foreground">
                    <tr>
                      <th className="p-4 text-left">MATA</th>
                      <th className="p-4">SPH</th>
                      <th className="p-4">CYL</th>
                      <th className="p-4">AXIS</th>
                      <th className="p-4">ADD</th>
                    </tr>
                  </thead>

                  <tbody>
                    {prescriptionRows.map((item) => (
                      <tr
                        className="border-b border-border-light"
                        key={item.eye}
                      >
                        <td className="p-4 text-left font-semibold text-main">
                          {item.eye}
                        </td>
                        <td className="p-4 font-mono">
                          {formatPower(item.data.sph)}
                        </td>
                        <td className="p-4 font-mono">
                          {formatPower(item.data.cyl)}
                        </td>
                        <td className="p-4 font-mono">
                          {formatPower(item.data.axis, true)}
                        </td>
                        <td className="p-4 font-mono">
                          {formatPower(item.data.add)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-tint p-4">
                <span className="text-sm font-semibold">
                  Pupillary Distance (PD)
                </span>
                <div className="text-right">
                  <strong className="text-main">
                    {order.pd.total !== null ? `${order.pd.total} mm` : "—"}
                  </strong>
                  {(order.pd.right !== null || order.pd.left !== null) && (
                    <p className="text-xs text-muted-foreground">
                      Kanan: {order.pd.right ?? "—"} mm • Kiri:{" "}
                      {order.pd.left ?? "—"} mm
                    </p>
                  )}
                </div>
              </div>

              {order.prescriptionWarnings.length > 0 && (
                <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <ShieldCheck
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-amber-700"
                    size={20}
                  />
                  <div className="text-xs leading-relaxed text-amber-900">
                    <p className="font-semibold">
                      Catatan Validasi Resep ({order.prescriptionWarnings.length})
                    </p>
                    <p className="mt-1">
                      Kode peringatan: {order.prescriptionWarnings.join(", ")}
                    </p>
                  </div>
                </div>
              )}
            </section>
            )}

            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3 border-b border-border-light pb-4">
                <Glasses aria-hidden="true" className="text-main" size={21} />
                <h2 className="font-serif text-xl font-bold">
                  Spesifikasi Frame & Catatan
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  [
                    "Lebar Lensa (A)",
                    order.frameSize.width ? `${order.frameSize.width} mm` : "—",
                  ],
                  [
                    "Jembatan Hidung",
                    order.frameSize.bridge
                      ? `${order.frameSize.bridge} mm`
                      : "—",
                  ],
                  [
                    "Tinggi Frame (B)",
                    order.frameSize.height
                      ? `${order.frameSize.height} mm`
                      : "—",
                  ],
                  ["Bentuk Frame", formatFrameType(order.frameSize.type)],
                  [
                    "Estimasi Blank",
                    order.frameSize.lensDiameter
                      ? `${order.frameSize.lensDiameter} mm`
                      : "—",
                  ],
                  [
                    "Jenis Pesanan",
                    order.type === "FRAME_LENS"
                      ? "Frame + Lensa"
                      : order.type === "FRAME_ONLY"
                        ? "Frame Saja"
                        : "Uncut Lens",
                  ],
                ].map(([label, value]) => (
                  <div className="rounded-xl bg-page p-4" key={label}>
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-2 font-semibold text-main">{value}</p>
                  </div>
                ))}
              </div>

              {order.notes && (
                <div className="mt-4 rounded-xl border border-border-light bg-page p-4">
                  <p className="text-xs font-semibold text-muted-foreground">
                    Catatan Pelanggan
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink">
                    {order.notes}
                  </p>
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">
            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3 border-b border-border-light pb-4">
                <CreditCard aria-hidden="true" className="text-main" size={21} />
                <h2 className="font-serif text-xl font-bold">
                  Ringkasan Pembayaran
                </h2>
              </div>

              <div className="space-y-3.5 text-sm">
                {order.price.frame > 0 && (
                  <div className="flex justify-between gap-3">
                    <span>Harga Frame</span>
                    <strong>{rupiah.format(order.price.frame)}</strong>
                  </div>
                )}
                {order.lens && (
                  <div className="flex justify-between gap-3">
                    <span>Harga Lensa</span>
                    <strong>{rupiah.format(order.price.lens)}</strong>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <span>Ongkos Kirim</span>
                  <strong>{rupiah.format(order.price.shipping)}</strong>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-surface-tint p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Total Tagihan
                </p>
                <p className="mt-2 font-serif text-3xl font-bold text-main">
                  {rupiah.format(order.price.total)}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {order.paidAt
                    ? `Lunas pada ${formatDateTime(order.paidAt)}`
                    : order.status === "CANCELLED"
                      ? "Pesanan dibatalkan"
                      : "Menunggu pembayaran QRIS simulasi"}
                </p>
              </div>

              {canPay && (
                <div className="mt-5 space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 print:hidden">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-900">
                    <QrCode aria-hidden="true" className="size-4" />
                    Pembayaran QRIS (Simulasi)
                  </div>
                  {paymentInfo && (
                    <p className="break-all rounded-lg bg-white px-2.5 py-2 font-mono text-[11px] text-ink">
                      {paymentInfo.qrString}
                    </p>
                  )}
                  <button
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-main px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
                    disabled={isPaying}
                    onClick={() => void handlePay()}
                    type="button"
                  >
                    {isPaying && (
                      <LoaderCircle
                        aria-hidden="true"
                        className="size-4 animate-spin"
                      />
                    )}
                    {isPaying
                      ? "Memproses Pembayaran..."
                      : "Sudah Bayar (Simulasi QRIS)"}
                  </button>
                </div>
              )}

              {canCancel && (
                <div className="mt-4 print:hidden">
                  {confirmCancel ? (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs">
                      <p className="font-semibold text-rose-900">
                        Yakin ingin membatalkan pesanan ini?
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button
                          className="cursor-pointer rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                          disabled={isCancelling}
                          onClick={() => void handleCancel()}
                          type="button"
                        >
                          {isCancelling ? "Membatalkan..." : "Ya, Batalkan"}
                        </button>
                        <button
                          className="cursor-pointer rounded-lg border border-border-light bg-white px-3 py-1.5 font-semibold text-ink hover:bg-page"
                          disabled={isCancelling}
                          onClick={() => setConfirmCancel(false)}
                          type="button"
                        >
                          Kembali
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-50"
                      onClick={() => setConfirmCancel(true)}
                      type="button"
                    >
                      <XCircle aria-hidden="true" className="size-4" />
                      Batalkan Pesanan
                    </button>
                  )}
                </div>
              )}
            </section>

            <section className={cardClass}>
              <h3 className="mb-5 font-serif text-xl font-bold">
                Status Pesanan
              </h3>

              {order.status === "CANCELLED" ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
                  <p className="font-bold">Dibatalkan</p>
                  <p className="mt-1 text-xs leading-5 text-rose-800">
                    {statusMeta.description}
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  {TIMELINE_STEPS.map((stepStatus, index) => {
                    const stepMeta = ORDER_STATUS_META[stepStatus];
                    const isCurrent = order.status === stepStatus;
                    const isCompleted = currentStepIndex > index;
                    const isSkippedReview =
                      stepStatus === "PRESCRIPTION_REVIEW" &&
                      currentStepIndex > 1 &&
                      (order.type === "FRAME_ONLY" ||
                        order.prescriptionSource === "MANUAL");

                    return (
                      <div className="flex items-start gap-3" key={stepStatus}>
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isCompleted || isCurrent
                              ? "bg-main text-white"
                              : "bg-page text-muted-foreground"
                          }`}
                        >
                          {isCompleted ? "✓" : index + 1}
                        </div>

                        <div>
                          <p
                            className={`text-sm ${
                              isCurrent
                                ? "font-bold text-main"
                                : isCompleted
                                  ? "font-semibold text-ink"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {stepMeta.label}
                          </p>
                          <p className="text-[11px] leading-4 text-muted-foreground">
                            {isSkippedReview
                              ? "Dilewati (resep input manual)"
                              : stepMeta.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
