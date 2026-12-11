
import { Suspense } from "react";

import AdminLab from "@/features/admin/components/AdminLab";

export default function AdminLabPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-80 items-center justify-center">
          <p className="text-sm text-slate-500">
            Memuat halaman laboratorium...
          </p>
        </div>
      }
    >
      <AdminLab />
    </Suspense>
  );
}

export const instant = false;
