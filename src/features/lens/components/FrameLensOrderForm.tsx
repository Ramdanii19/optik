"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Glasses,
  ShoppingBag,
  Upload,
  Info,
  Truck,
  Settings,
} from "lucide-react";

import { frames } from "@/features/catalog/data/frames";

const lensOptions = [
  {
    id: "single_vision",
    name: "Single Vision Standar",
    badge: "DASAR",
    description: "Lensa satu fokus untuk penglihatan harian.",
    price: 0,
  },
  {
    id: "blue_light",
    name: "Anti-Radiasi Blue Light",
    badge: "REKOMENDASI",
    description: "Lensa dengan filter cahaya biru.",
    price: 180000,
  },
  {
    id: "photochromic",
    name: "Photochromic",
    badge: "TRANSISI",
    description: "Bening di dalam ruangan dan menggelap saat terkena UV.",
    price: 250000,
  },
];

const steps = [
  {
    title: "Isi Resep Mata",
    subtitle: "Parameter visus & PD",
  },
  {
    title: "Pilih Frame",
    subtitle: "Koleksi frame terpilih / ganti frame",
  },
  {
    title: "Ringkasan & Pembayaran",
    subtitle: "Verifikasi resep & checkout",
  },
];

type Eye = "od" | "os";
type Field = "sph" | "cyl" | "axis" | "add";

const fields: Field[] = ["sph", "cyl", "axis", "add"];

const emptyPrescription = {
  sph: "",
  cyl: "",
  axis: "",
  add: "",
};

const cardClass =
  "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#0F4C4A]";

const primaryButton =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#093735]";

const secondaryButton =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50";

function rupiah(value: number) {
  return "Rp " + value.toLocaleString("id-ID");
}

export default function FrameLensOrderForm() {
  const [step, setStep] = useState(1);

  const [mode, setMode] = useState<"manual" | "upload">(
    "manual"
  );

  const [prescription, setPrescription] = useState({
    od: { ...emptyPrescription },
    os: { ...emptyPrescription },
  });

  const [file, setFile] = useState<File | null>(null);

  const [totalPdMode, setTotalPdMode] = useState(false);
  const [pdRight, setPdRight] = useState("");
  const [pdLeft, setPdLeft] = useState("");
  const [pdTotal, setPdTotal] = useState("");

  const [selectedLens, setSelectedLens] =
    useState("blue_light");

  const [selectedFrameId, setSelectedFrameId] = useState(
    frames[0]?.id ?? ""
  );

  const [frameMode, setFrameMode] = useState<
    "catalog" | "own"
  >("catalog");

  const [showAllFrames, setShowAllFrames] =
    useState(false);

  const [search, setSearch] = useState("");

  const [ownFrameName, setOwnFrameName] = useState("");
  const [ownFrameSize, setOwnFrameSize] = useState("");
  const [ownFrameType, setOwnFrameType] =
    useState("Full Rim");

  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(false);

  const lens =
    lensOptions.find(
      (item) => item.id === selectedLens
    ) ?? lensOptions[0];

  const selectedFrame = frames.find(
    (frame) => frame.id === selectedFrameId
  );

  const framePrice =
    frameMode === "catalog"
      ? selectedFrame?.price ?? 0
      : 0;

  const totalPrice = framePrice + lens.price;

  const totalPD = totalPdMode
    ? Number(pdTotal)
    : Number(pdRight) + Number(pdLeft);

  const visibleFrames = (
    showAllFrames || search.trim()
      ? frames
      : frames.slice(0, 2)
  ).filter((frame) =>
    `${frame.name} ${frame.material} ${frame.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const frameDimensions =
    selectedFrame?.size.split("-") ?? [];

  function updatePrescription(
    eye: Eye,
    field: Field,
    value: string
  ) {
    setPrescription((previous) => ({
      ...previous,
      [eye]: {
        ...previous[eye],
        [field]: value,
      },
    }));
  }

  function changePower(
    eye: Eye,
    field: Field,
    amount: number
  ) {
    const current =
      Number(prescription[eye][field]) || 0;

    const next = current + amount;

    updatePrescription(
      eye,
      field,
      (next > 0 ? "+" : "") + next.toFixed(2)
    );
  }

  function goToStep(next: number) {
    setError("");
    setConsent(false);
    setStep(next);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function validatePrescription() {
    if (mode === "upload") {
      if (!file) {
        setError("Silakan pilih berkas resep terlebih dahulu.");
        return false;
      }

      return true;
    }

    for (const eye of ["od", "os"] as Eye[]) {
      const data = prescription[eye];

      if (
        data.sph.trim() === "" ||
        !Number.isFinite(Number(data.sph))
      ) {
        setError("Masukkan nilai SPH kedua mata.");
        return false;
      }

      if (
        (data.cyl !== "" &&
          !Number.isFinite(Number(data.cyl))) ||
        (data.add !== "" &&
          !Number.isFinite(Number(data.add)))
      ) {
        setError("Nilai CYL dan ADD harus berupa angka.");
        return false;
      }

      if (
        (Number(data.cyl) !== 0 || data.axis !== "") &&
        (!data.axis ||
          !Number.isInteger(Number(data.axis)) ||
          Number(data.axis) < 1 ||
          Number(data.axis) > 180)
      ) {
        setError(
          "AXIS wajib diisi antara 1–180 jika CYL tidak nol."
        );

        return false;
      }
    }

    const validPD = totalPdMode
      ? pdTotal.trim() !== "" &&
        Number.isFinite(Number(pdTotal)) &&
        Number(pdTotal) > 0
      : pdRight.trim() !== "" &&
        pdLeft.trim() !== "" &&
        Number.isFinite(Number(pdRight)) &&
        Number.isFinite(Number(pdLeft)) &&
        Number(pdRight) > 0 &&
        Number(pdLeft) > 0;

    if (!validPD) {
      setError("Masukkan nilai PD sesuai hasil pemeriksaan.");
      return false;
    }

    return true;
  }

  function nextStep() {
    setError("");

    if (step === 1 && !validatePrescription()) {
      return;
    }

    if (step === 2) {
      if (frameMode === "catalog" && !selectedFrame) {
        setError("Silakan pilih frame terlebih dahulu.");
        return;
      }

      if (
        frameMode === "own" &&
        (!ownFrameName.trim() || !ownFrameSize.trim())
      ) {
        setError("Lengkapi informasi frame milik Anda.");
        return;
      }
    }

    goToStep(step + 1);
  }

  function finishOrder() {
    if (!consent) {
      setError(
        "Setujui ketentuan pemesanan terlebih dahulu."
      );

      return;
    }

    setError("");
    setFinished(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <main className="min-h-screen w-full bg-[#F8F9FA] text-[#1C2524]">
      <div className="w-full px-4 pb-20 pt-10 sm:px-8 lg:px-12">

        {/* BREADCRUMB */}

        <nav className="mb-4 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          <Link href="/" className="hover:text-[#0F4C4A]">
            Beranda
          </Link>

          <span>/</span>

          <Link
            href="/lensa"
            className="hover:text-[#0F4C4A]"
          >
            Lensa
          </Link>

          <span>/</span>

          <span className="font-semibold text-[#0F4C4A]">
            Pesan Paket Frame + Lensa
          </span>
        </nav>

        {/* HEADER */}

        <h1 className="font-serif text-3xl font-bold md:text-4xl">
          Pesan Frame &amp; Lensa Kacamata
        </h1>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-500">
          Pilih frame pilihan Anda dan padukan dengan lensa
          optik terkalibrasi presisi sesuai resep dokter
          atau hasil pemeriksaan mata Anda.
        </p>

        {/* STEPPER */}

        <div className="my-8 grid gap-2 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm md:grid-cols-3">

          {steps.map((item, index) => (
            <button
              key={item.title}
              type="button"
              disabled={index + 1 > step || finished}
              onClick={() => goToStep(index + 1)}
              className={`flex items-center gap-4 rounded-xl border p-4 text-left transition ${
                step === index + 1
                  ? "border-[#0F4C4A]/30 bg-[#0F4C4A]/5"
                  : "border-transparent"
              }`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  step > index + 1
                    ? "bg-emerald-100 text-emerald-700"
                    : step === index + 1
                    ? "bg-[#0F4C4A] text-white"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {step > index + 1 ? (
                  <Check size={18} />
                ) : (
                  index + 1
                )}
              </span>

              <div>
                <p className="text-sm font-bold">
                  {item.title}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                  {item.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>

        {finished ? (

          /* KONFIRMASI SELESAI */

          <div className={`${cardClass} py-16 text-center`}>

            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-[#0F4C4A]">
              <Check size={40} />
            </div>

            <h2 className="font-serif text-3xl font-bold text-[#0F4C4A]">
              Ringkasan Paket Siap
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-gray-500">
              Data paket frame dan lensa telah dilengkapi.
              Verifikasi laboratorium, penyimpanan pesanan,
              dan pembayaran belum terhubung ke server.
            </p>

            <div className="my-6 font-serif text-3xl font-bold text-[#0F4C4A]">
              {rupiah(totalPrice)}
            </div>

            <div className="flex flex-wrap justify-center gap-3">

              <button
                type="button"
                className={secondaryButton}
                onClick={() => setFinished(false)}
              >
                Lihat Ringkasan
              </button>

              <Link href="/lensa" className={primaryButton}>
                Kembali ke Lensa
              </Link>

            </div>
          </div>

        ) : (

          <div className="grid items-start gap-7 lg:grid-cols-12">

            {/* SIDEBAR */}

            <aside className="order-2 space-y-6 lg:sticky lg:top-24 lg:order-1 lg:col-span-4 xl:col-span-3">

              {/* SPESIFIKASI PERAKITAN */}

              <div className={cardClass}>

                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">

                  <div className="flex items-center gap-2">
                    <Settings
                      size={17}
                      className="text-[#0F4C4A]"
                    />

                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                      Spesifikasi Perakitan
                    </span>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-semibold text-emerald-700">
                    Presisi Butik
                  </span>

                </div>

                {frameMode === "catalog" && selectedFrame ? (

                  <div className="my-5 rounded-xl bg-[#F4F6F6] p-5">

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedFrame.image}
                      alt={selectedFrame.name}
                      className="mx-auto h-40 w-full object-contain mix-blend-multiply"
                    />

                    <h3 className="mt-4 text-center font-serif text-lg font-bold">
                      {selectedFrame.name}
                    </h3>

                    <p className="mt-2 text-center text-xs text-gray-500">
                      {selectedFrame.material} ·{" "}
                      {selectedFrame.size}
                    </p>

                  </div>

                ) : (

                  <div className="my-5 rounded-xl bg-[#F4F6F6] p-8 text-center">

                    <Glasses
                      size={80}
                      className="mx-auto text-[#0F4C4A]"
                    />

                    <h3 className="mt-4 font-serif font-bold">
                      {ownFrameName || "Frame Milik Anda"}
                    </h3>

                    <p className="mt-2 text-xs text-gray-500">
                      {ownFrameSize || "Ukuran belum diisi"}
                    </p>

                  </div>

                )}

                <div className="space-y-4 text-xs">

                  <div className="flex justify-between gap-3 border-b pb-3">
                    <span className="text-gray-500">
                      Pemasangan Lensa
                    </span>

                    <strong>Oleh Optik</strong>
                  </div>

                  <div className="flex justify-between gap-3 border-b pb-3">
                    <span className="text-gray-500">
                      Centration PD
                    </span>

                    <strong>
                      {mode === "manual" && totalPD > 0
                        ? `${totalPD} mm`
                        : "Perlu verifikasi"}
                    </strong>
                  </div>

                </div>

                <div className="mt-5 space-y-4">

                  {[
                    "Resep mata akan ditinjau oleh tenaga optik.",
                    "Lensa dipotong dan dipasang pada frame pilihan.",
                    "Ukuran dan hasil perakitan memerlukan verifikasi optik.",
                  ].map((text) => (

                    <div
                      key={text}
                      className="flex items-start gap-3 text-xs leading-relaxed text-gray-600"
                    >

                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#0F4C4A] text-white">
                        <Check size={10} />
                      </span>

                      {text}

                    </div>

                  ))}

                </div>
              </div>

              {/* RINGKASAN BIAYA PAKET */}

              <div className={cardClass}>

                <h3 className="mb-5 border-b pb-4 font-serif text-xl font-bold">
                  Ringkasan Biaya Paket
                </h3>

                <div className="space-y-4 text-sm">

                  <div className="flex justify-between gap-3">

                    <span className="text-gray-600">
                      {frameMode === "catalog"
                        ? selectedFrame?.name || "Frame"
                        : "Frame Milik Sendiri"}
                    </span>

                    <strong className="shrink-0">
                      {rupiah(framePrice)}
                    </strong>

                  </div>

                  <div className="flex justify-between gap-3">

                    <span className="text-gray-600">
                      {lens.name}
                    </span>

                    <strong className="shrink-0">
                      {rupiah(lens.price)}
                    </strong>

                  </div>

                  <div className="flex justify-between gap-3 text-gray-500">

                    <span>
                      Biaya Faset &amp; Pemasangan Lab
                    </span>

                    <span className="font-semibold text-emerald-700">
                      Gratis*
                    </span>

                  </div>

                  <div className="flex justify-between gap-3 text-gray-500">

                    <span>Hardcase &amp; Microfiber</span>

                    <span className="font-semibold text-emerald-700">
                      Gratis*
                    </span>

                  </div>

                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-5">

                  <span className="text-xs font-semibold uppercase text-gray-500">
                    Estimasi Total
                  </span>

                  <strong className="font-serif text-2xl text-[#0F4C4A]">
                    {rupiah(totalPrice)}
                  </strong>

                </div>

                <p className="mt-3 text-[11px] leading-relaxed text-gray-400">
                  *Harga dan promo merupakan simulasi desain.
                  Belum termasuk ongkos kirim dan biaya dasar
                  lensa jika berlaku.
                </p>

              </div>

            </aside>

            {/* MAIN FORM */}

            <section className="order-1 min-w-0 space-y-6 lg:order-2 lg:col-span-8 xl:col-span-9">

              {/* ================================= */}
              {/* STEP 1 - ISI RESEP MATA */}
              {/* ================================= */}

              {step === 1 && (

                <>

                  <div className={cardClass}>

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b pb-5">

                      <div>

                        <h2 className="font-serif text-2xl font-bold">
                          1. Parameter Resep Mata
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                          Masukkan nilai dari hasil pemeriksaan mata.
                        </p>

                      </div>

                      <div className="flex rounded-xl bg-gray-100 p-1">

                        <button
                          type="button"
                          onClick={() => {
                            setMode("manual");
                            setError("");
                          }}
                          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                            mode === "manual"
                              ? "bg-white shadow-sm"
                              : "text-gray-500"
                          }`}
                        >
                          Isi Manual
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setMode("upload");
                            setError("");
                          }}
                          className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                            mode === "upload"
                              ? "bg-white shadow-sm"
                              : "text-gray-500"
                          }`}
                        >
                          Unggah Resep
                        </button>

                      </div>
                    </div>

                    {mode === "manual" ? (

                      <>

                        <div className="overflow-x-auto">

                          <table className="w-full min-w-[600px] text-sm">

                            <thead className="bg-gray-50 text-xs text-gray-500">

                              <tr>
                                <th className="p-3 text-left">
                                  MATA
                                </th>

                                {fields.map((field) => (
                                  <th
                                    key={field}
                                    className="p-3 uppercase"
                                  >
                                    {field}
                                  </th>
                                ))}
                              </tr>

                            </thead>

                            <tbody>

                              {(["od", "os"] as Eye[]).map(
                                (eye) => (

                                  <tr
                                    key={eye}
                                    className="border-b border-gray-100"
                                  >

                                    <td className="whitespace-nowrap p-3 font-semibold">

                                      <span className="mr-2 rounded-full bg-emerald-100 px-2 py-1 text-xs text-[#0F4C4A]">
                                        {eye === "od" ? "R" : "L"}
                                      </span>

                                      {eye === "od"
                                        ? "OD (Kanan)"
                                        : "OS (Kiri)"}

                                    </td>

                                    {fields.map((field) => (

                                      <td
                                        key={field}
                                        className="p-2"
                                      >

                                        <div className="flex items-center justify-center rounded-lg border border-gray-200">

                                          {field !== "axis" && (

                                            <button
                                              type="button"
                                              aria-label={`Kurangi ${eye} ${field}`}
                                              onClick={() =>
                                                changePower(
                                                  eye,
                                                  field,
                                                  -0.25
                                                )
                                              }
                                              className="px-2 py-2 hover:bg-gray-100"
                                            >
                                              −
                                            </button>

                                          )}

                                          <input
                                            aria-label={`${eye} ${field}`}
                                            type={
                                              field === "axis"
                                                ? "number"
                                                : "text"
                                            }
                                            inputMode={
                                              field === "axis"
                                                ? "numeric"
                                                : "decimal"
                                            }
                                            min={
                                              field === "axis"
                                                ? 1
                                                : undefined
                                            }
                                            max={
                                              field === "axis"
                                                ? 180
                                                : undefined
                                            }
                                            value={
                                              prescription[eye][field]
                                            }
                                            placeholder={
                                              field === "axis"
                                                ? "°"
                                                : "0.00"
                                            }
                                            onChange={(event) =>
                                              updatePrescription(
                                                eye,
                                                field,
                                                event.target.value
                                              )
                                            }
                                            className="w-14 bg-transparent py-2 text-center font-semibold outline-none"
                                          />

                                          {field !== "axis" && (

                                            <button
                                              type="button"
                                              aria-label={`Tambah ${eye} ${field}`}
                                              onClick={() =>
                                                changePower(
                                                  eye,
                                                  field,
                                                  0.25
                                                )
                                              }
                                              className="px-2 py-2 hover:bg-gray-100"
                                            >
                                              +
                                            </button>

                                          )}

                                        </div>
                                      </td>

                                    ))}

                                  </tr>

                                )
                              )}

                            </tbody>
                          </table>

                        </div>

                        <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">

                          <Info
                            size={16}
                            className="shrink-0"
                          />

                          AXIS wajib diisi jika nilai CYL
                          tidak nol (rentang 1°–180°).

                        </div>

                        {/* PD */}

                        <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">

                          <h3 className="font-bold">
                            Jarak Titik Pupil (PD)
                          </h3>

                          <p className="mb-5 mt-2 text-xs text-gray-500">
                            Masukkan jarak pupil sesuai hasil pemeriksaan.
                          </p>

                          {totalPdMode ? (

                            <label className="block">

                              <span className="mb-2 block text-sm font-semibold">
                                Total PD (mm)
                              </span>

                              <input
                                type="number"
                                step="0.5"
                                min="0"
                                value={pdTotal}
                                onChange={(event) =>
                                  setPdTotal(event.target.value)
                                }
                                placeholder="Contoh: 62"
                                className={inputClass}
                              />

                            </label>

                          ) : (

                            <div className="grid gap-4 sm:grid-cols-2">

                              <label>

                                <span className="mb-2 block text-sm font-semibold">
                                  PD Mata Kanan (mm)
                                </span>

                                <input
                                  type="number"
                                  min="0"
                                  step="0.5"
                                  value={pdRight}
                                  onChange={(event) =>
                                    setPdRight(event.target.value)
                                  }
                                  placeholder="Contoh: 31"
                                  className={inputClass}
                                />

                              </label>

                              <label>

                                <span className="mb-2 block text-sm font-semibold">
                                  PD Mata Kiri (mm)
                                </span>

                                <input
                                  type="number"
                                  min="0"
                                  step="0.5"
                                  value={pdLeft}
                                  onChange={(event) =>
                                    setPdLeft(event.target.value)
                                  }
                                  placeholder="Contoh: 31"
                                  className={inputClass}
                                />

                              </label>

                            </div>

                          )}

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">

                            <strong className="text-[#0F4C4A]">
                              Total PD: {totalPD.toFixed(1)} mm
                            </strong>

                            <label className="flex cursor-pointer items-center gap-2 text-xs">

                              <input
                                type="checkbox"
                                checked={totalPdMode}
                                onChange={(event) =>
                                  setTotalPdMode(event.target.checked)
                                }
                                className="accent-[#0F4C4A]"
                              />

                              Saya hanya tahu total PD

                            </label>

                          </div>

                        </div>

                      </>

                    ) : (

                      /* UPLOAD RESEP */

                      <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-8 text-center">

                        <Upload
                          size={40}
                          className="mx-auto mb-4 text-[#0F4C4A]"
                        />

                        <h3 className="font-bold">
                          Unggah Foto Kartu Resep
                        </h3>

                        <p className="my-3 text-xs text-gray-500">
                          JPG, PNG atau PDF. Maksimal 10 MB.
                        </p>

                        <label className="inline-block cursor-pointer rounded-xl border bg-white px-5 py-3 text-sm font-semibold">

                          Pilih Berkas

                          <input
                            type="file"
                            accept="image/jpeg,image/png,application/pdf"
                            className="hidden"
                            onChange={(event) => {
                              const selected =
                                event.target.files?.[0];

                              if (!selected) return;

                              if (
                                ![
                                  "image/jpeg",
                                  "image/png",
                                  "application/pdf",
                                ].includes(selected.type) ||
                                selected.size > 10 * 1024 * 1024
                              ) {
                                setFile(null);
                                setError(
                                  "Gunakan JPG, PNG atau PDF maksimal 10 MB."
                                );
                                event.target.value = "";
                                return;
                              }

                              setFile(selected);
                              setError("");
                              event.target.value = "";
                            }}
                          />

                        </label>

                        {file && (

                          <div className="mt-4 break-all rounded-lg bg-emerald-50 p-3 text-sm text-[#0F4C4A]">

                            ✓ {file.name}

                            <button
                              type="button"
                              onClick={() => setFile(null)}
                              className="ml-3 text-red-600 underline"
                            >
                              Hapus
                            </button>

                          </div>

                        )}

                      </div>

                    )}

                  </div>

                  {/* PILIHAN JENIS LENSA */}

                  <div className={cardClass}>

                    <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                      Lapisan &amp; Fitur Proteksi
                    </span>

                    <h2 className="mt-2 font-serif text-2xl font-bold">
                      2. Pilihan Jenis Lensa
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      Pilih jenis lensa sesuai kebutuhan Anda.
                    </p>

                    <div className="mt-6 grid gap-4 md:grid-cols-3">

                      {lensOptions.map((item) => (

                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={selectedLens === item.id}
                          onClick={() => setSelectedLens(item.id)}
                          className={`flex cursor-pointer flex-col rounded-2xl border p-5 text-left transition ${
                            selectedLens === item.id
                              ? "border-[#0F4C4A] bg-[#0F4C4A]/5 ring-1 ring-[#0F4C4A]"
                              : "border-gray-200 hover:border-[#0F4C4A]"
                          }`}
                        >

                          <div className="mb-4 flex items-center justify-between gap-2">

                            <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-bold">
                              {item.badge}
                            </span>

                            <span className="text-lg text-[#0F4C4A]">
                              {selectedLens === item.id
                                ? "●"
                                : "○"}
                            </span>

                          </div>

                          <h3 className="text-sm font-bold text-[#0F4C4A]">
                            {item.name}
                          </h3>

                          <p className="mb-5 mt-2 flex-1 text-xs leading-relaxed text-gray-500">
                            {item.description}
                          </p>

                          <div className="w-full border-t pt-4 font-bold text-[#0F4C4A]">
                            + {rupiah(item.price)}
                          </div>

                        </button>

                      ))}

                    </div>

                  </div>

                </>

              )}

              {/* ================================= */}
              {/* STEP 2 - PILIH FRAME */}
              {/* ================================= */}

              {step === 2 && (

                <div className={cardClass}>

                  <h2 className="font-serif text-2xl font-bold">
                    Frame Pilihan Anda
                  </h2>

                  <p className="mt-3 text-sm leading-relaxed text-gray-500">
                    Pilih frame yang ingin dipasangkan dengan
                    lensa resep ini, atau gunakan frame
                    milik Anda sendiri.
                  </p>

                  {/* TAB FRAME */}

                  <div className="my-6 flex w-fit flex-wrap gap-1 rounded-xl bg-gray-100 p-1">

                    <button
                      type="button"
                      onClick={() => {
                        setFrameMode("catalog");
                        setError("");
                      }}
                      className={`flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold transition ${
                        frameMode === "catalog"
                          ? "bg-white text-[#0F4C4A] shadow-sm"
                          : "text-gray-500"
                      }`}
                    >

                      <Glasses size={16} />

                      Gunakan Frame Katalog

                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFrameMode("own");
                        setError("");
                      }}
                      className={`flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold transition ${
                        frameMode === "own"
                          ? "bg-white text-[#0F4C4A] shadow-sm"
                          : "text-gray-500"
                      }`}
                    >

                      <Truck size={16} />

                      Punya Frame Sendiri (Kirim ke Toko)

                    </button>

                  </div>

                  {frameMode === "catalog" ? (

                    <>

                      {/* HEADER PILIH FRAME */}

                      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">

                        <div>

                          <div className="flex items-center gap-2">

                            <ShoppingBag
                              size={17}
                              className="text-[#0F4C4A]"
                            />

                            <h3 className="text-sm font-bold">
                              Pilih Frame dari Katalog
                            </h3>

                            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-[#0F4C4A]">
                              {frames.length} Frame
                            </span>

                          </div>

                          <p className="mt-2 text-xs text-gray-500">
                            Belum menemukan frame yang cocok?
                            Lihat koleksi frame lainnya.
                          </p>

                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setShowAllFrames((value) => !value)
                          }
                          className="flex items-center gap-2 rounded-xl border border-[#0F4C4A] px-4 py-3 text-xs font-semibold text-[#0F4C4A] hover:bg-emerald-50"
                        >

                          {showAllFrames
                            ? "Tampilkan Lebih Sedikit"
                            : "Cari & Tambah Frame dari Katalog"}

                          <ArrowRight size={14} />

                        </button>

                      </div>

                      {showAllFrames && (

                        <input
                          type="search"
                          aria-label="Cari frame"
                          value={search}
                          onChange={(event) =>
                            setSearch(event.target.value)
                          }
                          placeholder="Cari nama atau material frame..."
                          className={`${inputClass} mb-5`}
                        />

                      )}

                      {/* DAFTAR FRAME */}

                      <div className="space-y-3">

                        {visibleFrames.map((frame) => (

                          <button
                            key={frame.id}
                            type="button"
                            aria-pressed={
                              selectedFrameId === frame.id
                            }
                            onClick={() => {
                              setSelectedFrameId(frame.id);
                              setError("");
                            }}
                            className={`flex w-full cursor-pointer flex-wrap items-center gap-4 rounded-2xl border p-4 text-left transition sm:flex-nowrap ${
                              selectedFrameId === frame.id
                                ? "border-[#0F4C4A] bg-[#0F4C4A]/5 ring-1 ring-[#0F4C4A]"
                                : "border-gray-200 bg-white hover:border-[#0F4C4A]"
                            }`}
                          >

                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#0F4C4A]">

                              {selectedFrameId === frame.id && (
                                <span className="h-3 w-3 rounded-full bg-[#0F4C4A]" />
                              )}

                            </span>

                            <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-[#F4F6F6] p-2">

                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={frame.image}
                                alt={frame.name}
                                className="h-full w-full object-contain mix-blend-multiply"
                              />

                            </div>

                            <div className="min-w-0 flex-1">

                              <h3 className="font-serif text-base font-bold">
                                {frame.name}
                              </h3>

                              <p className="mt-1 text-xs text-gray-500">
                                {frame.size} · {frame.material}
                              </p>

                              <p className="mt-2 font-bold text-[#0F4C4A]">
                                {rupiah(frame.price)}
                              </p>

                            </div>

                            <span
                              className={`rounded-lg px-3 py-2 text-[11px] font-semibold ${
                                selectedFrameId === frame.id
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "border border-gray-200 bg-white text-gray-600"
                              }`}
                            >

                              {selectedFrameId === frame.id
                                ? "✓ Dipilih untuk resep ini"
                                : "Gunakan Frame Ini"}

                            </span>

                          </button>

                        ))}

                        {visibleFrames.length === 0 && (

                          <p className="rounded-xl bg-gray-50 p-5 text-center text-sm text-gray-500">
                            Frame tidak ditemukan.
                          </p>

                        )}

                      </div>

                      {/* DETAIL FRAME TERPILIH */}

                      {selectedFrame && (

                        <div className="mt-7 grid gap-6 rounded-2xl border border-gray-200 bg-gray-50 p-5 md:grid-cols-2">

                          <div className="flex flex-col items-center justify-center rounded-xl bg-white p-5">

                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={selectedFrame.image}
                              alt={selectedFrame.name}
                              className="h-48 w-full object-contain mix-blend-multiply"
                            />

                            <p className="mt-4 text-center text-[11px] text-gray-500">
                              Kode Frame: {selectedFrame.id}
                            </p>

                          </div>

                          <div>

                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
                              FRAME TERPILIH
                            </span>

                            <h3 className="mt-3 font-serif text-2xl font-bold">
                              {selectedFrame.name}
                            </h3>

                            <p className="mt-2 font-serif text-2xl font-bold text-[#0F4C4A]">
                              {rupiah(selectedFrame.price)}
                            </p>

                            <p className="mt-3 text-xs leading-relaxed text-gray-500">
                              {selectedFrame.description}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">

                              <span className="rounded-lg bg-white px-3 py-2 text-xs">
                                Cocok:{" "}
                                {selectedFrame.faceShapes.join(", ")}
                              </span>

                              <span className="rounded-lg bg-white px-3 py-2 text-xs">
                                Warna:{" "}
                                {selectedFrame.color || "—"}
                              </span>

                            </div>

                            <div className="mt-5 grid grid-cols-3 gap-2">

                              {[
                                [
                                  "Lebar Lensa",
                                  frameDimensions[0],
                                ],
                                [
                                  "Jembatan",
                                  frameDimensions[1],
                                ],
                                [
                                  "Panjang Tangkai",
                                  frameDimensions[2],
                                ],
                              ].map(([label, value]) => (

                                <div
                                  key={label}
                                  className="rounded-lg border border-gray-100 bg-white p-3 text-center"
                                >

                                  <p className="text-[10px] uppercase text-gray-500">
                                    {label}
                                  </p>

                                  <p className="mt-2 text-sm font-bold text-[#0F4C4A]">
                                    {value
                                      ? `${value} mm`
                                      : "—"}
                                  </p>

                                </div>

                              ))}

                            </div>

                            <p className="mt-4 text-xs leading-relaxed text-gray-500">
                              Kesesuaian frame dan resep akan
                              diperiksa oleh tenaga optik
                              sebelum perakitan.
                            </p>

                          </div>

                        </div>

                      )}

                    </>

                  ) : (

                    /* FRAME MILIK SENDIRI */

                    <div className="space-y-5">

                      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                        <Truck
                          size={24}
                          className="shrink-0 text-[#0F4C4A]"
                        />

                        <div>

                          <h3 className="font-bold text-[#0F4C4A]">
                            Kirim Frame Anda ke Toko
                          </h3>

                          <p className="mt-2 text-xs leading-relaxed text-gray-600">
                            Frame perlu diperiksa oleh optik
                            sebelum lensa dipotong dan dipasang.
                            Informasi pengiriman akan dikonfirmasi
                            setelah pemesanan.
                          </p>

                        </div>

                      </div>

                      <label className="block">

                        <span className="mb-2 block text-sm font-semibold">
                          Nama / Model Frame
                        </span>

                        <input
                          value={ownFrameName}
                          onChange={(event) =>
                            setOwnFrameName(event.target.value)
                          }
                          placeholder="Masukkan nama atau model frame"
                          className={inputClass}
                        />

                      </label>

                      <label className="block">

                        <span className="mb-2 block text-sm font-semibold">
                          Ukuran Frame
                        </span>

                        <input
                          value={ownFrameSize}
                          onChange={(event) =>
                            setOwnFrameSize(event.target.value)
                          }
                          placeholder="Contoh: 52-18-145"
                          className={inputClass}
                        />

                      </label>

                      <label className="block">

                        <span className="mb-2 block text-sm font-semibold">
                          Jenis Frame
                        </span>

                        <select
                          value={ownFrameType}
                          onChange={(event) =>
                            setOwnFrameType(event.target.value)
                          }
                          className={inputClass}
                        >
                          <option>Full Rim</option>
                          <option>Semi-Rimless</option>
                          <option>Rimless</option>
                        </select>

                      </label>

                    </div>

                  )}

                  <label className="mt-6 block">

                    <span className="mb-2 block text-sm font-semibold">
                      Catatan Perakitan (Opsional)
                    </span>

                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(event) =>
                        setNotes(event.target.value)
                      }
                      placeholder="Tambahkan catatan untuk tenaga optik..."
                      className={inputClass}
                    />

                  </label>

                </div>

              )}

              {/* ================================= */}
              {/* STEP 3 - RINGKASAN */}
              {/* ================================= */}

              {step === 3 && (

                <>

                  <div className={cardClass}>

                    <h2 className="font-serif text-2xl font-bold">
                      Ringkasan Pesanan Paket
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                      Periksa kembali frame, lensa, dan resep mata Anda.
                    </p>

                    {/* FRAME */}

                    <div className="mb-4 mt-7 flex items-center justify-between">

                      <h3 className="font-bold text-[#0F4C4A]">
                        Frame Pilihan
                      </h3>

                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="text-xs font-semibold text-[#0F4C4A] underline"
                      >
                        Ubah Frame
                      </button>

                    </div>

                    {frameMode === "catalog" && selectedFrame ? (

                      <div className="flex flex-wrap items-center gap-5 rounded-xl border border-gray-200 bg-gray-50 p-4">

                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={selectedFrame.image}
                          alt={selectedFrame.name}
                          className="h-24 w-32 rounded-lg object-contain mix-blend-multiply"
                        />

                        <div className="flex-1">

                          <h3 className="font-bold">
                            {selectedFrame.name}
                          </h3>

                          <p className="mt-2 text-xs text-gray-500">
                            {selectedFrame.material} ·{" "}
                            {selectedFrame.size}
                          </p>

                          <p className="mt-2 font-bold text-[#0F4C4A]">
                            {rupiah(selectedFrame.price)}
                          </p>

                        </div>

                      </div>

                    ) : (

                      <div className="rounded-xl bg-gray-50 p-5 text-sm">

                        <h3 className="font-bold">
                          {ownFrameName}
                        </h3>

                        <p className="mt-2 text-gray-500">
                          {ownFrameSize} · {ownFrameType}
                        </p>

                        <p className="mt-2 text-[#0F4C4A]">
                          Frame milik sendiri
                        </p>

                      </div>

                    )}

                    {/* LENSA */}

                    <div className="my-6 border-t" />

                    <h3 className="mb-4 font-bold text-[#0F4C4A]">
                      Jenis Lensa
                    </h3>

                    <div className="flex justify-between gap-4 rounded-xl bg-gray-50 p-4 text-sm">

                      <span>{lens.name}</span>

                      <strong className="shrink-0 text-[#0F4C4A]">
                        {rupiah(lens.price)}
                      </strong>

                    </div>

                    {/* RESEP */}

                    <div className="my-6 border-t" />

                    <div className="mb-4 flex items-center justify-between">

                      <h3 className="font-bold text-[#0F4C4A]">
                        Parameter Resep Mata
                      </h3>

                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="text-xs font-semibold text-[#0F4C4A] underline"
                      >
                        Ubah Resep
                      </button>

                    </div>

                    {mode === "manual" ? (

                      <>

                        <div className="overflow-x-auto">

                          <table className="w-full text-center text-sm">

                            <thead className="bg-gray-50 text-xs text-gray-500">

                              <tr>

                                <th className="p-3">MATA</th>

                                {fields.map((field) => (
                                  <th
                                    key={field}
                                    className="p-3 uppercase"
                                  >
                                    {field}
                                  </th>
                                ))}

                              </tr>

                            </thead>

                            <tbody>

                              {(["od", "os"] as Eye[]).map(
                                (eye) => (

                                  <tr
                                    key={eye}
                                    className="border-b"
                                  >

                                    <td className="p-3 font-bold">
                                      {eye.toUpperCase()}
                                    </td>

                                    {fields.map((field) => (

                                      <td
                                        key={field}
                                        className="p-3"
                                      >
                                        {prescription[eye][field] || "—"}
                                      </td>

                                    ))}

                                  </tr>

                                )
                              )}

                            </tbody>

                          </table>

                        </div>

                        <div className="mt-4 space-y-2 text-sm">

                          {!totalPdMode && (
                            <p>
                              PD Kanan: {pdRight} mm ·
                              PD Kiri: {pdLeft} mm
                            </p>
                          )}

                          <p>
                            Total PD:{" "}
                            <strong>{totalPD} mm</strong>
                          </p>

                        </div>

                      </>

                    ) : (

                      <div className="break-all rounded-xl bg-gray-50 p-4 text-sm">
                        Berkas resep: {file?.name}
                      </div>

                    )}

                    <div className="my-6 border-t" />

                    <h3 className="font-bold text-[#0F4C4A]">
                      Catatan Perakitan
                    </h3>

                    <p className="mt-3 whitespace-pre-wrap text-sm text-gray-500">
                      {notes || "Tidak ada catatan tambahan."}
                    </p>

                  </div>

                  {/* KONFIRMASI */}

                  <div className={cardClass}>

                    <h3 className="mb-4 font-serif text-xl font-bold">
                      Konfirmasi Pemesanan
                    </h3>

                    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4">

                      <input
                        type="checkbox"
                        checked={consent}
                        onChange={(event) =>
                          setConsent(event.target.checked)
                        }
                        className="mt-1 accent-[#0F4C4A]"
                      />

                      <span className="text-sm leading-relaxed text-gray-600">
                        Saya telah memeriksa data resep,
                        pilihan frame, dan jenis lensa.
                        Saya memahami bahwa resep dan
                        kesesuaian frame harus diverifikasi
                        oleh tenaga optik sebelum perakitan.
                      </span>

                    </label>

                  </div>

                </>

              )}

              {/* ERROR MESSAGE */}

              {error && (

                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>

              )}

              {/* NAVIGATION BUTTON */}

              <div className="flex flex-col-reverse justify-between gap-4 sm:flex-row">

                {step === 1 ? (

                  <Link
                    href="/lensa"
                    className={secondaryButton}
                  >

                    <ArrowLeft size={16} />

                    Kembali

                  </Link>

                ) : (

                  <button
                    type="button"
                    onClick={() => goToStep(step - 1)}
                    className={secondaryButton}
                  >

                    <ArrowLeft size={16} />

                    {step === 2
                      ? "Kembali ke Isi Resep"
                      : "Kembali ke Pilih Frame"}

                  </button>

                )}

                <button
                  type="button"
                  onClick={
                    step === 3 ? finishOrder : nextStep
                  }
                  className={primaryButton}
                >

                  {step === 1
                    ? "Lanjut ke Pilih Frame"
                    : step === 2
                    ? "Lanjut ke Ringkasan & Pembayaran"
                    : "Konfirmasi Ringkasan"}

                  <ArrowRight size={16} />

                </button>

              </div>

            </section>

          </div>

        )}

      </div>
    </main>
  );
}
