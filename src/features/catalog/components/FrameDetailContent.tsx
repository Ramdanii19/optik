"use client";

import Link from "next/link";
import type { Frame } from "@/features/catalog/data/frames";
import FrameGallery from "@/features/catalog/components/FrameGallery";
import FrameInformationTabs from "@/features/catalog/components/FrameInformationTabs";
import FramePurchasePanel from "@/features/catalog/components/FramePurchasePanel";
import SimilarFramesSection from "@/features/catalog/components/SimilarFramesSection";

export default function FrameDetailContent({ frame }: { frame: Frame }) {
  return (
    <main className="w-full px-4 pb-20 pt-24 sm:px-8 lg:px-12">
      <nav className="flex flex-wrap items-center gap-2 pb-8 pt-3 text-xs text-gray-500">
        <Link href="/" className="hover:text-gray-900">
          Beranda
        </Link>
        <span>/</span>
        <Link href="/katalog" className="hover:text-gray-900">
          Katalog Frame
        </Link>
        <span>/</span>
        <span className="font-medium text-gray-900">{frame.name}</span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
        <FrameGallery frame={frame} />
        <FramePurchasePanel frame={frame} />
      </div>

      <FrameInformationTabs frame={frame} />
      <SimilarFramesSection currentFrameId={frame.id} />
    </main>
  );
}
