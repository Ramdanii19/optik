import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Kebijakan Privasi | Optik ABC",
  description: "Kebijakan privasi data akun, foto Face Match, dan resep optik di Optik ABC.",
};

export default function PrivacyPage() {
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
          PRIVASI PENGGUNA
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink">
          Kebijakan Privasi Optik ABC
        </h1>

        <div className="mt-6 space-y-5 text-sm leading-6 text-muted-foreground">
          <div>
            <h2 className="font-semibold text-ink">1. Foto Wajah &amp; Foto Resep</h2>
            <p className="mt-1">
              Foto yang Anda unggah untuk fitur AI Face Match maupun OCR resep
              hanya diproses sementara di memori untuk menghasilkan analisis dan
              tidak disimpan di server database Optik ABC.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-ink">2. Data Akun &amp; Pesanan</h2>
            <p className="mt-1">
              Email, riwayat pesanan, dan parameter resep pesanan disimpan secara
              aman untuk keperluan perakitan lensa, pelacakan status pesanan, dan
              layanan purnajual.
            </p>
          </div>
          <div>
            <h2 className="font-semibold text-ink">3. Kerahasiaan Sesi</h2>
            <p className="mt-1">
              Token autentikasi disimpan di penyimpanan sesi browser Anda.
              Gunakan tombol Keluar apabila Anda memakai perangkat bersama.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
