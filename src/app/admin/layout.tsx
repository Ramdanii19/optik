
import { Suspense, type ReactNode } from "react";

import AdminLayout from "@/features/admin/components/layout/AdminLayout";
import { AdminProvider } from "@/features/admin/context/AdminContext";

export default function Layout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F4F7F7]">
          <p className="text-sm text-slate-500">
            Memuat dashboard admin...
          </p>
        </div>
      }
    >
      <AdminProvider>
        <AdminLayout>
          {children}
        </AdminLayout>
      </AdminProvider>
    </Suspense>
  );
}
