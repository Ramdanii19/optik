"use client";

import {
  Suspense,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import {
  getAuthToken,
  fetchAuthProfile,
  logoutUser,
  subscribeToAuthChanges,
  AuthApiError,
} from "@/services/userService";

import {
  AdminProvider,
  useAdmin,
} from "../../context/AdminContext";

import { Icon } from "../AdminUI";

import AdminNavbar from "./AdminNavbar";
import AdminSidebar from "./AdminSidebar";

// ========================================
// FONT
// ========================================

const FONTS = [
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap",
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined&display=block",
];

// ========================================
// THEME ADMIN
// ========================================

const THEME = {
  "--admin-dark": "#072f2e",
  "--admin-primary": "#186764",
  "--admin-accent": "#c99738",
  "--admin-bg": "#f6f5f0",
  "--admin-text": "#102b28",
};

// ========================================
// AUTH STATUS
// ========================================

type AuthStatus =
  | "checking"
  | "authorized"
  | "redirecting"
  | "error";

// ========================================
// LOADING SCREEN
// ========================================

function AdminLoading({
  message = "Memuat halaman admin...",
}: {
  message?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6">

      <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#186764]/20 border-t-[#186764]" />

      <div className="text-center">

        <h2 className="text-lg font-bold text-[#072f2e]">
          OPTIK ABC
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          {message}
        </p>

      </div>

    </div>
  );
}

// ========================================
// ADMIN AUTH GUARD
// ========================================

function AdminAuthGuard({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();

  const [status, setStatus] =
    useState<AuthStatus>("checking");

  const [error, setError] = useState("");

  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let disposed = false;
    let controller: AbortController | null = null;
    let verifiedToken: string | null = null;
    let pendingToken: string | null = null;

    const verifyAdmin = async () => {
      if (disposed) return;
      const token = getAuthToken();

      if (!token) {
        controller?.abort();
        controller = null;
        pendingToken = null;
        verifiedToken = null;
        setStatus("redirecting");
        router.replace("/login");
        return;
      }

      if (controller && pendingToken === token) return;
      controller?.abort();
      const request = new AbortController();
      controller = request;
      pendingToken = token;

      const isCurrent = () =>
        !disposed && controller === request && getAuthToken() === token;

      if (verifiedToken !== token) setStatus("checking");
      setError("");

      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const timeout = new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error("Backend terlalu lama merespons. Silakan coba lagi."));
            request.abort();
          }, 10000);
        });
        const profile = await Promise.race([
          fetchAuthProfile(request.signal),
          timeout,
        ]);
        if (!isCurrent()) return;

        if (profile.role !== "admin") {
          verifiedToken = null;
          setStatus("redirecting");
          router.replace("/");
          return;
        }

        verifiedToken = token;
        setStatus("authorized");
      } catch (err) {
        if (!isCurrent()) return;
        verifiedToken = null;

        if (err instanceof AuthApiError && err.status === 401) {
          setStatus("redirecting");
          logoutUser();
          router.replace("/login");
          return;
        }
        if (err instanceof AuthApiError && err.status === 403) {
          setStatus("redirecting");
          router.replace("/");
          return;
        }

        setError(err instanceof Error ? err.message : "Tidak dapat memverifikasi sesi admin.");
        setStatus("error");
      } finally {
        if (timer !== undefined) clearTimeout(timer);
        if (controller === request) {
          controller = null;
          pendingToken = null;
        }
      }
    };

    const unsubscribe = subscribeToAuthChanges(() => {
      void verifyAdmin();
    });
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") void verifyAdmin();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    void verifyAdmin();

    return () => {
      disposed = true;
      controller?.abort();
      unsubscribe();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [router, retry]);

  // ========================================
  // LOADING VERIFIKASI
  // ========================================

  if (status === "checking") {
    return (
      <AdminLoading message="Memverifikasi akses admin..." />
    );
  }

  // ========================================
  // REDIRECT
  // ========================================

  if (status === "redirecting") {
    return (
      <AdminLoading message="Mengalihkan halaman..." />
    );
  }

  // ========================================
  // ERROR VERIFIKASI
  // ========================================

  if (status === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center px-5">

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">

          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-600">

            <Icon
              name="error"
              className="text-3xl"
            />

          </div>

          <h2 className="text-xl font-bold text-[#072f2e]">
            Verifikasi Akses Gagal
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() =>
              setRetry((value) => value + 1)
            }
            className="mt-6 w-full rounded-xl bg-[#186764] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#072f2e]"
          >
            Coba Lagi
          </button>

          <button
            type="button"
            onClick={() => {
              logoutUser();
              router.replace("/login");
            }}
            className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Kembali ke Login
          </button>

        </div>

      </div>
    );
  }

  // Hanya admin terverifikasi yang dapat
  // melihat halaman dan menjalankan AdminProvider.

  return <>{children}</>;
}

// ========================================
// ADMIN SHELL
// ========================================

function Shell({
  children,
}: {
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  const { toast } = useAdmin();

  return (
    <>
      <AdminSidebar
        open={open}
        onClose={() => setOpen(false)}
      />

      <div className="px-4 pb-10 lg:pl-[17rem] lg:pr-6">

        <AdminNavbar
          onMenu={() => setOpen(true)}
        />

        <main className="flex flex-col gap-5">

          <Suspense
            fallback={
              <div className="flex items-center justify-center gap-3 py-16">

                <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#186764]/20 border-t-[#186764]" />

                <span className="text-sm text-slate-500">
                  Memuat halaman...
                </span>

              </div>
            }
          >
            {children}
          </Suspense>

        </main>

      </div>

      {/* NOTIFIKASI */}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-2xl bg-[var(--admin-dark,#072f2e)] px-4 py-3 text-sm text-white shadow-xl"
        >
          <Icon
            name="check_circle"
            className="text-[var(--admin-accent,#c99738)]"
          />

          {toast}
        </div>
      )}
    </>
  );
}

// ========================================
// ADMIN LAYOUT
// ========================================

export default function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div
      className="min-h-screen bg-[var(--admin-bg,#f6f5f0)] text-[var(--admin-text,#102b28)]"
      style={
        {
          ...THEME,
          fontFamily:
            "'Plus Jakarta Sans', sans-serif",
        } as CSSProperties
      }
    >
      {FONTS.map((href) => (
        <link
          key={href}
          rel="stylesheet"
          href={href}
          precedence="default"
        />
      ))}

      <AdminAuthGuard>

        <AdminProvider>

          <Shell>
            {children}
          </Shell>

        </AdminProvider>

      </AdminAuthGuard>

    </div>
  );
}