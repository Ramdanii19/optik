import Link from "next/link";
import { Eye, Glasses, Info } from "lucide-react";

export default function LensHeroSection() {
  return (
    <section className="grid w-full items-center gap-8 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-dark via-primary-dark to-main p-6 text-white shadow-xl shadow-black/15 sm:p-8 lg:grid-cols-2 lg:gap-12 lg:p-10">
      <div className="min-w-0 text-center lg:text-left">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.18em] text-primary-mint">
          Lensa resep
        </p>
        <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-4xl lg:text-2xl xl:text-3xl 2xl:text-4xl">
          <span className="block md:inline">Ganti lensa </span>
          <span className="block md:inline">kacamata Anda</span>
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base md:text-base">
          Sudah punya frame? Pesan lensa baru sesuai resep Anda. Lensa dikirim
          bulat, siap dipasang di optik pilihan Anda.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
          <Link
            href="/lensa/pesan"
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent-gold px-5 text-sm font-semibold text-primary-dark shadow-sm transition-colors hover:bg-white md:text-base"
          >
            <Eye size={16} />
            Pesan lensa saja
          </Link>
          <Link
            href="/lensa/paket"
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/20 md:text-base"
          >
            <Glasses size={16} />
            Pilih frame + lensa
          </Link>
        </div>
        <p className="mt-6 text-center text-sm text-white/75 sm:text-base lg:text-left">
          Hanya ingin membeli frame?{" "}
          <Link
            href="/katalog"
            className="font-semibold text-accent-gold underline underline-offset-2 transition-colors hover:text-white"
          >
            Buka Katalog Frame
          </Link>
        </p>
        <p className="mt-5 rounded-xl border border-white/15 bg-white/10 p-4 text-center text-xs leading-relaxed text-white/75 sm:p-5 lg:text-left">
          <Info
            aria-hidden="true"
            className="mr-1 inline-block size-4 align-middle text-primary-mint"
          />
          <strong className="font-semibold text-white">Khusus pemesanan Lensa Saja:</strong>{" "}
          Lensa dikirim bulat belum dipotong. Pemotongan dan pemasangan ke frame
          dilakukan di optik pilihan Anda. Jika pesan Paket Frame + Lensa, lensa
          dipotong dan dipasang pada frame setelah pemeriksaan oleh optik.
        </p>
      </div>
      <div className="relative hidden aspect-[4/3] w-full min-w-0 max-w-lg overflow-hidden rounded-2xl bg-[#dcebe7] shadow-lg lg:block lg:w-3/4 lg:justify-self-end">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/image/frames/lensa.png"
          alt="Lensa optik transparan Optik ABC"
          className="h-full w-full object-cover"
        />
      </div>
    </section>
  );
}
