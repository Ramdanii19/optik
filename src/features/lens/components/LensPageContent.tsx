"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { lensTypes as defaultLensTypes, type LensType } from "@/features/lens/data/lenses";
import { fetchLenses } from "@/features/lens/services/lensService";
import LensFaqSection from "@/features/lens/components/LensFaqSection";
import LensHeroSection from "@/features/lens/components/LensHeroSection";
import LensOrderOptionsDialog, {
  type OrderRoute,
} from "@/features/lens/components/LensOrderOptionsDialog";
import LensTypesSection from "@/features/lens/components/LensTypesSection";

export default function LensPageContent() {
  const router = useRouter();
  const [selectedLens, setSelectedLens] = useState<LensType | null>(null);
  const [lenses, setLenses] = useState<LensType[]>(defaultLensTypes);

  useEffect(() => {
    const controller = new AbortController();
    fetchLenses(controller.signal)
      .then((items) => {
        if (items.length > 0) {
          setLenses(
            items.map((item) => ({
              id: item.id,
              badge: item.badge,
              icon: item.icon,
              name: item.name,
              description: item.description,
              suitable: item.suitable ?? "",
              price: item.startingPrice ?? item.price,
              tone: item.tone,
            }))
          );
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  function handleChooseLens(lens: LensType) {
    setSelectedLens(lens);
  }

  function handleSelectOrder(route: OrderRoute, lens: LensType) {
    router.push(`${route}?jenis=${encodeURIComponent(lens.name)}`);
    setSelectedLens(null);
  }

  return (
    <div className="min-h-screen w-full bg-[#f5f1e8] pb-20 pt-24 sm:pt-28">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <LensHeroSection />
        <LensTypesSection lenses={lenses} onChoose={handleChooseLens} />
        <LensFaqSection />
        <LensOrderOptionsDialog
          lens={selectedLens}
          onClose={() => setSelectedLens(null)}
          onSelect={handleSelectOrder}
        />
      </div>
    </div>
  );
}
