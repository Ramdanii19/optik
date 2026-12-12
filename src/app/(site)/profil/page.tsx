import type { Metadata } from "next";
import ProfilePageContent from "@/features/auth/components/ProfilePageContent";

export const metadata: Metadata = {
  title: "Profil Saya | Optik ABC",
  description: "Lihat informasi akun Optik ABC Anda.",
};

export default function ProfilePage() {
  return <ProfilePageContent />;
}
