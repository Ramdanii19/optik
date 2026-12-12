import type { Metadata } from "next";
import ReviewsPageContent from "@/features/reviews/components/ReviewsPageContent";

export const metadata: Metadata = {
  title: "Ulasan Pelanggan | Optik ABC",
  description:
    "Lihat dan saring ulasan pelanggan Optik ABC berdasarkan rating dan tanggal.",
};

export default function ReviewsPage() {
  return <ReviewsPageContent />;
}
