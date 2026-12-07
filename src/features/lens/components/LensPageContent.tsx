"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { LensType } from "@/features/lens/data/lenses";
import LensFaqSection from "@/features/lens/components/LensFaqSection";
import LensHeroSection from "@/features/lens/components/LensHeroSection";
import LensOrderOptionsDialog, {
  type OrderRoute,
} from "@/features/lens/components/LensOrderOptionsDialog";
import LensTypesSection from "@/features/lens/components/LensTypesSection";

export default function LensPageContent() {
  const router = useRouter();
  const [selectedLens, setSelectedLens] = useState<LensType | null>(null);

  function handleChooseLens(lens: LensType) {
    setSelectedLens(lens);
  }

  function handleSelectOrder(route: OrderRoute, lens: LensType) {
    router.push(`${route}?jenis=${encodeURIComponent(lens.name)}`);
    setSelectedLens(null);
  }

  return (
    <main className="min-h-screen w-full bg-[#f5f1e8] pb-20 pt-24 sm:pt-28">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <LensHeroSection />
        <LensTypesSection onChoose={handleChooseLens} />
        <LensFaqSection />
        <LensOrderOptionsDialog
          lens={selectedLens}
          onClose={() => setSelectedLens(null)}
          onSelect={handleSelectOrder}
        />
      </div>
    </main>
  );
}
