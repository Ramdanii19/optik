import Link from "next/link";

export default function HeroSection() {
  return (
    <section
      id="home"
      className="relative isolate flex min-h-svh scroll-mt-24 flex-col overflow-hidden bg-primary-dark bg-cover bg-center text-white"
      style={{
        backgroundImage:
          "linear-gradient(90deg, rgba(12, 10, 8, 0.78) 0%, rgba(12, 10, 8, 0.5) 46%, rgba(12, 10, 8, 0.08) 72%), linear-gradient(0deg, rgba(12, 10, 8, 0.6) 0%, rgba(12, 10, 8, 0) 32%), url('/image/optik-hero-background.webp')",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[rgba(12,10,8,0.5)] lg:hidden"
      />
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 items-center px-5 pb-32 pt-32 sm:px-8 lg:px-10 lg:pb-40">
        <div className="max-w-[46rem] motion-safe:animate-[hero-rise_480ms_var(--ease-out-soft)_both]">
          <h1 className="font-display text-[40px] font-normal leading-[1.06] tracking-[-0.02em] sm:text-[56px] lg:text-[68px] lg:tracking-[-0.03em]">
            Kenali bentuk wajahmu, temukan frame-nya
          </h1>
          <p className="mt-6 max-w-[36rem] text-[17px] leading-7 text-white/80 sm:text-[19px] sm:leading-[30px]">
            Satu foto wajah cukup untuk tahu bentuknya. Dari situ kami pilihkan
            frame yang pas dari katalog Optik ABC, lalu lensanya dirakit sesuai
            resepmu.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              className="inline-flex h-12 items-center rounded-[10px] bg-page px-5 text-[15px] font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.98]"
              href="/face-match"
            >
              Coba Face Match
            </Link>
            <Link
              className="inline-flex h-12 items-center text-[15px] text-white/85 underline decoration-white/30 underline-offset-[6px] transition-colors duration-150 hover:text-white hover:decoration-white"
              href="/katalog"
            >
              Lihat katalog frame
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-6 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-2 border-t border-white/15 pt-4 text-[13px] leading-5 text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>Toko dan laboratorium lensa di Bandung</p>
          <p className="tabular-nums">Senin–Sabtu 09.00–20.00 · Minggu 10.00–17.00 WIB</p>
        </div>
      </div>
    </section>
  );
}
