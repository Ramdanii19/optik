import type { Metadata } from "next";
import ForgotPasswordForm from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi | Optik ABC",
  description: "Pulihkan akses ke akun Optik ABC Anda.",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
