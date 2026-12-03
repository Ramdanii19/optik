
"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Glasses,
  Package,
  Search,
  ShoppingBag,
} from "lucide-react";

import {
  frames,
  type Frame,
} from "@/features/catalog/data/frames";

export type FrameSource = "catalog" | "own";

interface Props {
  selectedFrame: Frame | null;
  onSelect: (frame: Frame) => void;
  frameSource: FrameSource;
  onSourceChange: (source: FrameSource) => void;
}

function rupiah(value: number) {
  return "Rp " + value.toLocaleString("id-ID");
}

export default function FrameSelection({
  selectedFrame,
  onSelect,
  frameSource,
  onSourceChange,
}: Props) {
  const [search, setSearch] = useState("");

  const filteredFrames = frames.filter((frame) =>
    `${frame.name} ${frame.material}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6 border-b border-gray-100 pb-5">
        <h2 className="font-serif text-2xl font-bold text-[#1C2524]">
          Frame Pilihan Anda
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-gray-500">
          Pilih frame yang ingin dipasangkan dengan
          lensa resep Anda atau gunakan frame sendiri.
        </p>
      </div>

      {/* PILIH SUMBER FRAME */}
      <div className="mb-6 flex flex-wrap gap-2 rounded-xl bg-gray-100 p-1.5">
        <button
          type="button"
          onClick={() => onSourceChange("catalog")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold ${
            frameSource === "catalog"
              ? "bg-white text-[#0F4C4A] shadow-sm"
              : "text-gray-500"
          }`}
        >
          <Glasses size={17} />
          Gunakan Frame Katalog
        </button>

        <button
          type="button"
          onClick={() => onSourceChange("own")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold ${
            frameSource === "own"
              ? "bg-white text-[#0F4C4A] shadow-sm"
              : "text-gray-500"
          }`}
        >
          <Package size={17} />
          Punya Frame Sendiri
        </button>
      </div>

      {frameSource === "catalog" ? (
        <>
          {/* HEADER KATALOG */}
          <div className="mb-5">
            <div className="flex flex-wrap items-center gap-2">
              <ShoppingBag
                size={20}
                className="text-[#0F4C4A]"
              />

              <h3 className="text-sm font-bold">
                Pilih Frame dari Katalog
              </h3>

              <span className="rounded-full bg-[#0F4C4A]/10 px-3 py-1 text-xs font-semibold text-[#0F4C4A]">
                {frames.length} Frame
              </span>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Pilih koleksi frame yang sesuai dengan
              kebutuhan Anda.
            </p>
          </div>

          {/* PENCARIAN */}
          <div className="relative mb-5">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Cari nama atau material frame..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#0F4C4A]"
            />
          </div>

          {/* DAFTAR FRAME */}
          <div className="space-y-3">
            {filteredFrames.map((frame) => {
              const active =
                selectedFrame?.id === frame.id;

              return (
                <button
                  key={frame.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSelect(frame)}
                  className={`flex w-full flex-wrap items-center gap-4 rounded-xl border p-4 text-left transition ${
                    active
                      ? "border-[#0F4C4A] bg-[#0F4C4A]/5 ring-1 ring-[#0F4C4A]"
                      : "border-gray-200 hover:border-[#0F4C4A]"
                  }`}
                >
                  {active ? (
                    <CheckCircle2
                      size={20}
                      className="shrink-0 text-[#0F4C4A]"
                    />
                  ) : (
                    <Circle
                      size={20}
                      className="shrink-0 text-gray-300"
                    />
                  )}

                  <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-white p-2">
                    <img
                      src={frame.image}
                      alt={frame.name}
                      className="h-full w-full object-contain"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="font-serif text-base font-bold text-[#1C2524]">
                      {frame.name}
                    </h4>

                    <p className="mt-1 text-xs text-gray-500">
                      {frame.size} · {frame.material}
                    </p>

                    <p className="mt-2 text-sm font-bold text-[#0F4C4A]">
                      {rupiah(frame.price)}
                    </p>
                  </div>

                  <span
                    className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                      active
                        ? "bg-emerald-50 text-emerald-700"
                        : "border border-[#0F4C4A]/30 text-[#0F4C4A]"
                    }`}
                  >
                    {active
                      ? "Frame Dipilih"
                      : "Gunakan Frame Ini"}
                  </span>
                </button>
              );
            })}

            {filteredFrames.length === 0 && (
              <p className="rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-500">
                Frame tidak ditemukan.
              </p>
            )}
          </div>

          {/* DETAIL FRAME TERPILIH */}
          {selectedFrame && (
            <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <h3 className="mb-5 font-serif text-lg font-bold">
                Detail Frame Terpilih
              </h3>

              <div className="grid items-center gap-5 md:grid-cols-2">
                <div className="flex h-44 items-center justify-center rounded-xl border bg-white p-4">
                  <img
                    src={selectedFrame.image}
                    alt={selectedFrame.name}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div>
                  <h4 className="font-serif text-xl font-bold">
                    {selectedFrame.name}
                  </h4>

                  <p className="mt-2 text-lg font-bold text-[#0F4C4A]">
                    {rupiah(selectedFrame.price)}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded-md bg-white px-2 py-1 text-xs">
                      {selectedFrame.material}
                    </span>

                    <span className="rounded-md bg-white px-2 py-1 text-xs">
                      Cocok:{" "}
                      {selectedFrame.faceShapes.join(", ")}
                    </span>

                    {selectedFrame.color && (
                      <span className="rounded-md bg-white px-2 py-1 text-xs">
                        Warna: {selectedFrame.color}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                {[
                  "Lebar Lensa",
                  "Jembatan",
                  "Panjang Tangkai",
                ].map((label, index) => (
                  <div
                    key={label}
                    className="rounded-lg border border-gray-200 bg-white p-3 text-center"
                  >
                    <p className="text-[10px] uppercase text-gray-500">
                      {label}
                    </p>

                    <p className="mt-1 font-mono text-sm font-bold text-[#0F4C4A]">
                      {selectedFrame.size.split("-")[index]} mm
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-[#0F4C4A]/20 bg-[#0F4C4A]/5 p-6">
          <Package
            size={36}
            className="mb-4 text-[#0F4C4A]"
          />

          <h3 className="font-serif text-xl font-bold">
            Gunakan Frame Milik Sendiri
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Frame kacamata Anda perlu dikirimkan ke
            toko untuk pemeriksaan ukuran, kondisi
            frame, dan pemasangan lensa sesuai resep.
          </p>

          <div className="mt-5 space-y-3 text-sm">
            {[
              "Kirim frame ke toko optik.",
              "Frame dan resep diperiksa oleh tenaga optik.",
              "Lensa dipotong dan dipasang pada frame.",
              "Kacamata dikirim kembali setelah selesai.",
            ].map((text) => (
              <div
                key={text}
                className="flex items-start gap-2"
              >
                <CheckCircle2
                  size={17}
                  className="shrink-0 text-[#0F4C4A]"
                />
                <span>{text}</span>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-gray-500">
            Biaya pengiriman dan pemasangan perlu
            dikonfirmasi oleh pihak optik.
          </p>
        </div>
      )}
    </section>
  );
}
