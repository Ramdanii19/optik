import { Suspense } from "react";
import type { Metadata } from "next";
import CatalogPageContent from "@/features/catalog/components/CatalogPageContent";
import { categories, materials, faceShapes } from "@/features/catalog/data/frames";

export const metadata: Metadata = {
  title: "Frame | Optik ABC",
  description: "Lihat koleksi frame kacamata Optik ABC.",
};

type Props = {
  searchParams: Promise<{ kategori?: string; material?: string; bentuk?: string }>;
};

async function CatalogWithFilters({ searchParams }: Props) {
  const { kategori, material, bentuk } = await searchParams;

  return (
    <CatalogPageContent
      key={`${kategori}-${material}-${bentuk}`}
      initial={{
        categories: kategori && categories.includes(kategori) ? [kategori] : [],
        materials: material && materials.includes(material) ? [material] : [],
        shapes: bentuk && faceShapes.includes(bentuk) ? [bentuk] : [],
      }}
    />
  );
}

export default function CatalogPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f8faf9]" />}>
      <CatalogWithFilters searchParams={searchParams} />
    </Suspense>
  );
}