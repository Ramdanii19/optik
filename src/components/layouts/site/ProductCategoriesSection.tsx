import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/custom-ui/SectionHeading";

interface ProductCategory {
  title: string;
  meta: string;
  image: string;
  href: string;
}

const productCategories: ProductCategory[] = [
  {
    title: "Kacamata pria",
    meta: "140+ model",
    image: "/image/kacamata-pria.png",
    href: "/katalog",
  },
  {
    title: "Kacamata wanita",
    meta: "180+ model",
    image: "/image/kacamata-wanita.png",
    href: "/katalog",
  },
  {
    title: "Bulat & retro",
    meta: "Koleksi tortoise",
    image: "/image/kacamata-bulat.png",
    href: "/katalog",
  },
  {
    title: "Titanium ringan",
    meta: "Titanium murni, sekitar 8 g",
    image: "/image/kacamata-titanium.png",
    href: "/katalog",
  },
  {
    title: "Sunglasses",
    meta: "Polarized, UV400",
    image: "/image/kacamata-sun.png",
    href: "/katalog",
  },
];

export default function ProductCategoriesSection() {
  return (
    <section
      aria-labelledby="category-heading"
      className="bg-page px-5 pb-20 pt-20 sm:px-8 lg:px-10 lg:pb-24 lg:pt-24"
    >
      <div className="mx-auto max-w-[1440px]">
        <SectionHeading
          id="category-heading"
          eyebrow="Frame & lensa"
          title="Belanja berdasarkan kategori"
          action={
            <Link
              className="group inline-flex items-center gap-2 text-[15px] text-main transition-colors duration-150 hover:text-primary-hover"
              href="/katalog"
            >
              Lihat semua frame
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                strokeWidth={1.5}
              />
            </Link>
          }
        />

        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {productCategories.map((category) => (
            <Link
              className="group flex flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-main"
              href={category.href}
              key={category.title}
            >
              <span className="relative block aspect-[4/5] overflow-hidden rounded-xl bg-surface-raised">
                <Image
                  alt=""
                  className="object-cover transition-[filter] duration-200 group-hover:brightness-[1.06]"
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                  src={category.image}
                />
              </span>
              <span className="mt-3 text-[15px] font-medium leading-6 text-ink">
                {category.title}
              </span>
              <span className="text-[13px] leading-5 text-subtle">{category.meta}</span>
            </Link>
          ))}

          <Link
            className="group flex flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-main"
            href="/katalog"
          >
            <span className="flex aspect-[4/5] flex-col justify-between rounded-xl border border-border-light bg-surface p-5 transition-colors duration-150 group-hover:bg-surface-raised">
              <span className="font-display text-[28px] leading-none tabular-nums text-ink">
                300+
              </span>
              <span>
                <span className="block text-[15px] leading-6 text-ink">
                  Semua model di katalog
                </span>
                <span className="mt-3 inline-flex items-center gap-2 text-sm text-main">
                  Buka katalog
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    strokeWidth={1.5}
                  />
                </span>
              </span>
            </span>
            <span className="mt-3 text-[15px] font-medium leading-6 text-ink">
              Koleksi lengkap
            </span>
            <span className="text-[13px] leading-5 text-subtle">Frame dan lensa</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
