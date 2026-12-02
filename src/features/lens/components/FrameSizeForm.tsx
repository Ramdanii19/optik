
"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Info,
  Glasses,
  Circle,
} from "lucide-react";

export type FrameSize = {
  width: string;
  bridge: string;
  height: string;
  shape: string;
};

type Props = {
  value: FrameSize;
  onChange: (value: FrameSize) => void;
  onBack: () => void;
  onNext: () => void;
};

export default function FrameSizeForm({
  value,
  onChange,
  onBack,
  onNext,
}: Props) {
  const [consent, setConsent] = useState(false);
  const [verification, setVerification] = useState(false);
  const [error, setError] = useState("");

  const width = Number(value.width);

  const diameter =
    width > 56 ? 75 : width <= 48 ? 65 : 70;

  const validSize = [
    value.width,
    value.bridge,
    value.height,
  ].every((item) => Number.isFinite(Number(item)) && Number(item) > 0);

  function update(field: keyof FrameSize, input: string) {
    onChange({
      ...value,
      [field]: input,
    });
    setError("");
  }

  function handleNext() {
    if (!validSize) {
      setError("Mohon lengkapi seluruh ukuran frame.");
      return;
    }

    if (!consent || !verification) {
      setError("Mohon setujui kedua ketentuan sebelum melanjutkan.");
      return;
    }

    setError("");
    onNext();
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#0F4C4A]";

  return (
    <div className="grid items-start gap-6 lg:grid-cols-12">
      {/* Sidebar spesifikasi lab */}
      <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
            <Circle size={20} className="text-[#0F4C4A]" />

            <h2 className="text-sm font-bold uppercase tracking-wide text-gray-600">
              Spesifikasi Lab
            </h2>
          </div>

          <div className="my-5 rounded-xl bg-emerald-50/50 p-5">
            <svg
              viewBox="0 0 200 200"
              className="mx-auto h-44 w-44 text-[#0F4C4A]"
              fill="none"
            >
              <circle
                cx="100"
                cy="100"
                r="90"
                stroke="currentColor"
                strokeDasharray="4 4"
                opacity=".3"
              />

              <circle
                cx="100"
                cy="100"
                r="76"
                stroke="currentColor"
                strokeWidth="2"
                fill="#0F4C4A"
                fillOpacity=".05"
              />

              <path
                d="M24 100 H176 M100 24 V176"
                stroke="currentColor"
                opacity=".25"
              />

              <circle
                cx="100"
                cy="100"
                r="3"
                fill="currentColor"
              />

              <text
                x="100"
                y="135"
                textAnchor="middle"
                fontSize="10"
                fill="currentColor"
                fontWeight="bold"
              >
                {validSize ? `${diameter} MM UNCUT LENS` : "UNCUT LENS"}
              </text>
            </svg>

            <p className="text-center text-sm font-medium text-gray-600">
              Lensa Bulat Utuh
            </p>

            <p className="mt-1 text-center text-xs text-gray-400">
              Uncut Finished Lens Blank
            </p>
          </div>

          <div className="space-y-3 text-sm text-gray-600">
            <p>✓ Resep akan diverifikasi oleh optisien.</p>
            <p>✓ Lensa dikirim dalam bentuk bulat utuh.</p>
            <p>✓ Pemotongan dilakukan di optik pilihan Anda.</p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-semibold text-[#0F4C4A]">
            Informasi Pemesanan
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-gray-600">
            Ukuran frame diperlukan agar laboratorium dapat
            menentukan diameter lensa yang sesuai dengan
            resep mata dan frame Anda.
          </p>
        </div>
      </aside>

      {/* Form utama */}
      <section className="space-y-6 lg:col-span-8">

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-[#0F4C4A]/10 p-3 text-[#0F4C4A]">
              <Glasses size={24} />
            </div>

            <div>
              <h2 className="font-serif text-2xl font-bold text-gray-900">
                Ukuran Frame
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Masukkan dimensi frame fisik Anda.
              </p>
            </div>
          </div>

          {/* Diagram ukuran frame */}
          <div className="mb-6 grid items-center gap-5 rounded-xl border border-gray-200 bg-gray-50 p-5 md:grid-cols-2">
            <svg
              viewBox="0 0 280 130"
              className="w-full text-[#0F4C4A]"
              fill="none"
            >
              <rect
                x="25"
                y="30"
                width="85"
                height="55"
                rx="16"
                stroke="currentColor"
                strokeWidth="2"
                fill="white"
              />

              <rect
                x="170"
                y="30"
                width="85"
                height="55"
                rx="16"
                stroke="currentColor"
                strokeWidth="2"
                fill="white"
              />

              <path
                d="M110 47 Q140 32 170 47"
                stroke="currentColor"
                strokeWidth="2.5"
              />

              <path
                d="M25 40 L10 35 M255 40 L270 35"
                stroke="currentColor"
                strokeWidth="2"
              />

              <path
                d="M25 97 H110 M25 92 V102 M110 92 V102"
                stroke="#904d00"
                strokeDasharray="3 3"
              />

              <path
                d="M110 20 H170"
                stroke="currentColor"
                strokeDasharray="3 3"
              />

              <path
                d="M267 30 V85"
                stroke="currentColor"
                strokeDasharray="3 3"
              />

              <text
                x="67"
                y="115"
                textAnchor="middle"
                fontSize="10"
                fill="#904d00"
              >
                A: {value.width || "-"} mm
              </text>

              <text
                x="140"
                y="12"
                textAnchor="middle"
                fontSize="10"
                fill="currentColor"
              >
                DBL: {value.bridge || "-"} mm
              </text>

              <text
                x="230"
                y="115"
                textAnchor="middle"
                fontSize="10"
                fill="currentColor"
              >
                B: {value.height || "-"} mm
              </text>
            </svg>

            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="mb-2 flex items-center gap-2">
                <Info size={17} className="text-amber-600" />

                <h3 className="text-xs font-bold text-gray-900">
                  Panduan Kode Gagang Frame
                </h3>
              </div>

              <p className="text-xs leading-relaxed text-gray-500">
                Lihat angka pada bagian dalam gagang kacamata.
              </p>

              <div className="my-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-center font-mono font-bold text-[#0F4C4A]">
                52 □ 18 – 145
              </div>

              <p className="text-center text-[11px] text-gray-500">
                Lebar lensa, jembatan hidung, dan panjang tangkai.
              </p>
            </div>
          </div>

          {/* Input ukuran */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <label className="text-xs font-semibold text-gray-700">
              Lebar Lensa (A)

              <input
                type="number"
                min="1"
                step="0.1"
                placeholder="52 mm"
                value={value.width}
                onChange={(e) => update("width", e.target.value)}
                className={inputClass}
              />
            </label>

            <label className="text-xs font-semibold text-gray-700">
              Jembatan Hidung (DBL)

              <input
                type="number"
                min="1"
                step="0.1"
                placeholder="18 mm"
                value={value.bridge}
                onChange={(e) => update("bridge", e.target.value)}
                className={inputClass}
              />
            </label>

            <label className="text-xs font-semibold text-gray-700">
              Tinggi Frame (B)

              <input
                type="number"
                min="1"
                step="0.1"
                placeholder="38 mm"
                value={value.height}
                onChange={(e) => update("height", e.target.value)}
                className={inputClass}
              />
            </label>

            <label className="text-xs font-semibold text-gray-700">
              Bentuk Frame

              <select
                value={value.shape}
                onChange={(e) => update("shape", e.target.value)}
                className={inputClass}
              >
                <option value="full_rim">
                  Full Rim
                </option>

                <option value="semi_rimless">
                  Semi-Rimless
                </option>

                <option value="rimless">
                  Rimless
                </option>
              </select>
            </label>
          </div>

          {/* Estimasi diameter */}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <Info
              size={22}
              className="shrink-0 text-[#0F4C4A]"
            />

            <div>
              <p className="text-sm font-bold text-[#0F4C4A]">
                Estimasi Diameter Blank:{" "}
                {validSize ? `${diameter} mm` : "Belum tersedia"}
              </p>

              <p className="mt-1 text-xs leading-relaxed text-gray-600">
                Estimasi awal berdasarkan lebar frame.
                Diameter akhir harus diverifikasi oleh
                laboratorium berdasarkan resep, PD, dan
                bentuk frame.
              </p>
            </div>
          </div>
        </div>

        {/* Persetujuan pelanggan */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-serif text-xl font-bold text-gray-900">
            Ketentuan Pemesanan
          </h3>

          <div className="space-y-4">

            <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#0F4C4A]"
              />

              <span>
                Saya memahami bahwa lensa dikirim dalam
                bentuk bulat utuh dan belum dipasang
                pada frame.
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={verification}
                onChange={(e) => setVerification(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#0F4C4A]"
              />

              <span>
                Saya menyetujui verifikasi resep dan
                ukuran frame oleh optisien sebelum
                lensa diproses.
              </span>
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600"
            >
              {error}
            </p>
          )}
        </div>

        {/* Navigasi */}
        <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <ArrowLeft size={17} />
            Kembali ke Isi Resep
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3433]"
          >
            Lanjut ke Ringkasan
            <ArrowRight size={17} />
          </button>

        </div>
      </section>
    </div>
  );
}
