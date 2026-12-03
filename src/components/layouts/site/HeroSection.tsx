import Link from "next/link";
import {
  ArrowRight,
  Camera,
  MessageCircle,
  ScanFace,
  UsersRound,
} from "lucide-react";

const socialItems = [
  { label: "Facebook", icon: UsersRound },
  { label: "Instagram", icon: Camera },
  { label: "LinkedIn", icon: null },
  { label: "WhatsApp", icon: MessageCircle },
];

export default function HeroSection() {
  return (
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
              href="/katalog"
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
  );
}
