import type { Metadata } from "next";
import LoginForm from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk Akun | Optik ABC",
  description: "Masuk untuk melihat hasil Face Match dan status pesanan Anda.",
};

export default function LoginPage() {
  return <LoginForm />;
}

export const instant = false;