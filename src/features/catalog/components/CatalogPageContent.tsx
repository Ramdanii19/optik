"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ScanFace, Search, X } from "lucide-react";
import FrameCard from "@/features/catalog/components/FrameCard";
import {
  frames,
  categories,
  materials,
  faceShapes,
  MIN_PRICE,
  MAX_PRICE,
} from "@/features/catalog/data/frames";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

interface FilterGroupProps {
  title: string;
  options: string[];
  selected: string[];
  counts: Record<string, number>;
  onToggle: (value: string) => void;
  onReset: () => void;
}

function FilterGroup({ title, options, selected, counts, onToggle, onReset }: FilterGroupProps) {
  return (
    <div className="border-b border-[#e2e8e7] pb-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[13px] font-bold tracking-tight text-[#141d1c]">{title}</h3>
        <button
          type="button"
          onClick={onReset}
          className="text-[11px] font-medium text-[#7a8785] transition-colors hover:text-[#0F4C4A]"
        >
          Reset
        </button>
      </div>
      <div className="space-y-2">
        {options.map((option) => (
          <label key={option} className="group flex cursor-pointer items-center justify-between">
            <span className="flex items-center gap-2.5 text-[13px] text-[#111817] group-hover:text-[#0F4C4A]">
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => onToggle(option)}
                className="h-4 w-4 cursor-pointer accent-[#0F4C4A]"
              />
              <span className={selected.includes(option) ? "font-medium" : ""}>{option}</span>
            </span>
            <span className="text-[11px] font-medium text-[#7a8785]">{counts[option] ?? 0}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function countBy(key: "category" | "material") {
  const result: Record<string, number> = {};
  frames.forEach((f) => {
    result[f[key]] = (result[f[key]] ?? 0) + 1;
  });
  return result;
}

function countFaceShapes() {
  const result: Record<string, number> = {};
  frames.forEach((f) =>
    f.faceShapes.forEach((s) => {
      result[s] = (result[s] ?? 0) + 1;
    }),
  );
  return result;
}

interface InitialFilters {
  categories: string[];
  materials: string[];
  shapes: string[];
}

export default function CatalogPageContent({ initial }: { initial?: InitialFilters }) {
  const [search, setSearch] = useState("");
  const [selCategories, setSelCategories] = useState<string[]>(initial?.categories ?? []);
  const [selMaterials, setSelMaterials] = useState<string[]>(initial?.materials ?? []);
  const [selShapes, setSelShapes] = useState<string[]>(initial?.shapes ?? []);
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);

  const categoryCounts = useMemo(() => countBy("category"), []);
  const materialCounts = useMemo(() => countBy("material"), []);
  const shapeCounts = useMemo(() => countFaceShapes(), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return frames.filter((f) => {
      if (q && !`${f.name} ${f.description} ${f.material}`.toLowerCase().includes(q)) return false;
      if (selCategories.length && !selCategories.includes(f.category)) return false;
      if (selMaterials.length && !selMaterials.includes(f.material)) return false;
      if (selShapes.length && !f.faceShapes.some((s) => selShapes.includes(s))) return false;
      return f.price <= maxPrice;
    });
  }, [search, selCategories, selMaterials, selShapes, maxPrice]);

  const hasActiveFilter =
    selCategories.length > 0 || selMaterials.length > 0 || selShapes.length > 0 || maxPrice < MAX_PRICE;

  function resetAll() {
    setSelCategories([]);
    setSelMaterials([]);
    setSelShapes([]);
    setMaxPrice(MAX_PRICE);
  }

  const chips = [
    selCategories.length > 0 && { label: selCategories.join(", "), clear: () => setSelCategories([]) },
    selMaterials.length > 0 && { label: selMaterials.join(", "), clear: () => setSelMaterials([]) },
    selShapes.length > 0 && { label: `Wajah: ${selShapes.join(", ")}`, clear: () => setSelShapes([]) },
    maxPrice < MAX_PRICE && { label: `Maks ${rupiah.format(maxPrice)}`, clear: () => setMaxPrice(MAX_PRICE) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  return (
    <main className="min-h-screen w-full bg-[#f8faf9] pb-16 pt-24">
      <div className="w-full px-4 sm:px-8 lg:px-12">
        {/* Banner */}
        <section className="relative my-4 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-r from-[#0F4C4A] via-[#0F4C4A] to-[#072D2C] shadow-sm">
          <div className="grid min-h-[220px] grid-cols-1 items-center md:min-h-[240px] md:grid-cols-12">
            <div className="relative hidden h-48 overflow-hidden md:col-span-5 md:block md:h-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/image/frames/banner-katalog.png"
                alt="Butik Optik ABC"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 hidden bg-gradient-to-r from-transparent via-[#0F4C4A]/30 to-[#0F4C4A] md:block" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0F4C4A] via-transparent to-transparent md:hidden" />
            </div>
            <div className="flex flex-col items-center justify-center space-y-2.5 px-6 py-4 text-center sm:px-8 sm:py-5 md:col-span-7 md:items-start md:text-left lg:px-10 lg:py-6">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-primary-mint" />
                <span>Koleksi Pilihan 2025</span>
              </div>
              <h1 className="font-serif text-2xl font-bold leading-[1.2] tracking-tight text-white sm:text-3xl md:text-2xl lg:text-[34px]">
                Temukan Frame Presisi Sesuai Karakter &amp; Wajah Anda
              </h1>
              <p className="max-w-xl text-[13px] leading-relaxed text-white/75 sm:text-[14px] md:text-[13px]">
                Kurasi frame kacamata berkualitas tinggi dengan garansi adaptasi dan presisi refraksi 100% dari
                optometris Optik ABC.
              </p>
              <div className="flex items-center gap-3 pt-1">
                <Link
                  href="/face-match"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-gold px-4 text-xs font-semibold text-primary-dark transition-colors hover:bg-white sm:h-12 sm:px-6 sm:text-sm"
                >
                  <ScanFace aria-hidden="true" className="size-3.5 sm:size-4" /> Coba AI Face Match
                </Link>
                <Link
                  href="#katalog-grid"
                  onClick={(event) => {
                    event.preventDefault();
                    document.getElementById("katalog-grid")?.scrollIntoView({
                      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "auto"
                        : "smooth",
                    });
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:h-12 sm:px-6 sm:text-sm"
                >
                  Jelajahi Sekarang <ArrowRight aria-hidden="true" className="size-3.5 sm:size-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Judul + pencarian */}
        <div className="flex flex-col items-start justify-between gap-3 border-b border-[#e2e8e7] pb-5 pt-3 sm:flex-row sm:items-center">
          <div>
            <nav className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#7a8785]">
              <Link href="/" className="transition-colors hover:text-[#0F4C4A]">
                Beranda
              </Link>
              <span>/</span>
              <span className="font-semibold text-[#111817]">Katalog Frame</span>
            </nav>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#111817]">Katalog Frame Kacamata</h2>
          </div>
          <div className="relative w-full sm:w-80">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7a8785]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari model, seri frame, atau bahan..."
              className="h-10 w-full rounded-full border border-[#d8e2e0] bg-white pl-10 pr-4 text-sm text-[#111817] shadow-sm outline-none transition-all placeholder:text-[#7a8785]/70 focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/20"
            />
          </div>
        </div>

        <div id="katalog-grid" className="flex scroll-mt-28 flex-col items-start gap-8 pt-6 lg:flex-row">
          {/* Sidebar filter */}
          <aside className="w-full select-none space-y-6 lg:w-[240px] lg:shrink-0">
            <FilterGroup
              title="Kategori Frame"
              options={categories}
              selected={selCategories}
              counts={categoryCounts}
              onToggle={(v) => setSelCategories((l) => toggle(l, v))}
              onReset={() => setSelCategories([])}
            />
            <FilterGroup
              title="Material"
              options={materials}
              selected={selMaterials}
              counts={materialCounts}
              onToggle={(v) => setSelMaterials((l) => toggle(l, v))}
              onReset={() => setSelMaterials([])}
            />
            <div>
              <FilterGroup
                title="Bentuk Wajah"
                options={faceShapes}
                selected={selShapes}
                counts={shapeCounts}
                onToggle={(v) => setSelShapes((l) => toggle(l, v))}
                onReset={() => setSelShapes([])}
              />
              <Link
                href="/"
                className="mt-3.5 flex items-start gap-2 rounded-xl border border-[#0F4C4A]/10 bg-[#ecf4f2] p-2.5 transition-colors hover:bg-[#e0ece9]"
              >
                <ScanFace size={17} className="mt-0.5 shrink-0 text-[#0F4C4A]" />
                <p className="text-[11px] leading-snug text-[#111817]">
                  Belum tahu bentuk wajah? <span className="font-bold text-[#0F4C4A] underline">Coba Face Match</span>
                </p>
              </Link>
            </div>

            <div className="pb-3">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[13px] font-bold tracking-tight text-[#141d1c]">Rentang Harga</h3>
                <button
                  type="button"
                  onClick={() => setMaxPrice(MAX_PRICE)}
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
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer accent-[#0F4C4A]"
              />
              <div className="mt-2.5 flex items-center justify-between text-[12px] font-medium">
                <span className="text-[#7a8785]">{rupiah.format(MIN_PRICE)}</span>
                <span className="rounded bg-[#e8eeea] px-2 py-0.5 font-bold text-[#0F4C4A]">
                  {rupiah.format(maxPrice)}
                </span>
              </div>
            </div>
          </aside>

          {/* Produk */}
          <div className="w-full flex-1 space-y-6">
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#e2e8e7] bg-white p-3.5 shadow-sm sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] font-bold text-[#111817]">Filter:</span>
                {chips.length === 0 && <span className="text-xs text-[#7a8785]">Semua frame</span>}
                {chips.map((chip) => (
                  <span
                    key={chip.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#0F4C4A]/10 bg-[#f0f5f4] px-3 py-1 text-xs font-medium text-[#0F4C4A]"
                  >
                    {chip.label}
                    <button type="button" onClick={chip.clear} aria-label={`Hapus filter ${chip.label}`}>
                      <X size={13} className="hover:text-red-600" />
                    </button>
                  </span>
                ))}
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="ml-1 text-[11px] font-medium text-[#7a8785] underline transition-colors hover:text-red-600"
                  >
                    Hapus Semua
                  </button>
                )}
              </div>
              <span className="shrink-0 text-xs font-medium text-[#7a8785]">
                <strong className="text-[#111817]">{filtered.length}</strong> Produk Ditemukan
              </span>
            </div>

            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filtered.map((frame) => (
                  <FrameCard key={frame.id} frame={frame} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-[#d8e2e0] bg-white p-12 text-center">
                <p className="font-semibold text-[#111817]">Frame tidak ditemukan</p>
                <p className="mt-1 text-sm text-[#7a8785]">Coba ubah kata kunci atau hapus beberapa filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    resetAll();
                    setSearch("");
                  }}
                  className="mt-4 rounded-full bg-[#0F4C4A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#155a57]"
                >
                  Reset semua
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}