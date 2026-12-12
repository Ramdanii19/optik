import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Ketentuan Layanan | Optik ABC",
  description: "Ketentuan layanan pemesanan kacamata dan lensa di Optik ABC Semarang.",
};

export default function TermsPage() {
  return (
    <section className="min-h-[70vh] bg-page px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:px-10">
      <div className="mx-auto max-w-3xl rounded-3xl border border-border-light bg-white p-6 shadow-sm sm:p-10">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-main hover:text-accent-amber"
          href="/register"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Kembali
        </Link>

        <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
          DOKUMEN LAYANAN
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink">
          Ketentuan Layanan Optik ABC
        </h1>

        <div className="mt-6 space-y-5 text-sm leading-6 text-muted-foreground">
          <div>
            <h2 className="font-semibold text-ink">1. Keakuratan Data Resep</h2>
            <p className="mt-1">
              Pelanggan bertanggung jawab memeriksa kembali angka resep (SPH, CYL,
              AXIS, ADD, dan PD) sebelum menyetujui pemesanan. Pesanan yang dibuat
              dari hasil OCR dan masih memiliki peringatan akan ditinjau oleh
              optisien terlebih dahulu.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-ink">2. Pemrosesan &amp; Pembatalan</h2>
            <p className="mt-1">
              Pesanan dapat dibatalkan selama berstatus Menunggu Pembayaran atau
              Verifikasi Resep. Setelah lensa masuk proses laboratorium optik,
              pesanan tidak dapat dibatalkan.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-ink">3. Pembayaran Simulasi</h2>
            <p className="mt-1">
              Fitur QRIS pada versi aplikasi ini bersifat simulasi untuk pengujian
              alur pemesanan dan tidak melakukan pemotongan dana sungguhan.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
