import Image from "next/image";
import {
  ClipboardCheck,
  PackageCheck,
  ScanFace,
} from "lucide-react";
import AuthPromoPanel from "@/components/layouts/auth/AuthPromoPanel";

type AuthPromoVariant = "login" | "register";

interface AuthPromoProps {
  variant: AuthPromoVariant;
}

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

const promoCopy = {
  login: {
    title: "Frame yang serasi menanti Anda.",
    description:
      "Simpan hasil Face Match, kirim resep, dan pantau pesanan kacamata Anda dalam satu akun.",
  },
  register: {
    title: "Satu akun untuk semua kacamata Anda.",
    description:
      "Simpan hasil Face Match, kirim resep, dan pantau pesanan kacamata Anda dalam satu akun.",
  },
} satisfies Record<AuthPromoVariant, { title: string; description: string }>;

export default function AuthPromo({ variant }: AuthPromoProps) {
  const copy = promoCopy[variant];

  return (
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
      description={copy.description}
      eyebrowIcon={<ScanFace aria-hidden="true" className="size-3" />}
      features={features}
      title={copy.title}
    />
  );
}
