"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleAlert,
  LogOut,
  Mail,
  RefreshCw,
  Pencil,
  Phone,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AuthApiError,
  fetchAuthProfile,
  getCurrentUser,
  logoutUser,
  updateAuthProfile,
  type AuthProfile,
} from "@/services/userService";

function formatMemberSince(value: string | null) {
  if (!value) return "Informasi belum tersedia";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Informasi belum tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export default function ProfilePageContent() {
  const router = useRouter();
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [editError, setEditError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const currentUser = getCurrentUser();

    if (!currentUser) {
      router.replace("/login");
      return () => controller.abort();
    }

    async function loadProfile() {
      try {
        const result = await fetchAuthProfile(controller.signal);
        setProfile(result);
        setError("");
      } catch (cause) {
        if (controller.signal.aborted) return;

        if (cause instanceof AuthApiError && cause.status === 401) {
          logoutUser();
          toast.error("Sesi berakhir", {
            description: "Silakan masuk kembali untuk melihat profil.",
          });
          router.replace("/login");
          return;
        }

        setError(
          cause instanceof Error
            ? cause.message
            : "Profil tidak dapat dimuat. Coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadProfile();
    return () => controller.abort();
  }, [reloadKey, router]);

  function retryLoading() {
    setIsLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  }

  function startEditing() {
    if (!profile) return;

    setName(profile.name);
    setPhone(profile.phone ?? "");
    setEditError("");
    setIsEditing(true);
  }

  function cancelEditing() {
    setIsEditing(false);
    setEditError("");
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profile || isSaving) return;

    const normalizedName = name.trim();
    const normalizedPhone = phone.trim();
    const existingPhone = profile.phone ?? "";

    setEditError("");

    if (!normalizedName || normalizedName.length > 100) {
      setEditError("Nama wajib diisi dan maksimal 100 karakter.");
      return;
    }

    if (existingPhone && !normalizedPhone) {
      setEditError("Masukkan nomor WhatsApp pengganti.");
      return;
    }

    const changes: {
      name?: string;
      phone?: string;
    } = {};

    if (normalizedName !== profile.name) {
      changes.name = normalizedName;
    }

    if (normalizedPhone !== existingPhone && normalizedPhone) {
      changes.phone = normalizedPhone;
    }

    if (Object.keys(changes).length === 0) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);

    try {
      const updated = await updateAuthProfile(changes);

      setProfile(updated);
      setIsEditing(false);

      toast.success("Profil berhasil diperbarui.");
    } catch (cause) {
      if (cause instanceof AuthApiError && cause.status === 401) {
        logoutUser();
        toast.error("Sesi telah berakhir. Silakan masuk kembali.");
        router.replace("/login");
        return;
      }

      const message =
        cause instanceof AuthApiError
          ? cause.fieldErrors.name ||
            cause.fieldErrors.phone ||
            cause.message
          : cause instanceof Error
            ? cause.message
            : "Profil gagal diperbarui. Silakan coba lagi.";

      setEditError(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleLogout() {
    if (isSaving) return;
    logoutUser();
    toast.success("Anda berhasil keluar.");
    router.replace("/");
  }

  return (
    <section
      aria-labelledby="profile-heading"
      className="min-h-[70vh] bg-page px-5 pb-16 pt-28 sm:px-8 sm:pb-20 sm:pt-32 lg:px-10"
    >
      <div className="mx-auto">
        <Link
          className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-main transition-colors hover:text-accent-amber"
          href="/"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Kembali ke beranda
        </Link>

        <header className="mb-8">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent-amber">
            AKUN OPTIK ABC
          </p>
          <h1
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl"
            id="profile-heading"
          >
            Profil Saya
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Informasi akun Anda tersimpan dengan aman dan dapat digunakan untuk
            pengalaman belanja yang lebih personal.
          </p>
        </header>

        {isLoading ? (
          <div
            aria-label="Memuat profil"
            className="grid gap-5 lg:grid-cols-[1.5fr_1fr]"
            role="status"
          >
            <div className="h-72 animate-pulse rounded-3xl border border-border-light bg-white" />
            <div className="h-72 animate-pulse rounded-3xl border border-border-light bg-white" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-border-light bg-white px-6 py-12 text-center sm:px-10">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
              <CircleAlert aria-hidden="true" className="size-6" />
            </span>
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Profil belum dapat dimuat
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {error}
            </p>
            <Button className="mt-6" onClick={retryLoading} type="button">
              <RefreshCw aria-hidden="true" />
              Coba lagi
            </Button>
          </div>
        ) : profile ? (
          <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
            <article className="overflow-hidden rounded-3xl border border-border-light bg-white shadow-sm">
              <div className="relative isolate overflow-hidden bg-gradient-to-br from-primary-dark via-main to-primary-light px-6 py-7 text-white sm:px-8 sm:py-9">
                <div
                  aria-hidden="true"
                  className="absolute -right-14 -top-24 -z-10 size-64 rounded-full border border-white/10"
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-5 -top-16 -z-10 size-44 rounded-full border border-white/10"
                />
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="flex size-20 shrink-0 items-center justify-center rounded-2xl border border-accent-gold/30 bg-white/10 font-serif text-2xl font-bold text-accent-gold shadow-inner">
                    {getInitials(profile.name) || (
                      <UserRound aria-hidden="true" className="size-8" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/90">
                      <UserRound aria-hidden="true" className="size-3.5 text-accent-gold" />
                      Informasi akun
                    </span>
                    <h2 className="mt-3 truncate font-serif text-2xl font-bold sm:text-3xl">
                      {profile.name}
                    </h2>
                    <p className="mt-1 truncate text-sm text-white/70">
                      {profile.email}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 sm:p-8">
                <div className="flex items-center justify-between gap-4 border-b border-border-light pb-4">
                  <div>
                    <p className="text-xs font-semibold tracking-[0.12em] text-accent-amber">
                      INFORMASI AKUN
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold text-ink">
                      Detail profil
                    </h3>
                  </div>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={startEditing}
                      className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-main/20 bg-main/5 px-3 py-2.5 text-xs font-semibold text-main transition-colors hover:bg-main hover:text-white sm:px-4 sm:text-sm"
                    >
                      <Pencil aria-hidden="true" className="size-4" />
                      Edit Profil
                    </button>
                  )}
                </div>

                {isEditing ? (
                  <form
                    onSubmit={handleSaveProfile}
                    className="mt-6 space-y-5"
                  >
                    <div>
                      <label
                        htmlFor="profile-name"
                        className="mb-2 block text-sm font-semibold text-ink"
                      >
                        Nama lengkap
                      </label>

                      <input
                        id="profile-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        maxLength={100}
                        autoComplete="name"
                        required
                        disabled={isSaving}
                        placeholder="Masukkan nama lengkap"
                        className="h-12 w-full rounded-xl border border-border-light bg-white px-4 text-sm text-ink outline-none transition-colors focus:border-main focus:ring-2 focus:ring-main/15"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="profile-phone"
                        className="mb-2 block text-sm font-semibold text-ink"
                      >
                        Nomor WhatsApp
                      </label>

                      <input
                        id="profile-phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        autoComplete="tel"
                        disabled={isSaving}
                        placeholder="Contoh: 081234567890"
                        className="h-12 w-full rounded-xl border border-border-light bg-white px-4 text-sm text-ink outline-none transition-colors focus:border-main focus:ring-2 focus:ring-main/15"
                      />
                    </div>

                    <div className="rounded-xl border border-border-light bg-page p-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        Email akun
                      </p>
                      <p className="mt-1 break-all text-sm font-semibold text-ink">
                        {profile.email}
                      </p>
                    </div>

                    {editError && (
                      <p
                        role="alert"
                        className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
                      >
                        {editError}
                      </p>
                    )}

                    <div className="grid grid-cols-1 gap-3 border-t border-border-light pt-5 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={cancelEditing}
                        disabled={isSaving}
                        className="h-11 cursor-pointer rounded-xl border border-border-light bg-white text-sm font-semibold text-ink hover:bg-page disabled:opacity-50"
                      >
                        Batal
                      </button>

                      <button
                        type="submit"
                        disabled={isSaving}
                        className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-main px-4 text-sm font-semibold text-white hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                      </button>
                    </div>
                  </form>
                ) : (
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border-light bg-page/70 p-4">
                    <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <UserRound aria-hidden="true" className="size-4 text-main" />
                      Nama lengkap
                    </dt>

                    <dd className="mt-2 break-words text-sm font-semibold text-ink">
                      {profile.name}
                    </dd>
                  </div>

                  <div className="rounded-2xl border border-border-light bg-page/70 p-4">
                    <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Phone aria-hidden="true" className="size-4 text-main" />
                      Nomor WhatsApp
                    </dt>

                    <dd className="mt-2 break-words text-sm font-semibold text-ink">
                      {profile.phone || "Belum ditambahkan"}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-border-light bg-page/70 p-4">
                    <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <Mail aria-hidden="true" className="size-4 text-main" />
                      Email
                    </dt>
                    <dd className="mt-2 break-all text-sm font-semibold text-ink">
                      {profile.email}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-border-light bg-page/70 p-4">
                    <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <UserRound aria-hidden="true" className="size-4 text-main" />
                      Jenis akun
                    </dt>
                    <dd className="mt-2 text-sm font-semibold capitalize text-ink">
                      {profile.role === "admin" ? "Administrator" : "Pelanggan"}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-border-light bg-page/70 p-4 sm:col-span-2">
                    <dt className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <CalendarDays aria-hidden="true" className="size-4 text-main" />
                      Bergabung sejak
                    </dt>
                    <dd className="mt-2 text-sm font-semibold text-ink">
                      {formatMemberSince(profile.createdAt)}
                    </dd>
                  </div>
                </dl>
                )}
              </div>
            </article>

            <aside className="space-y-5">
              <section className="rounded-3xl border border-border-light bg-white p-6 shadow-sm sm:p-7">
                <p className="text-xs font-semibold tracking-[0.12em] text-accent-amber">
                  AKUN ANDA
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold text-ink">
                  Siap memilih frame?
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Jelajahi koleksi Optik ABC dan temukan kacamata yang cocok
                  untuk Anda.
                </p>
                <div className="mt-5 grid gap-2.5">
                  <Link
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary-dark px-4 text-sm font-semibold text-white transition-colors hover:bg-main"
                    href="/pesanan"
                  >
                    Lihat Riwayat Pesanan
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                  <Link
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border-light bg-page px-4 text-sm font-semibold text-ink transition-colors hover:border-main hover:text-main"
                    href="/katalog"
                  >
                    Jelajahi katalog
                  </Link>
                </div>
              </section>

              <section className="rounded-3xl border border-border-light bg-white p-6 shadow-sm sm:p-7">
                <h2 className="font-serif text-lg font-bold text-ink">
                  Keamanan akun
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Sesi akun ini tersimpan di browser yang sedang Anda gunakan.
                  Keluar jika menggunakan perangkat bersama.
                </p>
                <button
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-main transition-colors hover:text-accent-amber"
                  onClick={handleLogout}
                  type="button"
                >
                  <LogOut aria-hidden="true" className="size-4" />
                  Keluar dari akun
                </button>
              </section>
            </aside>
          </div>
        ) : null}
      </div>
    </section>
  );
}
