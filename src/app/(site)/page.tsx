import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  FlaskConical,
  Glasses,
  MessageCircle,
  ScanFace,
  Sparkles,
  Truck,
  UsersRound,
} from "lucide-react";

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

const featureHighlights = [
  {
    title: "FACE MATCH",
    description:
      "Analisis bentuk wajah untuk kurasi frame yang benar-benar serasi.",
    icon: ScanFace,
    iconStyle: "bg-surface-tint text-main",
  },
  {
    title: "FRAME PILIHAN",
    description:
      "Koleksi titanium ultraringan dan aset berkelas untuk kenyamanan harian.",
    icon: Glasses,
    iconStyle: "bg-primary-mint/15 text-main",
  },
  {
    title: "LENSA BERKUALITAS",
    description:
      "Dikerjakan sesuai ukuran yang dikonfirmasi petugas optik.",
    icon: FlaskConical,
    iconStyle: "bg-accent-gold/10 text-accent-amber",
  },
  {
    title: "PANTAU PESANAN",
    description:
      "Ikuti setiap tahap pesanan hingga kacamata tiba.",
    icon: Truck,
    iconStyle: "bg-primary-dark/10 text-primary-dark",
  },
];

const socialItems = [
  { label: "Facebook", icon: UsersRound },
  { label: "Instagram", icon: Camera },
  { label: "LinkedIn", icon: null },
  { label: "WhatsApp", icon: MessageCircle },
];

export default function HomePage() {
  return (
    <>
      <section
        id="home"
        className="relative isolate min-h-svh scroll-mt-24 overflow-hidden bg-cover bg-center text-white"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.3) 58%, rgba(0, 0, 0, 0.4) 100%), linear-gradient(0deg, rgba(0, 0, 0, 0.56), transparent 48%), url('/image/optik-hero-background.webp')",
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[42%] z-0 -translate-y-1/2 select-none whitespace-nowrap text-center font-serif text-[clamp(4rem,14vw,12rem)] tracking-[0.04em] text-transparent"
          style={{ WebkitTextStroke: "1px rgba(255, 255, 255, 0.2)" }}
        >
          OPTIK ABC
        </span>

        <div className="relative z-10 flex min-h-svh w-full items-center px-5 pb-40 pt-28 sm:px-8 lg:px-10">
          <div className="w-full">
            <h1 className="text-center font-sans text-3xl font-black uppercase leading-[0.98] tracking-tight sm:text-5xl md:text-left lg:text-6xl">
              <span className="block">Kenali bentuk wajahmu,</span>
              <span className="block">temukan frame-nya</span>
            </h1>
            <p className="mt-6 text-center text-sm leading-6 text-white/90 sm:text-base sm:leading-7 md:text-left">
              Tak perlu bingung memilih dari puluhan model. Foto wajahmu
              menunjukkan
              <br className="hidden lg:block" /> bentuk yang cocok, dan kami
              merekomendasikan frame yang paling flattering.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <Link
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-gold px-4 text-xs font-semibold text-primary-dark transition-colors hover:bg-white sm:h-12 sm:px-6 sm:text-sm"
                href="#face-match"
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
        </div>

        <div className="absolute inset-x-5 bottom-6 z-10 border-t border-white/20 pt-5 sm:inset-x-8 lg:inset-x-6">
          <div className="text-center md:ml-auto md:text-right">
            <p className="text-xs leading-5 text-white/75 sm:text-sm">
              Layanan perakitan lensa presisi, bingkai kurasi desainer, dan
              jaminan
              <br className="hidden sm:block" /> kenyamanan penglihatan di ujung
              jari Anda.
            </p>
            <div
              aria-label="Tautan sementara ke beranda"
              className="mt-3 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/45 p-1.5 backdrop-blur-md"
              role="group"
            >
              {socialItems.map(({ label, icon: Icon }) => (
                <Link
                  aria-label={`${label} — tautan sementara ke beranda`}
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white/90 transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  href="/"
                  key={label}
                >
                  {Icon ? (
                    <Icon aria-hidden="true" className="size-4" />
                  ) : (
                    <span aria-hidden="true" className="text-xs font-bold">
                      in
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section
        aria-label="Keunggulan layanan Optik ABC"
        className="relative z-20 px-5 pb-6 sm:px-8 lg:px-10"
      >
        <div className="-mt-8 grid gap-2 rounded-2xl border border-white/80 bg-white p-3 shadow-xl shadow-black/10 sm:-mt-6 sm:grid-cols-2 sm:gap-3 sm:p-4 lg:-mt-3 lg:grid-cols-4 lg:gap-0">
          {featureHighlights.map(({ title, description, icon: Icon, iconStyle }) => (
            <article
              className="flex items-center gap-3 rounded-xl px-2 py-2 lg:border-r lg:border-border-light lg:px-4 lg:last:border-r-0"
              key={title}
            >
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}>
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="text-xs font-bold tracking-wide text-ink">
                  {title}
                </h2>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  {description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-page px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto">
          <div className="mb-10 sm:mb-14">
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
