import type { Metadata } from "next";
import Image from "next/image";
import { ClipboardCheck, PackageCheck, ScanFace } from "lucide-react";
import AuthLayout from "@/components/layouts/auth/AuthLayout";
import AuthPromoPanel from "@/components/layouts/auth/AuthPromoPanel";
import LoginForm from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
  title: "Masuk Akun | Optik ABC",
  description: "Masuk untuk melihat hasil Face Match dan status pesanan Anda.",
};

const features = [
  {
    title: "Face Match",
    description: "Unggah foto, dapatkan rekomendasi frame.",
    icon: <ScanFace aria-hidden="true" className="size-4" />,
  },
  {
    title: "Verifikasi Ukuran",
    description: "Resep Anda ditinjau petugas optik.",
    icon: <ClipboardCheck aria-hidden="true" className="size-4" />,
  },
  {
    title: "Pantau Pesanan",
    description: "Ikuti status pesanan hingga diterima.",
    icon: <PackageCheck aria-hidden="true" className="size-4" />,
  },
];

export default function LoginPage() {
  return (
    <AuthLayout
      promoPosition="left"
      promo={
        <AuthPromoPanel
          brandMark={
            <Image
              src="/logo/logo.png"
              alt=""
              width={1774}
              height={887}
              className="h-5 w-auto object-contain"
            />
          }
          description="Simpan hasil Face Match, kirim resep, dan pantau pesanan kacamata Anda dalam satu akun."
          eyebrowIcon={<ScanFace aria-hidden="true" className="size-3" />}
          features={features}
          title="Frame yang serasi menanti Anda."
        />
      }
    >
    <LoginForm />
    </AuthLayout>
  );
}
