"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Heart,
  LogOut,
  Menu,
  ScanFace,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  getCurrentUser,
  logoutUser,
  subscribeToAuthChanges,
} from "@/services/userService";
import {
  getCartItems,
  getEmptyCartItems,
  subscribeToCart,
} from "@/features/cart/services/cartService";
import {
  getEmptyFavoriteFrameIds,
  getFavoriteFrameIds,
  subscribeToFavorites,
} from "@/features/catalog/services/favoriteService";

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
  {
    label: "Pesanan Saya",
    href: "/pesanan",
    match: (p: string) => p.startsWith("/pesanan"),
  },
];

function FaceMatchIcon() {
  return <ScanFace aria-hidden="true" className="size-3.5" />;
}

export default function SiteNavbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useSyncExternalStore(
    subscribeToAuthChanges,
    getCurrentUser,
    () => null
  );
  const cartItems = useSyncExternalStore(
    subscribeToCart,
    getCartItems,
    getEmptyCartItems
  );
  const cartCount = cartItems.length;
  const favoriteIds = useSyncExternalStore(
    subscribeToFavorites,
    getFavoriteFrameIds,
    getEmptyFavoriteFrameIds
  );
  const favoriteCount = favoriteIds.length;

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 12);

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  function handleLogout() {
    logoutUser();
    setIsProfileOpen(false);
    setIsMenuOpen(false);
    toast.success("Anda berhasil keluar.");
    router.replace("/");
  }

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
          {currentUser ? (
            <>
              <Link
                aria-label={`Favorit${favoriteCount > 0 ? ` (${favoriteCount} item)` : ""}`}
                className="relative inline-flex size-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-accent-gold"
                href="/favorit"
                title="Favorit"
              >
                <Heart aria-hidden="true" className="size-5" />
                {favoriteCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-4 text-white">
                    {favoriteCount}
                  </span>
                )}
              </Link>
              <Link
                aria-label={`Keranjang${cartCount > 0 ? ` (${cartCount} item)` : ""}`}
                className="relative inline-flex size-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-accent-gold"
                href="/keranjang"
                title="Keranjang"
              >
                <ShoppingCart aria-hidden="true" className="size-5" />
                {cartCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex min-w-4 items-center justify-center rounded-full bg-accent-gold px-1 text-[10px] font-bold leading-4 text-primary-dark">
                    {cartCount}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button
                  aria-label="Profil"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="menu"
                  className="inline-flex size-10 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/10 hover:text-accent-gold"
                  onClick={() => setIsProfileOpen((open) => !open)}
                  type="button"
                >
                  <UserRound aria-hidden="true" className="size-5" />
                </button>
                {isProfileOpen && (
                  <div
                    className="absolute right-0 top-full z-50 mt-2 w-60 rounded-2xl border border-white/10 bg-primary-dark p-2 text-white shadow-xl"
                    role="menu"
                  >
                    <div className="border-b border-white/10 px-3 py-2">
                      <p className="truncate text-sm font-semibold">{currentUser.name}</p>
                      <p className="truncate text-xs text-white/60">{currentUser.email}</p>
                    </div>
                    <Link
                      className="mt-1 block rounded-xl px-3 py-2 text-sm hover:bg-white/10"
                      href="/profil"
                      onClick={() => setIsProfileOpen(false)}
                      role="menuitem"
                    >
                      Profil Saya
                    </Link>
                    <Link
                      className="block rounded-xl px-3 py-2 text-sm hover:bg-white/10"
                      href="/pesanan"
                      onClick={() => setIsProfileOpen(false)}
                      role="menuitem"
                    >
                      Riwayat Pesanan
                    </Link>
                    <button
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-white/80 hover:bg-white/10 hover:text-white"
                      onClick={handleLogout}
                      role="menuitem"
                      type="button"
                    >
                      <LogOut aria-hidden="true" className="size-4" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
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
            </>
          )}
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
          className="absolute inset-x-4 top-full mt-2 grid max-h-[calc(100dvh_-_5rem)] gap-1 overflow-y-auto overscroll-contain rounded-2xl border border-white/10 bg-primary-dark/95 p-3 shadow-xl backdrop-blur-xl lg:hidden"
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
            {currentUser ? (
              <>
                <Link
                  aria-label={`Favorit${favoriteCount > 0 ? ` (${favoriteCount} item)` : ""}`}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 text-sm font-semibold text-white"
                  href="/favorit"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Heart aria-hidden="true" className="size-4" />
                  Favorit{favoriteCount > 0 ? ` (${favoriteCount})` : ""}
                </Link>
                <Link
                  aria-label={`Keranjang${cartCount > 0 ? ` (${cartCount} item)` : ""}`}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-accent-gold text-sm font-semibold text-primary-dark"
                  href="/keranjang"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <ShoppingCart aria-hidden="true" className="size-4" />
                  Keranjang{cartCount > 0 ? ` (${cartCount})` : ""}
                </Link>
                <button
                  aria-label="Profil"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="menu"
                  className="col-span-2 mx-auto inline-flex size-10 items-center justify-center rounded-full text-white"
                  onClick={() => setIsProfileOpen((open) => !open)}
                  type="button"
                >
                  <UserRound aria-hidden="true" className="size-5" />
                </button>
                {isProfileOpen && (
                  <div
                    className="col-span-2 rounded-xl border border-white/10 bg-white/5 p-2 text-white"
                    role="menu"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-semibold">{currentUser.name}</p>
                      <p className="truncate text-xs text-white/60">{currentUser.email}</p>
                    </div>
                    <Link
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10"
                      href="/profil"
                      onClick={() => setIsMenuOpen(false)}
                      role="menuitem"
                    >
                      Profil Saya
                    </Link>
                    <Link
                      className="block rounded-lg px-3 py-2 text-sm hover:bg-white/10"
                      href="/pesanan"
                      onClick={() => setIsMenuOpen(false)}
                      role="menuitem"
                    >
                      Riwayat Pesanan
                    </Link>
                    <button
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-white/80 hover:bg-white/10 hover:text-white"
                      onClick={handleLogout}
                      role="menuitem"
                      type="button"
                    >
                      <LogOut aria-hidden="true" className="size-4" />
                      Keluar
                    </button>
                  </div>
                )}
              </>
            ) : (
              <>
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
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
