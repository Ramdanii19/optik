import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, Glasses, ScanFace, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Optik ABC | Kacamata79 Semarang",
  description:
    "Temukan frame dan lensa yang tepat, lalu jelajahi rekomendasi personal dengan Face Match dari Optik ABC.",
};

const services = [
  {
    id: "frame",
    icon: Glasses,
    eyebrow: "PILIHAN FRAME",
    title: "Temukan frame yang terasa seperti Anda.",
    description:
      "Jelajahi beragam gaya frame untuk melengkapi aktivitas dan karakter Anda.",
  },
  {
    id: "lensa",
    icon: Sparkles,
    eyebrow: "LENSA YANG TEPAT",
    title: "Kenyamanan melihat dimulai dari lensa.",
    description:
      "Kenali pilihan lensa dan temukan yang sesuai dengan kebutuhan penglihatan Anda.",
  },
  {
    id: "face-match",
    icon: ScanFace,
    eyebrow: "FACE MATCH",
    title: "Coba frame yang serasi dengan wajah Anda.",
    description:
      "Mulai dengan Face Match untuk mendapatkan rekomendasi frame yang lebih personal.",
  },
];

export default function HomePage() {
  return (
    <>
      <section
        id="home"
        className="relative isolate flex min-h-[90svh] scroll-mt-24 items-center overflow-hidden bg-hero-teal text-white"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_78%_28%,rgba(45,212,191,0.2),transparent_32%),radial-gradient(circle_at_15%_85%,rgba(201,151,56,0.12),transparent_30%)]"
        />
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-20 pt-32 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
          <div className="max-w-2xl">
            <p className="mb-5 text-xs font-semibold tracking-[0.22em] text-accent-gold sm:text-sm">
              OPTIK ABC · KACAMATA79 SEMARANG
            </p>
            <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Lihat dunia dengan{" "}
              <span className="text-primary-mint">gaya Anda.</span>
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-7 text-white/75 sm:text-base">
              Temukan frame dan lensa yang menemani keseharian Anda, dengan
              rekomendasi personal dari Optik ABC.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                className="inline-flex h-12 items-center gap-2 rounded-full bg-accent-gold px-6 text-sm font-semibold text-primary-dark transition-colors hover:bg-white"
                href="#frame"
              >
                Jelajahi pilihan
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                href="#face-match"
              >
                <ScanFace aria-hidden="true" className="size-4" />
                Coba Face Match
              </Link>
            </div>
          </div>

          <div className="relative mx-auto hidden aspect-square w-full max-w-md items-center justify-center lg:flex">
            <div
              aria-hidden="true"
              className="absolute inset-8 rounded-full border border-white/10"
            />
            <div
              aria-hidden="true"
              className="absolute inset-16 rounded-full border border-white/10"
            />
            <div className="relative flex size-64 items-center justify-center rounded-full border border-white/15 bg-white/5 shadow-2xl shadow-black/20 backdrop-blur-sm">
              <Glasses aria-hidden="true" className="size-36 stroke-[1.1] text-white/90" />
              <span className="absolute -right-7 top-10 rounded-full border border-white/15 bg-primary-dark/60 px-4 py-2 text-xs font-medium text-white/85 backdrop-blur-md">
                Sejak 1979
              </span>
              <span className="absolute -bottom-4 left-0 rounded-full border border-white/15 bg-primary-dark/60 px-4 py-2 text-xs font-medium text-white/85 backdrop-blur-md">
                Temukan gaya Anda
              </span>
            </div>
          </div>
        </div>

        <Link
          aria-label="Gulir untuk melihat layanan"
          className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 items-center justify-center rounded-full border border-white/20 p-3 text-white/70 transition-colors hover:text-white sm:flex"
          href="#frame"
        >
          <ArrowDown aria-hidden="true" className="size-4" />
        </Link>
      </section>

      <section className="bg-page px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 max-w-2xl sm:mb-14">
            <p className="text-xs font-semibold tracking-[0.2em] text-main">
              JELAJAHI OPTIK ABC
            </p>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Temukan yang tepat untuk Anda.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  className="scroll-mt-28 rounded-3xl border border-border-light bg-surface p-6 shadow-sm transition-shadow hover:shadow-lg sm:p-8"
                  id={service.id}
                  key={service.id}
                >
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-surface-tint text-main">
                    <Icon aria-hidden="true" className="size-6" />
                  </div>
                  <p className="mt-8 text-[10px] font-semibold tracking-[0.18em] text-main">
                    {service.eyebrow}
                  </p>
                  <h3 className="mt-3 font-serif text-xl font-semibold leading-snug text-ink">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {service.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
