import type { RefObject } from "react";
import CatalogActiveFilterSummary, {
  type CatalogFilterChip,
} from "@/features/catalog/components/CatalogActiveFilterSummary";
import FrameCard from "@/features/catalog/components/FrameCard";
import type { Frame } from "@/features/catalog/data/frames";

interface CatalogProductResultsProps {
  frames: Frame[];
  chips: CatalogFilterChip[];
  hasActiveFilter: boolean;
  resultsRef: RefObject<HTMLDivElement | null>;
  onResetAll: () => void;
}

export default function CatalogProductResults({
  frames,
  chips,
  hasActiveFilter,
  resultsRef,
  onResetAll,
}: CatalogProductResultsProps) {
  return (
    <div className="w-full flex-1 space-y-6">
      {hasActiveFilter && (
        <CatalogActiveFilterSummary
          chips={chips}
          resultCount={frames.length}
          onResetAll={onResetAll}
        />
      )}
      {frames.length > 0 ? (
        <div
          ref={resultsRef}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
        >
          {frames.map((frame) => (
            <FrameCard key={frame.id} frame={frame} />
          ))}
        </div>
      ) : (
        <div
          ref={resultsRef}
          className="rounded-2xl border border-dashed border-[#d8e2e0] bg-white p-12 text-center"
        >
          <p className="font-semibold text-[#111817]">Frame tidak ditemukan</p>
          <p className="mt-1 text-sm text-[#7a8785]">
            Coba ubah kata kunci atau hapus beberapa filter.
          </p>
          <button
            type="button"
            onClick={onResetAll}
            className="mt-4 rounded-full bg-[#0F4C4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#155a57]"
          >
            Reset semua
          </button>
        </div>
      )}
    </div>
  );
}
