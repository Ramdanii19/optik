"use client";

import { Suspense, useState, type CSSProperties, type ReactNode } from "react";
import { AdminProvider, useAdmin } from "../../context/AdminContext";
import { Icon } from "../AdminUI";
import AdminNavbar from "./AdminNavbar";
import AdminSidebar from "./AdminSidebar";

const FONTS = [
  "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700&display=swap",
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined&display=block",
];

// Warna admin mengikuti website. Ubah di sini saja.
// Bisa juga diisi variabel dari globals.css, contoh: "--admin-accent": "var(--nama-variabelmu)".
const THEME = {
  "--admin-dark": "#072f2e", // sidebar dan tombol utama
  "--admin-primary": "#186764", // hijau teal
  "--admin-accent": "#c99738", // emas
  "--admin-bg": "#f6f5f0", // krem
  "--admin-text": "#102b28",
};

function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { toast } = useAdmin();
  return (
    <>
      <AdminSidebar open={open} onClose={() => setOpen(false)} />
      <div className="px-4 pb-10 lg:pl-[17rem] lg:pr-6">
        <AdminNavbar onMenu={() => setOpen(true)} />
        <main className="flex flex-col gap-5">
          <Suspense>{children}</Suspense>
        </main>
      </div>
      {toast && (
        <div role="status" className="fixed bottom-5 right-5 z-[60] flex items-center gap-2 rounded-2xl bg-[var(--admin-dark,#072f2e)] px-4 py-3 text-sm text-white shadow-xl">
          <Icon name="check_circle" className="text-[var(--admin-accent,#c99738)]" />
          {toast}
        </div>
      )}
    </>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--admin-bg,#f6f5f0)] text-[var(--admin-text,#102b28)]" style={{ ...THEME, fontFamily: "'Plus Jakarta Sans', sans-serif" } as CSSProperties}>
      {FONTS.map((href) => <link key={href} rel="stylesheet" href={href} precedence="default" />)}
      <AdminProvider>
        <Shell>{children}</Shell>
      </AdminProvider>
    </div>
  );
}