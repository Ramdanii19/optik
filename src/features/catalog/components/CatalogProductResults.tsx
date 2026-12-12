import type { RefObject } from "react";
import FrameCard from "@/components/custom-ui/FrameCard";
import CatalogActiveFilterSummary, {
  type CatalogFilterChip,
} from "@/features/catalog/components/CatalogActiveFilterSummary";
import type { Frame } from "@/features/catalog/data/frames";

interface CatalogProductResultsProps {
  frames: Frame[];
  chips: CatalogFilterChip[];
  hasActiveFilter: boolean;
  resultsRef: RefObject<HTMLDivElement | null>;
  onResetAll: () => void;
  isLoading: boolean;
  error: string;
  onRetry: () => void;
}

export default function CatalogProductResults({
  frames,
  chips,
  hasActiveFilter,
  resultsRef,
  onResetAll,
  isLoading,
  error,
  onRetry,
}: CatalogProductResultsProps) {
  return (
    <div className="w-full flex-1 space-y-6">
      {hasActiveFilter && !isLoading && !error && (
        <CatalogActiveFilterSummary
          chips={chips}
          resultCount={frames.length}
          onResetAll={onResetAll}
        />
      )}
      {isLoading ? (
        <div
          aria-label="Memuat katalog frame"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
          role="status"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <div
              className="animate-pulse rounded-2xl border border-[#e2e8e7] bg-white p-4"
              key={index}
            >
              <div className="mb-4 aspect-[4/3] rounded-xl bg-[#ecf4f2]" />
              <div className="h-4 w-3/4 rounded bg-[#ecf4f2]" />
              <div className="mt-3 h-3 w-full rounded bg-[#ecf4f2]" />
              <div className="mt-6 h-8 rounded bg-[#ecf4f2]" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          className="rounded-2xl border border-[#d8e2e0] bg-white px-6 py-12 text-center"
          role="alert"
        >
          <p className="font-semibold text-[#111817]">
            Katalog belum dapat dimuat
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#7a8785]">
            {error}
          </p>
          <button
            className="mt-5 rounded-full bg-[#0F4C4A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#155a57]"
            onClick={onRetry}
            type="button"
          >
            Coba lagi
          </button>
        </div>
      ) : frames.length > 0 ? (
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
