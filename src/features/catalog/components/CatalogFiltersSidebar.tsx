import Link from "next/link";
import { ScanFace } from "lucide-react";
import CatalogFilterGroup from "@/features/catalog/components/CatalogFilterGroup";
import {
  MAX_PRICE,
  MIN_PRICE,
} from "@/features/catalog/data/frames";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface CatalogFiltersSidebarProps {
  isOpen: boolean;
  categories: string[];
  materials: string[];
  faceShapes: string[];
  selectedCategories: string[];
  selectedMaterials: string[];
  selectedShapes: string[];
  categoryCounts: Record<string, number>;
  materialCounts: Record<string, number>;
  shapeCounts: Record<string, number>;
  maxPrice: number;
  onToggleCategory: (value: string) => void;
  onToggleMaterial: (value: string) => void;
  onToggleShape: (value: string) => void;
  onResetCategories: () => void;
  onResetMaterials: () => void;
  onResetShapes: () => void;
  onResetPrice: () => void;
  onMaxPriceChange: (value: number) => void;
}

export default function CatalogFiltersSidebar({
  isOpen,
  categories,
  materials,
  faceShapes,
  selectedCategories,
  selectedMaterials,
  selectedShapes,
  categoryCounts,
  materialCounts,
  shapeCounts,
  maxPrice,
  onToggleCategory,
  onToggleMaterial,
  onToggleShape,
  onResetCategories,
  onResetMaterials,
  onResetShapes,
  onResetPrice,
  onMaxPriceChange,
}: CatalogFiltersSidebarProps) {
  return (
    <aside className="w-full select-none lg:sticky lg:top-32 lg:w-[240px] lg:shrink-0 lg:self-start">
      <div
        id="catalog-filters"
        className={`${isOpen ? "block" : "hidden lg:block"} space-y-6`}
      >
        <CatalogFilterGroup
          title="Kategori Frame"
          options={categories}
          selected={selectedCategories}
          counts={categoryCounts}
          onToggle={onToggleCategory}
          onReset={onResetCategories}
        />
        <CatalogFilterGroup
          title="Material"
          options={materials}
          selected={selectedMaterials}
          counts={materialCounts}
          onToggle={onToggleMaterial}
          onReset={onResetMaterials}
        />
        <CatalogFilterGroup
          title="Bentuk Wajah"
          options={faceShapes}
          selected={selectedShapes}
          counts={shapeCounts}
          onToggle={onToggleShape}
          onReset={onResetShapes}
        >
          <Link
            href="/face-match"
            className="mt-3.5 flex items-start gap-2 rounded-xl border border-[#0F4C4A]/10 bg-[#ecf4f2] p-2.5 transition-colors hover:bg-[#e0ece9]"
          >
            <ScanFace size={17} className="mt-0.5 shrink-0 text-[#0F4C4A]" />
            <p className="text-[11px] leading-snug text-[#111817]">
              Belum tahu bentuk wajah?{" "}
              <span className="font-bold text-[#0F4C4A] underline">
                Coba Face Match
              </span>
            </p>
          </Link>
        </CatalogFilterGroup>

        <div className="pb-3">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-[13px] font-bold tracking-tight text-[#141d1c]">
              Rentang Harga
            </h3>
            <button
              type="button"
              onClick={onResetPrice}
              className="text-[11px] font-medium text-[#7a8785] transition-colors hover:text-[#0F4C4A]"
            >
              Reset
            </button>
          </div>
          <input
            type="range"
            min={MIN_PRICE}
            max={MAX_PRICE}
            step={50000}
            value={maxPrice}
            onChange={(event) => onMaxPriceChange(Number(event.target.value))}
            className="h-1.5 w-full cursor-pointer accent-[#0F4C4A]"
          />
          <div className="mt-2.5 flex items-center justify-between text-[12px] font-medium">
            <span className="text-[#7a8785]">{rupiah.format(MIN_PRICE)}</span>
            <span className="rounded bg-[#e8eeea] px-2 py-0.5 font-bold text-[#0F4C4A]">
              {rupiah.format(maxPrice)}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
