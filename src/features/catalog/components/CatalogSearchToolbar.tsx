import { Search, SlidersHorizontal } from "lucide-react";
import SectionHeading from "@/components/custom-ui/SectionHeading";

interface CatalogSearchToolbarProps {
  search: string;
  filtersOpen: boolean;
  onSearchChange: (value: string) => void;
  onToggleFilters: () => void;
}

export default function CatalogSearchToolbar({
  search,
  filtersOpen,
  onSearchChange,
  onToggleFilters,
}: CatalogSearchToolbarProps) {
  return (
    <SectionHeading
      id="catalog-heading"
      title="Katalog Frame Kacamata"
      className="mb-0 w-full items-start gap-3 border-b border-[#e2e8e7] pb-5 text-left sm:flex-row sm:items-center md:items-center"
      action={
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative min-w-0 flex-1 sm:w-80 sm:flex-none">
            <Search
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a8785]"
            />
            <input
              type="text"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Cari model, seri frame, atau bahan..."
              className="h-10 w-full rounded-full border border-[#d8e2e0] bg-white pl-10 pr-4 text-sm text-[#111817] shadow-sm outline-none transition-all placeholder:text-[#7a8785]/70 focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/20"
            />
          </div>
          <button
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters"
            aria-label={`${filtersOpen ? "Sembunyikan" : "Tampilkan"} semua filter`}
            onClick={onToggleFilters}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-[#d8e2e0] bg-white text-[#0F4C4A] shadow-sm transition-colors hover:bg-[#e8eeea] lg:hidden"
          >
            <SlidersHorizontal aria-hidden="true" className="size-4" />
          </button>
        </div>
      }
    />
  );
}
