import Image from "next/image";
import {
  ClipboardCheck,
  KeyRound,
  PackageCheck,
  ScanFace,
} from "lucide-react";
import AuthPromoPanel from "@/components/layouts/auth/AuthPromoPanel";

export type AuthPromoVariant = "login" | "register" | "recovery";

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
    eyebrow: "Face Match",
    title: "Frame yang serasi menanti Anda.",
    description:
      "Simpan hasil Face Match, kirim resep, dan pantau pesanan kacamata Anda dalam satu akun.",
  },
  register: {
    eyebrow: "Face Match",
    title: "Satu akun untuk semua kacamata Anda.",
    description:
      "Simpan hasil Face Match, kirim resep, dan pantau pesanan kacamata Anda dalam satu akun.",
  },
  recovery: {
    eyebrow: "Pemulihan Akun",
    title: "Akses kembali akun Anda.",
    description:
      "Hasil Face Match, resep, dan status pesanan Anda tetap tersimpan di akun ini.",
  },
} satisfies Record<
  AuthPromoVariant,
  { eyebrow: string; title: string; description: string }
>;

export default function AuthPromo({ variant }: AuthPromoProps) {
  const copy = promoCopy[variant];
  const EyebrowIcon = variant === "recovery" ? KeyRound : ScanFace;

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
      eyebrow={copy.eyebrow}
      eyebrowIcon={<EyebrowIcon aria-hidden="true" className="size-3" />}
      features={features}
      title={copy.title}
    />
  );
}
