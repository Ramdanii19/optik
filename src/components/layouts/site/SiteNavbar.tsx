"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, ScanFace, X } from "lucide-react";
import { usePathname } from "next/navigation";

const navigation = [
  { label: "Beranda", href: "/#home", match: (p: string) => p === "/" },
  { label: "Frame", href: "/katalog", match: (p: string) => p.startsWith("/katalog") },
  { label: "Lensa", href: "/lensa", match: (p: string) => p.startsWith("/lensa") },
  {
    label: "Face Match",
    href: "/face-match",
    hasIcon: true,
    match: (p: string) => p.startsWith("/face-match"),
  },
];

function FaceMatchIcon() {
  return <ScanFace aria-hidden="true" className="size-3.5" />;
}

export default function SiteNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 12);

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  const headerStyle = isScrolled
    ? "border-white/10 bg-primary-dark/70 py-2.5 shadow-lg shadow-black/10 backdrop-blur-xl"
    : pathname !== "/"
      ? "border-white/10 bg-primary-dark py-3 shadow-lg shadow-black/10 backdrop-blur-xl"
      : "border-transparent bg-transparent py-3";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,padding,backdrop-filter] duration-300 ${headerStyle}`}
    >
      <div className="mx-auto grid grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
        <Link
          aria-label="Optik ABC, beranda"
          className="flex w-fit items-center gap-2.5"
          href="/"
        >
          <Image
            alt=""
            className="h-5 w-10 object-contain"
            height={887}
            src="/logo/logo.png"
            width={1774}
          />
          <span className="flex flex-col">
            <span className="font-serif text-lg font-bold leading-tight text-accent-gold">
              OPTIK ABC
            </span>
            <span className="text-[10px] font-semibold tracking-[0.1em] text-white/70">
              PRESCRIPTION EYEWEAR
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full border border-white/15 bg-black/55 p-1 shadow-lg shadow-black/15 backdrop-blur-lg lg:flex"
        >
          {navigation.map((item) => {
            const isActive = item.match(pathname);

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-accent-gold"
                    : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
                href={item.href}
                key={item.label}
              >
                {item.hasIcon && <FaceMatchIcon />}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center justify-end gap-3 lg:flex">
          <Link
            className="rounded-full px-3 py-2 text-sm font-medium text-white/90 transition-colors hover:text-accent-gold"
            href="/login"
          >
            Masuk
          </Link>
          <Link
            className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            href="/register"
          >
            Daftar
          </Link>
        </div>

        <button
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Tutup menu" : "Buka menu"}
          className="inline-flex size-10 items-center justify-center text-white lg:hidden"
          onClick={() => setIsMenuOpen((open) => !open)}
          type="button"
        >
          {isMenuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      {isMenuOpen && (
        <nav
          aria-label="Navigasi utama"
          className="absolute inset-x-4 top-full mt-2 grid gap-1 rounded-2xl border border-white/10 bg-primary-dark/95 p-3 shadow-xl backdrop-blur-xl lg:hidden"
        >
          {navigation.map((item) => {
            const isActive = item.match(pathname);

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/10 text-accent-gold"
                    : "text-white/90 hover:bg-white/10 hover:text-white"
                }`}
                href={item.href}
                key={item.label}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.hasIcon && <FaceMatchIcon />}
                {item.label}
              </Link>
            );
          })}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/20 text-sm font-semibold text-white"
              href="/login"
              onClick={() => setIsMenuOpen(false)}
            >
              Masuk
            </Link>
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-accent-gold text-sm font-semibold text-primary-dark"
              href="/register"
              onClick={() => setIsMenuOpen(false)}
            >
              Daftar
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
