import type { Metadata } from "next";
import RegisterForm from "@/features/auth/components/RegisterForm";

export const metadata: Metadata = {
  title: "Daftar Akun | Optik ABC",
  description: "Buat akun untuk menyimpan hasil Face Match dan memesan kacamata.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}

export const instant = false;