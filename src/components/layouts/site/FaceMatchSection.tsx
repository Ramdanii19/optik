import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ScanFace } from "lucide-react";

export default function FaceMatchSection() {
  return (
    <section
      className="mx-5 my-10 grid scroll-mt-24 gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-dark via-main to-primary-light px-5 py-7 text-white shadow-xl shadow-primary-dark/15 sm:mx-8 sm:px-8 sm:py-9 lg:mx-10 lg:my-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:px-8 lg:py-8"
      id="face-match"
    >
      <div className="text-center lg:text-left">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-accent-gold"
          />
          Face Match
        </span>
        <h2 className="mt-5 font-serif text-3xl leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
          Bingung Memilih Frame Kacamata yang Cocok?
          <span className="mt-1 block italic text-[#E7BD87]">
            Mulai dari bentuk wajah Anda.
          </span>
        </h2>
        <p className="mt-5 text-sm leading-6 text-white/75 sm:text-base sm:leading-7">
          Unggah satu foto. Face Match menganalisis proporsi wajah Anda (oval,
          bulat, persegi, hati), lalu menampilkan frame yang serasi dari koleksi
          kami.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-gold px-4 text-xs font-semibold text-primary-dark transition-colors hover:bg-white sm:h-12 sm:px-6 sm:text-sm"
            href="/face-match"
          >
            <ScanFace aria-hidden="true" className="size-3.5 sm:size-4" />
            Face Match
          </Link>
          <Link
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:h-12 sm:px-6 sm:text-sm"
            href="#frame"
          >
            Explore Frame
            <ArrowRight aria-hidden="true" className="size-3.5 sm:size-4" />
          </Link>
        </div>
      </div>

      <div className="hidden min-w-0 rounded-3xl border border-white/15 bg-white/10 p-3 shadow-2xl shadow-black/15 backdrop-blur-sm sm:p-4 lg:block lg:min-w-[360px] lg:w-[55%] lg:justify-self-end">
        <div className="relative aspect-[1.4] overflow-hidden rounded-2xl bg-primary-dark/50">
          <Image
            alt="Analisis bentuk wajah untuk rekomendasi frame"
            className="object-cover"
            fill
            sizes="(max-width: 200px) 100vw, 40vw"
            src="/image/face-match.jpg"
          />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-600/90 px-2.5 py-1 text-[10px] font-semibold text-white shadow-sm">
            <ScanFace aria-hidden="true" className="size-3" />
            FACE MATCH
          </span>
          <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-sm">
            Bentuk Wajah: Oval
          </span>
        </div>

        <div className="px-1 pb-1 pt-4">
          <h3 className="font-serif text-lg font-bold sm:text-xl">
            Karakter Wajah: Oval Tegas
          </h3>
          <p className="mt-1.5 text-xs leading-5 text-white/75">
            Rekomendasi frame: Sekar Titanium S3 / Geometric Ringan untuk
            proporsi rahang dan tulang pipi yang harmonis.
          </p>
          <Link
            className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent-gold px-4 text-xs font-semibold text-primary-dark transition-colors hover:bg-white sm:text-sm"
            href="#frame"
          >
            Lihat Rekomendasi Frame
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
