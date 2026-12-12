"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CatalogFilterChip } from "@/features/catalog/components/CatalogActiveFilterSummary";
import CatalogBanner from "@/features/catalog/components/CatalogBanner";
import CatalogFiltersSidebar from "@/features/catalog/components/CatalogFiltersSidebar";
import CatalogProductResults from "@/features/catalog/components/CatalogProductResults";
import CatalogSearchToolbar from "@/features/catalog/components/CatalogSearchToolbar";
import {
  type Frame,
  MAX_PRICE,
} from "@/features/catalog/data/frames";
import {
  countFramesBy,
  countFrameShapes,
  toggleFilterValue,
} from "@/features/catalog/utils/filterCounts";
import { fetchFrames } from "@/features/catalog/services/frameService";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface InitialFilters {
  categories: string[];
  materials: string[];
  shapes: string[];
}

export default function CatalogPageContent({
  initial,
}: {
  initial?: InitialFilters;
}) {
  const [search, setSearch] = useState("");
  const [selCategories, setSelCategories] = useState<string[]>(initial?.categories ?? []);
  const [selMaterials, setSelMaterials] = useState<string[]>(initial?.materials ?? []);
  const [selShapes, setSelShapes] = useState<string[]>(initial?.shapes ?? []);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);
  const [frames, setFrames] = useState<Frame[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const stickyHeaderRef = useRef<HTMLDivElement>(null);
  const catalogEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFrames() {
      try {
        const result = await fetchFrames(controller.signal);
        setFrames(result);
        setLoadError("");
      } catch (error) {
        if (controller.signal.aborted) return;
        setLoadError(
          error instanceof Error
            ? error.message
            : "Katalog tidak dapat dimuat. Coba lagi."
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadFrames();
    return () => controller.abort();
  }, [reloadKey]);

  const categoryCounts = useMemo(
    () => countFramesBy(frames, "category"),
    [frames]
  );
  const materialCounts = useMemo(
    () => countFramesBy(frames, "material"),
    [frames]
  );
  const shapeCounts = useMemo(() => countFrameShapes(frames), [frames]);
  const categories = useMemo(
    () => Object.keys(categoryCounts).sort((a, b) => a.localeCompare(b)),
    [categoryCounts]
  );
  const materials = useMemo(
    () => Object.keys(materialCounts).sort((a, b) => a.localeCompare(b)),
    [materialCounts]
  );
  const faceShapes = useMemo(
    () => Object.keys(shapeCounts).sort((a, b) => a.localeCompare(b)),
    [shapeCounts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return frames.filter((f) => {
      if (
        q &&
        !`${f.name} ${f.description} ${f.material}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (selCategories.length && !selCategories.includes(f.category)) return false;
      if (selMaterials.length && !selMaterials.includes(f.material)) return false;
      if (selShapes.length && !f.faceShapes.some((s) => selShapes.includes(s))) return false;
      return f.price <= maxPrice;
    });
  }, [frames, search, selCategories, selMaterials, selShapes, maxPrice]);

  useEffect(() => {
    const updateCatalogEnd = () => {
      const results = catalogEndRef.current?.getBoundingClientRect();
      const header = stickyHeaderRef.current;

      if (!results || !header) return;

      const offset =
        window.matchMedia("(min-width: 1024px)").matches && results.height > window.innerHeight
          ? Math.min(0, results.bottom - window.innerHeight)
          : 0;
      header.style.setProperty("--catalog-end-offset", `${offset}px`);
    };

    updateCatalogEnd();
    window.addEventListener("scroll", updateCatalogEnd, { passive: true });
    window.addEventListener("resize", updateCatalogEnd);

    return () => {
      window.removeEventListener("scroll", updateCatalogEnd);
      window.removeEventListener("resize", updateCatalogEnd);
    };
  }, [filtered]);

  const hasActiveFilter =
    search.trim().length > 0 ||
    selCategories.length > 0 ||
    selMaterials.length > 0 ||
    selShapes.length > 0 ||
    maxPrice < MAX_PRICE;

  function resetAll() {
    setSearch("");
    setSelCategories([]);
    setSelMaterials([]);
    setSelShapes([]);
    setMaxPrice(MAX_PRICE);
  }

  function retryLoading() {
    setIsLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  }

  const chips = [
    ...(search.trim()
      ? [
          {
            key: "search",
            label: `Pencarian: ${search.trim()}`,
            clear: () => setSearch(""),
          },
        ]
      : []),
    ...selCategories.map((category) => ({
      key: `category-${category}`,
      label: category,
      clear: () => setSelCategories((selected) => selected.filter((item) => item !== category)),
    })),
    ...selMaterials.map((material) => ({
      key: `material-${material}`,
      label: material,
      clear: () => setSelMaterials((selected) => selected.filter((item) => item !== material)),
    })),
    ...selShapes.map((shape) => ({
      key: `shape-${shape}`,
      label: `Wajah: ${shape}`,
      clear: () => setSelShapes((selected) => selected.filter((item) => item !== shape)),
    })),
    ...(maxPrice < MAX_PRICE
      ? [
          {
            key: "max-price",
            label: `Maks ${rupiah.format(maxPrice)}`,
            clear: () => setMaxPrice(MAX_PRICE),
          },
        ]
      : []),
  ] satisfies CatalogFilterChip[];

  return (
    <main className="min-h-screen w-full bg-[#f8faf9] pb-16 pt-24">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        <CatalogBanner />

        <div className="relative">
          <div
            ref={stickyHeaderRef}
            className="bg-[#f8faf9] pt-3 lg:sticky lg:top-14 lg:z-40"
            style={{ transform: "translateY(var(--catalog-end-offset, 0px))" }}
          >
            <CatalogSearchToolbar
              search={search}
              filtersOpen={isFiltersOpen}
              onSearchChange={setSearch}
              onToggleFilters={() => setIsFiltersOpen((open) => !open)}
            />
          </div>

          <div
            id="katalog-grid"
            className="flex scroll-mt-28 flex-col items-start gap-8 pt-6 lg:flex-row"
          >
            <CatalogFiltersSidebar
              isOpen={isFiltersOpen}
              categories={categories}
              materials={materials}
              faceShapes={faceShapes}
              selectedCategories={selCategories}
              selectedMaterials={selMaterials}
              selectedShapes={selShapes}
              categoryCounts={categoryCounts}
              materialCounts={materialCounts}
              shapeCounts={shapeCounts}
              maxPrice={maxPrice}
              onToggleCategory={(value) =>
                setSelCategories((selected) =>
                  toggleFilterValue(selected, value),
                )
              }
              onToggleMaterial={(value) =>
                setSelMaterials((selected) =>
                  toggleFilterValue(selected, value),
                )
              }
              onToggleShape={(value) =>
                setSelShapes((selected) =>
                  toggleFilterValue(selected, value),
                )
              }
              onResetCategories={() => setSelCategories([])}
              onResetMaterials={() => setSelMaterials([])}
              onResetShapes={() => setSelShapes([])}
              onResetPrice={() => setMaxPrice(MAX_PRICE)}
              onMaxPriceChange={setMaxPrice}
            />

            <CatalogProductResults
              frames={filtered}
              chips={chips}
              hasActiveFilter={hasActiveFilter}
              resultsRef={catalogEndRef}
              onResetAll={resetAll}
              isLoading={isLoading}
              error={loadError}
              onRetry={retryLoading}
            />
          </div>
        </div>
      </div>
    </main>
  );
}