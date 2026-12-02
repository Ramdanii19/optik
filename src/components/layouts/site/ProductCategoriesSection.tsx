import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Glasses,
  Sparkles,
  Sun,
  type LucideIcon,
} from "lucide-react";

interface ProductCategory {
  badge: string;
  eyebrow: string;
  title: string;
  image: string | null;
  icon: LucideIcon;
  gradient: string;
  href: string;
}

const productCategories: ProductCategory[] = [
  {
    badge: "140+ MODEL",
    eyebrow: "EDITORIAL FRAME",
    title: "Kacamata Pria",
    image: "/image/kacamata-pria.png",
    icon: Glasses,
    gradient: "from-stone-400 via-main to-primary-dark",
     href: "/katalog",
  },
  {
    badge: "180+ MODEL",
    eyebrow: "FEMININE EDIT",
    title: "Kacamata Wanita",
    image: "/image/kacamata-wanita.png",
    icon: Camera,
    gradient: "from-accent-gold/70 via-primary-hover to-primary-dark",
     href: "/katalog",
  },
  {
    badge: "KOLEKSI TORTOISE",
    eyebrow: "HERITAGE CLASSIC",
    title: "Bulat & Retro",
    image: "/image/kacamata-bulat.png",
    icon: Glasses,
    gradient: "from-amber-700 via-main to-primary-dark",
     href: "/katalog",
  },
  {
    badge: "ULTRA RINGAN 8G",
    eyebrow: "PURE TITANIUM",
    title: "Titanium Ringan",
    image: "/image/kacamata-titanium.png",
    icon: Sparkles,
    gradient: "from-stone-300 via-primary-light to-primary-dark",
     href: "/katalog",
  },
  {
    badge: "UV400 PROTECTION",
    eyebrow: "POLARIZED OPTICS",
    title: "Sunglasses",
    image: "/image/kacamata-sun.png",
    icon: Sun,
    gradient: "from-slate-500 via-primary-hover to-primary-dark",
     href: "/katalog",
  },
];

export default function ProductCategoriesSection() {
  return (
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
          href="/katalog"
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
              href="/katalog"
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
          href="/katalog"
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
  );
}
