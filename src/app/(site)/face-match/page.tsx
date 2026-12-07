import type { Metadata } from "next";
import FaceMatchPageContent from "@/features/face-match/components/FaceMatchPageContent";

export const metadata: Metadata = {
  title: "Face Match | Optik ABC",
  description:
    "Unggah foto atau gunakan kamera untuk menyiapkan foto Face Match dan menemukan frame yang sesuai.",
};

export default function FaceMatchPage() {
  return <FaceMatchPageContent />;
}
