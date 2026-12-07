import Link from "next/link";
import { ArrowRight, ScanFace } from "lucide-react";

export default function CatalogBanner() {
  return (
    <section className="relative my-4 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#0F4C4A] via-[#0F4C4A] to-[#072D2C] shadow-sm">
      <div className="grid min-h-[220px] grid-cols-1 items-center md:min-h-[240px] md:grid-cols-12">
        <div className="relative hidden h-48 overflow-hidden md:col-span-5 md:block md:h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/image/frames/banner-katalog.png"
            alt="Butik Optik ABC"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent via-[#0F4C4A]/30 to-[#0F4C4A] md:block" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F4C4A] via-transparent to-transparent md:hidden" />
        </div>
        <div className="flex flex-col items-center justify-center space-y-2.5 px-6 py-4 text-center sm:px-8 sm:py-5 md:col-span-7 md:items-start md:text-left lg:px-10 lg:py-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-mint">
            <span className="h-1.5 w-1.5 rounded-full bg-primary-mint" />
            <span>Koleksi Pilihan 2025</span>
          </div>
          <h1 className="font-serif text-2xl font-bold leading-[1.2] tracking-tight text-white sm:text-3xl md:text-2xl lg:text-[34px]">
            Temukan Frame Presisi Sesuai Karakter &amp; Wajah Anda
          </h1>
          <p className="max-w-xl text-[13px] leading-relaxed text-white/75 sm:text-[14px] md:text-[13px]">
            Kurasi frame kacamata berkualitas tinggi dengan garansi adaptasi
            dan presisi refraksi 100% dari optometris Optik ABC.
          </p>
          <div className="flex items-center gap-3 pt-1">
            <Link
              href="/face-match"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-gold px-4 text-xs font-semibold text-primary-dark transition-colors hover:bg-white sm:h-12 sm:px-6 sm:text-sm"
            >
              <ScanFace aria-hidden="true" className="size-3.5 sm:size-4" />
              Coba AI Face Match
            </Link>
            <Link
              href="#katalog-grid"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById("katalog-grid")?.scrollIntoView({
                  behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "auto"
                    : "smooth",
                });
              }}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:h-12 sm:px-6 sm:text-sm"
            >
              Jelajahi Sekarang
              <ArrowRight aria-hidden="true" className="size-3.5 sm:size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
