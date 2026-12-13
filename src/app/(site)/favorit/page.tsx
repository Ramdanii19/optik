import type { Metadata } from "next";
import FavoritesPageContent from "@/features/catalog/components/FavoritesPageContent";

export const metadata: Metadata = {
  title: "Favorit | Optik ABC",
  description: "Daftar frame favorit pilihan Anda di Optik ABC.",
};

export default function FavoritesPage() {
  return <FavoritesPageContent />;
}
