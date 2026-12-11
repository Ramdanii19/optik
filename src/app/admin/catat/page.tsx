
import { Suspense } from "react";

import AdminOrderInput from "@/features/admin/components/AdminOrderInput";

export default function AdminOrderInputPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-80 items-center justify-center">
          <p className="text-sm text-slate-500">
            Memuat form catatan pesanan...
          </p>
        </div>
      }
    >
      <AdminOrderInput />
    </Suspense>
  );
}

export const instant = false;
