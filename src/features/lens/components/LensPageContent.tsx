"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  Glasses,
  Info,
  Minus,
  MonitorSmartphone,
  Plus,
  Sun,
} from "lucide-react";

import {
  faqs,
  lensTypes,
  type LensType,
} from "@/features/lens/data/lenses";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const icons = {
  eye: Eye,
  devices: MonitorSmartphone,
  sun: Sun,
};

// KOMPONEN KARTU LENSA
function LensCard({
  lens,
  onChoose,
}: {
  lens: LensType;
  onChoose: (lens: LensType) => void;
}) {
  const [showInfo, setShowInfo] = useState(false);

  const Icon = icons[lens.icon];
  const amber = lens.tone === "amber";

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-[#E4DFD5] bg-white p-3 shadow-sm transition-shadow hover:shadow-md">

      {/* ILUSTRASI LENSA */}
      <div className="relative flex aspect-[4/3] items-center justify-center rounded-xl bg-[#ecf4f2]">
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#1C2524]">
          {lens.badge}
        </span>

        <span className="flex size-20 items-center justify-center rounded-full bg-white/80 shadow-inner">
          <Icon
            className={
              amber
                ? "size-8 text-amber-700"
                : "size-8 text-[#0F4C4A]"
            }
          />
        </span>
      </div>

      {/* INFORMASI LENSA */}
      <div className="flex flex-1 flex-col px-2 pb-1 pt-4">
        <h3 className="text-base font-bold text-[#1C2524]">
          {lens.name}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-[#6b7473]">
          {lens.description}
        </p>

        <span
          className={`mt-3 w-fit rounded-md px-2 py-1 text-[10px] font-semibold ${amber
              ? "bg-amber-50 text-amber-800"
              : "bg-[#ecf4f2] text-[#0F4C4A]"
            }`}
        >
          Cocok: {lens.suitable}
        </span>

        {showInfo && (
          <p className="mt-3 rounded-lg bg-[#f5f1e8] p-2.5 text-[11px] leading-relaxed text-[#4b5756]">
            Harga yang tercantum hanya untuk lensa.
            Jenis lensa final dipilih pada form
            pemesanan.
          </p>
        )}

        {/* HARGA DAN TOMBOL */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between gap-2 border-t border-[#f0f4f3] pt-4">

            <span className="rounded-full bg-[#111817] px-3.5 py-1.5 text-xs font-bold text-white">
              {rupiah.format(lens.price)}
            </span>

            <div className="flex items-center gap-2">

              {/* TOMBOL INFORMASI */}
              <button
                type="button"
                aria-label={`Info ${lens.name}`}
                aria-expanded={showInfo}
                onClick={() => setShowInfo((v) => !v)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-[#ecf4f2] text-[#0F4C4A] transition-colors hover:bg-[#dcebe7]"
              >
                <Info size={15} />
              </button>

              {/* TOMBOL PILIH LENSA */}
              <button
                type="button"
                aria-label={`Pilih ${lens.name}`}
                onClick={() => onChoose(lens)}
                className="flex size-8 cursor-pointer items-center justify-center rounded-full bg-[#0F4C4A] text-white shadow-sm transition-all hover:bg-[#155a57] active:scale-95"
              >
                <ArrowRight size={16} />
              </button>

            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

// HALAMAN UTAMA LENSA
export default function LensPageContent() {
  const router = useRouter();

  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // NAVIGASI PEMESANAN LENSA SAJA
  function handleChooseLens(lens: LensType) {
    router.push(
      `/lensa/pesan?jenis=${encodeURIComponent(lens.name)}`
    );
  }

  return (
    <main className="min-h-screen w-full bg-[#f5f1e8] pb-20 pt-24 sm:pt-28">

      {/* CONTAINER FULL WIDTH */}
      <div className="w-full px-4 sm:px-8 lg:px-12">

        {/* HERO SECTION */}
        <section className="grid w-full items-center gap-8 lg:grid-cols-2 lg:gap-12">

          {/* KONTEN HERO */}
          <div className="min-w-0">

            {/* BREADCRUMB */}
            <nav className="mb-6 flex items-center gap-2 text-xs text-[#6b7473]">
              <Link
                href="/"
                className="hover:text-[#0F4C4A]"
              >
                Beranda
              </Link>

              <span>/</span>

              <span className="font-medium text-[#1C2524]">
                Lensa
              </span>
            </nav>

            {/* JUDUL */}
            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-[#1C2524] sm:text-5xl">
              Ganti lensa kacamata Anda
            </h1>

            {/* DESKRIPSI */}
            <p className="mt-5 text-sm leading-relaxed text-[#4b5756] sm:text-base">
              Sudah punya frame? Pesan lensa baru sesuai
              resep Anda. Lensa dikirim bulat, siap
              dipasang di optik pilihan Anda.
            </p>

            {/* TOMBOL PEMESANAN */}
            <div className="mt-7 flex flex-wrap gap-3">

              {/* PESAN LENSA SAJA */}
              <Link
                href="/lensa/pesan"
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F4C4A] px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#155a57]"
              >
                <Eye size={16} />
                Pesan lensa saja
              </Link>

              {/* PILIH FRAME + LENSA */}
              <Link
                href="/lensa/paket"
                className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4DFD5] bg-white px-5 text-sm font-semibold text-[#1C2524] transition-colors hover:bg-[#ecf4f2]"
              >
                <Glasses size={16} />
                Pilih frame + lensa
              </Link>

            </div>

            {/* LINK KATALOG FRAME */}
            <p className="mt-6 text-xs text-[#6b7473]">
              Hanya ingin membeli frame?{" "}
              <Link
                href="/katalog"
                className="font-semibold text-[#0F4C4A] underline underline-offset-2"
              >
                Buka Katalog Frame
              </Link>
            </p>
          </div>

          {/* GAMBAR HERO BARU */}
          <div className="relative aspect-[4/3] w-full min-w-0 overflow-hidden rounded-2xl bg-[#dcebe7] shadow-lg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/image/frames/lensa.png"
              alt="Lensa optik transparan Optik ABC"
              className="h-full w-full object-cover"
            />
          </div>

        </section>

        {/* INFORMASI PEMESANAN */}
        <div className="mt-10 flex w-full items-start gap-3 rounded-xl border border-[#E4DFD5] bg-[#efe9dc] p-4 text-xs leading-relaxed text-[#4b5756] sm:p-5">

          <Info
            size={16}
            className="mt-0.5 shrink-0 text-[#0F4C4A]"
          />

          <p>
            <strong>Khusus pemesanan Lensa Saja:</strong>{" "}
            Lensa dikirim bulat belum dipotong.
            Pemotongan dan pemasangan ke frame dilakukan
            di optik pilihan Anda. Jika pesan Paket
            Frame + Lensa, lensa dipotong dan dipasang
            pada frame setelah pemeriksaan oleh optik.
          </p>

        </div>

        {/* JENIS LENSA */}
        <section
          className="mt-14 w-full scroll-mt-28 sm:mt-16"
          id="jenis-lensa"
        >
          <h2 className="font-serif text-3xl font-bold text-[#1C2524]">
            Jenis Lensa
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">

            {lensTypes.map((lens) => (
              <LensCard
                key={lens.id}
                lens={lens}
                onChoose={handleChooseLens}
              />
            ))}

          </div>

          <p className="mt-4 text-xs text-[#6b7473]">
            Jenis lensa dipilih pada form pemesanan.
          </p>
        </section>

        {/* FAQ SECTION */}
        <section className="mt-16 grid w-full gap-8 border-t border-[#E4DFD5] pt-12 lg:mt-20 lg:grid-cols-2 lg:gap-12">

          {/* JUDUL FAQ */}
          <div className="min-w-0">

            <h2 className="font-serif text-3xl font-bold leading-tight text-[#1C2524] sm:text-4xl">
              Ada pertanyaan? Kami siap membantu.
            </h2>

            <p className="mt-4 text-sm leading-relaxed text-[#4b5756]">
              Punya pertanyaan seputar pemesanan lensa
              saja, paket frame dan lensa, resep kacamata,
              atau pemasangan ke frame lama Anda?
              Temukan jawabannya di sini.
            </p>

          </div>

          {/* DAFTAR PERTANYAAN */}
          <div className="min-w-0">

            {faqs.map((faq, i) => {
              const open = openFaq === i;

              return (
                <div
                  key={faq.question}
                  className="border-b border-[#E4DFD5] py-5"
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() =>
                      setOpenFaq(open ? null : i)
                    }
                    className="group flex w-full cursor-pointer items-center justify-between text-left"
                  >
                    <span className="pr-4 text-base font-semibold text-[#1C2524] transition-colors group-hover:text-[#0F4C4A]">
                      {faq.question}
                    </span>

                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#ecf4f2] text-[#1C2524] transition-colors group-hover:bg-[#0F4C4A] group-hover:text-white">
                      {open ? (
                        <Minus size={14} />
                      ) : (
                        <Plus size={14} />
                      )}
                    </span>
                  </button>

                  {open && (
                    <p className="mt-3 text-sm leading-relaxed text-[#4b5756]">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}

          </div>
        </section>

      </div>
    </main>
  );
}
