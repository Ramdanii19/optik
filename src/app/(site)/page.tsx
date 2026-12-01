import type { Metadata } from "next";
import FaceMatchSection from "@/components/layouts/site/FaceMatchSection";
import FeatureHighlightsSection from "@/components/layouts/site/FeatureHighlightsSection";
import HeroSection from "@/components/layouts/site/HeroSection";
import ProductCategoriesSection from "@/components/layouts/site/ProductCategoriesSection";
import TestimonialsSection from "@/components/layouts/site/TestimonialsSection";

export const metadata: Metadata = {
  title: "Optik ABC | Kacamata79 Semarang",
  description:
    "Temukan frame dan lensa yang tepat, lalu jelajahi rekomendasi personal dengan Face Match dari Optik ABC.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeatureHighlightsSection />
      <ProductCategoriesSection />
      <FaceMatchSection />
      <TestimonialsSection />
    </>
  );
}
