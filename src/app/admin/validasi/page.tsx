
import { Suspense } from "react";

import AdminValidation from "@/features/admin/components/AdminValidation";

export default function AdminValidationPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-80 items-center justify-center">
          <p className="text-sm text-slate-500">
            Memuat halaman validasi resep...
          </p>
        </div>
      }
    >
      <AdminValidation />
    </Suspense>
  );
}

export const instant = false;
