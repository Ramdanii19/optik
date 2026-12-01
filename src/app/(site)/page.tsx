import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  FlaskConical,
  Glasses,
  MessageCircle,
  ScanFace,
  Sparkles,
  Sun,
  Truck,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import TestimonialsSection from "@/components/layouts/site/TestimonialsSection";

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

interface ProductCategory {
  badge: string;
  eyebrow: string;
  title: string;
  image: string | null;
  icon: LucideIcon;
  gradient: string;
}

const productCategories: ProductCategory[] = [
  {
    badge: "140+ MODEL",
    eyebrow: "EDITORIAL FRAME",
    title: "Kacamata Pria",
    image: "/image/kacamata-pria.png",
    icon: Glasses,
    gradient: "from-stone-400 via-main to-primary-dark",
  },
  {
    badge: "180+ MODEL",
    eyebrow: "FEMININE EDIT",
    title: "Kacamata Wanita",
    image: "/image/kacamata-wanita.png",
    icon: Camera,
    gradient: "from-accent-gold/70 via-primary-hover to-primary-dark",
  },
  {
    badge: "KOLEKSI TORTOISE",
    eyebrow: "HERITAGE CLASSIC",
    title: "Bulat & Retro",
    image: "/image/kacamata-bulat.png",
    icon: Glasses,
    gradient: "from-amber-700 via-main to-primary-dark",
  },
  {
    badge: "ULTRA RINGAN 8G",
    eyebrow: "PURE TITANIUM",
    title: "Titanium Ringan",
    image: "/image/kacamata-titanium.png",
    icon: Sparkles,
    gradient: "from-stone-300 via-primary-light to-primary-dark",
  },
  {
    badge: "UV400 PROTECTION",
    eyebrow: "POLARIZED OPTICS",
    title: "Sunglasses",
    image: "/image/kacamata-sun.png",
    icon: Sun,
    gradient: "from-slate-500 via-primary-hover to-primary-dark",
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

      <section
        aria-labelledby="category-heading"
        className="bg-page px-5 pb-12 pt-10 sm:px-8 lg:px-10 lg:pt-12"
      >
        <div className="mb-6 flex flex-col items-center justify-between gap-4 text-center md:flex-row md:items-end md:text-left">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
              KURASI FRAME &amp; LENSA
            </p>
            <h2
              className="mt-2 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl"
              id="category-heading"
            >
              Belanja Berdasarkan Kategori
            </h2>
          </div>
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-main transition-colors hover:text-accent-amber"
            href="#frame"
          >
            Lihat Semua Kategori
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-4">
          {productCategories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                className="group relative isolate flex aspect-[0.76] min-h-[180px] flex-col overflow-hidden rounded-2xl bg-primary-dark p-3 text-white shadow-sm transition-transform hover:-translate-y-1 hover:shadow-lg sm:p-4"
                href="#frame"
                key={category.title}
              >
                {category.image ? (
                  <Image
                    alt=""
                    className="z-0 object-cover transition-transform duration-500 group-hover:scale-105"
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    src={category.image}
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 z-0 bg-gradient-to-br ${category.gradient}`}
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-[1] bg-gradient-to-t from-black/80 via-black/10 to-black/5"
                />
                {!category.image && (
                  <Icon
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 z-[2] size-20 -translate-x-1/2 -translate-y-1/2 text-white/20"
                  />
                )}
                <span className="relative z-10 w-fit rounded-full bg-white/85 px-2.5 py-1 text-[9px] font-semibold text-ink">
                  {category.badge}
                </span>
                <div className="relative z-10 mt-auto flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[9px] font-medium tracking-wide text-white/75">
                      {category.eyebrow}
                    </p>
                    <h3 className="mt-1 font-serif text-sm font-bold leading-tight sm:text-base">
                      {category.title}
                    </h3>
                  </div>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/25 transition-colors group-hover:bg-white/40">
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </span>
                </div>
              </Link>
            );
          })}

          <Link
            className="group relative isolate flex aspect-[0.76] min-h-[180px] flex-col overflow-hidden rounded-2xl border border-primary-mint/20 bg-gradient-to-br from-primary-dark via-main to-primary-hover p-3 text-white shadow-sm transition-all hover:-translate-y-1 hover:border-primary-mint/40 hover:shadow-lg sm:p-4"
            href="#frame"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[35%] -translate-x-1/2 -translate-y-1/2 text-white/10 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-105"
            >
              <Glasses className="size-32 stroke-[1.1]" />
            </span>
            <span className="relative z-10 w-fit rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[9px] font-semibold text-white/90 backdrop-blur-sm">
              300+ MODEL
            </span>
            <div className="relative z-10 mt-auto">
              <p className="text-[9px] font-semibold tracking-[0.16em] text-primary-mint">
                OPTIK ABC COLLECTION
              </p>
              <h3 className="mt-1 font-serif text-lg font-bold leading-tight sm:text-xl">
                Jelajahi Koleksi Kami
              </h3>
              <p className="mt-2 text-[10px] leading-4 text-white/75">
                Temukan frame yang cocok untuk gaya Anda.
              </p>
            </div>
            <span className="relative z-10 mt-3 flex items-center justify-between border-t border-white/20 pt-2.5 text-xs font-semibold">
              Lihat Katalog
              <span className="flex size-7 items-center justify-center rounded-full bg-accent-gold text-primary-dark transition-transform group-hover:translate-x-0.5">
                <ArrowRight aria-hidden="true" className="size-4" />
              </span>
            </span>
          </Link>
        </div>
      </section>

      <section
        className="mx-5 my-10 grid scroll-mt-24 gap-8 overflow-hidden rounded-3xl bg-gradient-to-br from-primary-dark via-main to-primary-light px-5 py-7 text-white shadow-xl shadow-primary-dark/15 sm:mx-8 sm:px-8 sm:py-9 lg:mx-10 lg:my-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:px-8 lg:py-8"
        id="face-match"
      >
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-accent-gold" />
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
            bulat, persegi, hati), lalu menampilkan frame yang serasi dari
            koleksi kami.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3 lg:justify-start">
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

          <div className="grid gap-4 md:grid-cols-2">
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

      <TestimonialsSection />
    </>
  );
}
