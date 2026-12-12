import { Suspense } from "react";
import type { Metadata } from "next";
import ResetPasswordForm from "@/features/auth/components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Kata Sandi | Optik ABC",
  description: "Atur ulang kata sandi akun Optik ABC Anda.",
};

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm">Memuat...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
