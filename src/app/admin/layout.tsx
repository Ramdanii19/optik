import { Suspense, type ReactNode } from "react";

import AdminLayout from "@/features/admin/components/layout/AdminLayout";

export default function Layout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#f6f5f0]">

          <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#186764]/20 border-t-[#186764]" />

          <p className="text-sm text-slate-500">
            Memuat dashboard admin...
          </p>

        </div>
      }
    >
      <AdminLayout>
        {children}
      </AdminLayout>
    </Suspense>
  );
}