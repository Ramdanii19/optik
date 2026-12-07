import { X } from "lucide-react";

export interface CatalogFilterChip {
  key: string;
  label: string;
  clear: () => void;
}

interface CatalogActiveFilterSummaryProps {
  chips: CatalogFilterChip[];
  resultCount: number;
  onResetAll: () => void;
}

export default function CatalogActiveFilterSummary({
  chips,
  resultCount,
  onResetAll,
}: CatalogActiveFilterSummaryProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[#d8e2e0] bg-white p-4 shadow-sm xl:flex-row xl:items-center xl:justify-between">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#e8f4f1] px-3 py-1 text-[11px] font-bold text-[#0F4C4A]">
          <span className="size-1.5 rounded-full bg-[#0F4C4A]" />
          Filter aktif
        </span>
        {chips.map((chip) => (
          <span
            key={chip.key}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#d8e2e0] bg-[#f8faf9] px-3 py-1 text-xs font-medium text-[#0F4C4A]"
          >
            <span className="max-w-[220px] truncate">{chip.label}</span>
            <button
              type="button"
              onClick={chip.clear}
              aria-label={`Hapus filter ${chip.label}`}
              className="shrink-0 rounded-full p-0.5 transition-colors hover:bg-white hover:text-red-600"
            >
              <X aria-hidden="true" size={13} />
            </button>
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8e7] pt-3 xl:shrink-0 xl:border-0 xl:pt-0">
        <span className="text-xs font-medium text-[#7a8785]">
          <strong className="text-[#111817]">{resultCount}</strong> Produk
          ditemukan
        </span>
        <button
          type="button"
          onClick={onResetAll}
          className="text-xs font-semibold text-[#0F4C4A] underline-offset-4 transition-colors hover:text-[#072D2C] hover:underline"
        >
          Hapus semua
        </button>
      </div>
    </div>
  );
}
