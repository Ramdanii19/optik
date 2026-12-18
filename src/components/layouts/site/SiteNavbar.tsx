"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Heart,
  LogOut,
  Menu,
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
    match: (p: string) => p.startsWith("/face-match"),
  },
  {
    label: "Pesanan saya",
    href: "/pesanan",
    match: (p: string) => p.startsWith("/pesanan"),
  },
];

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

  const headerStyle =
    isScrolled || pathname !== "/"
      ? "border-white/10 bg-primary-dark"
      : "border-transparent bg-transparent";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-200 ease-[var(--ease-out-soft)] ${headerStyle}`}
    >
      <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto] items-center gap-4 px-5 sm:px-8 lg:grid-cols-[1fr_auto_1fr] lg:px-10">
        <Link
          aria-label="Optik ABC, beranda"
          className="flex w-fit items-center gap-3"
          href="/"
        >
          <Image
            alt=""
            className="h-5 w-10 object-contain"
            height={887}
            src="/logo/logo.png"
            width={1774}
          />
          <span className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold leading-none text-white">
              Optik ABC
            </span>
            <span className="hidden text-xs leading-none text-white/55 sm:inline">
              Kacamata79 Semarang
            </span>
          </span>
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {navigation.map((item) => {
            const isActive = item.match(pathname);

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`relative inline-flex h-9 items-center rounded-lg px-3 text-[15px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/70 ${
                  isActive
                    ? "text-white after:absolute after:inset-x-3 after:-bottom-[13px] after:h-px after:bg-white"
                    : "text-white/70 hover:text-white"
                }`}
                href={item.href}
                key={item.label}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center justify-end gap-2 lg:flex">
          {currentUser ? (
            <>
              <Link
                aria-label={`Favorit${favoriteCount > 0 ? ` (${favoriteCount} item)` : ""}`}
                className="relative inline-flex size-9 items-center justify-center rounded-lg text-white/75 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                href="/favorit"
                title="Favorit"
              >
                <Heart aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
                {favoriteCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-white px-1 text-[11px] font-medium tabular-nums leading-4 text-primary-dark">
                    {favoriteCount}
                  </span>
                )}
              </Link>
              <Link
                aria-label={`Keranjang${cartCount > 0 ? ` (${cartCount} item)` : ""}`}
                className="relative inline-flex size-9 items-center justify-center rounded-lg text-white/75 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                href="/keranjang"
                title="Keranjang"
              >
                <ShoppingCart aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-white px-1 text-[11px] font-medium tabular-nums leading-4 text-primary-dark">
                    {cartCount}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button
                  aria-label="Profil"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="menu"
                  className="inline-flex size-9 items-center justify-center rounded-lg text-white/75 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                  onClick={() => setIsProfileOpen((open) => !open)}
                  type="button"
                >
                  <UserRound aria-hidden="true" className="size-[18px]" strokeWidth={1.5} />
                </button>
                {isProfileOpen && (
                  <div
                    className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-border-light bg-surface p-1 text-ink shadow-[0_8px_24px_rgba(31,27,22,0.12)]"
                    role="menu"
                  >
                    <div className="border-b border-border-light px-3 py-2">
                      <p className="truncate text-sm font-medium">{currentUser.name}</p>
                      <p className="truncate text-xs text-subtle">{currentUser.email}</p>
                    </div>
                    <Link
                      className="mt-1 block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-surface-raised"
                      href="/profil"
                      onClick={() => setIsProfileOpen(false)}
                      role="menuitem"
                    >
                      Profil Saya
                    </Link>
                    <Link
                      className="block rounded-lg px-3 py-2 text-sm transition-colors hover:bg-surface-raised"
                      href="/pesanan"
                      onClick={() => setIsProfileOpen(false)}
                      role="menuitem"
                    >
                      Riwayat Pesanan
                    </Link>
                    <button
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink-secondary transition-colors hover:bg-surface-raised hover:text-ink"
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
                className="inline-flex h-9 items-center px-3 text-[15px] text-white/75 transition-colors duration-150 hover:text-white"
                href="/login"
              >
                Masuk
              </Link>
              <Link
                className="inline-flex h-9 items-center rounded-lg bg-page px-4 text-sm font-medium text-ink shadow-[inset_0_-1px_0_rgba(31,27,22,0.08)] transition-colors duration-150 hover:bg-white active:scale-[0.98]"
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
          className="absolute inset-x-4 top-full mt-2 grid max-h-[calc(100dvh_-_5rem)] gap-1 overflow-y-auto overscroll-contain rounded-xl border border-white/10 bg-primary-dark p-2 shadow-[0_8px_24px_rgba(0,0,0,0.24)] lg:hidden"
        >
          {navigation.map((item) => {
            const isActive = item.match(pathname);

            return (
              <Link
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-lg px-3 text-[15px] transition-colors ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
                href={item.href}
                key={item.label}
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
            {currentUser ? (
              <>
                <Link
                  aria-label={`Favorit${favoriteCount > 0 ? ` (${favoriteCount} item)` : ""}`}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-white/15 text-sm font-medium text-white"
                  href="/favorit"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <Heart aria-hidden="true" className="size-4" />
                  Favorit{favoriteCount > 0 ? ` (${favoriteCount})` : ""}
                </Link>
                <Link
                  aria-label={`Keranjang${cartCount > 0 ? ` (${cartCount} item)` : ""}`}
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-page text-sm font-medium text-ink"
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
                    className="col-span-2 rounded-lg border border-white/10 p-1 text-white"
                    role="menu"
                  >
                    <div className="px-3 py-2">
                      <p className="truncate text-sm font-medium">{currentUser.name}</p>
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
                  className="inline-flex min-h-10 items-center justify-center rounded-lg border border-white/15 text-sm font-medium text-white"
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Masuk
                </Link>
                <Link
                  className="inline-flex min-h-10 items-center justify-center rounded-lg bg-page text-sm font-medium text-ink"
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
