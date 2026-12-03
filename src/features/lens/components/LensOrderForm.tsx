"use client";

import { useState } from "react";
import Link from "next/link";

const lensOptions = [
    {
        id: "single_vision",
        name: "Single Vision Standar",
        badge: "DASAR",
        description: "Lensa satu fokus untuk kebutuhan penglihatan harian.",
        price: 0,
    },
    {
        id: "blue_light",
        name: "Anti-Radiasi Blue Light",
        badge: "REKOMENDASI",
        description: "Lensa dengan filter cahaya biru untuk aktivitas digital.",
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
        title: "Ukuran Frame Tujuan",
        subtitle: "Kalibrasi blank lensa",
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

const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-3 text-sm outline-none focus:border-[#0F4C4A]";

const cardClass =
    "rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7";

const primaryButton =
    "rounded-xl bg-[#0F4C4A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0a3433]";

const secondaryButton =
    "rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50";

function rupiah(value: number) {
    return "Rp " + value.toLocaleString("id-ID");
}

export default function LensOrderForm() {
    const [step, setStep] = useState(1);
    const [mode, setMode] = useState<"manual" | "upload">("manual");

    const [prescription, setPrescription] = useState({
        od: { ...emptyPrescription },
        os: { ...emptyPrescription },
    });

    const [file, setFile] = useState<File | null>(null);

    const [totalPdMode, setTotalPdMode] = useState(false);
    const [pdRight, setPdRight] = useState("");
    const [pdLeft, setPdLeft] = useState("");
    const [pdTotal, setPdTotal] = useState("");

    const [selectedLens, setSelectedLens] = useState("blue_light");

    const [frameWidth, setFrameWidth] = useState("");
    const [bridgeWidth, setBridgeWidth] = useState("");
    const [frameHeight, setFrameHeight] = useState("");
    const [frameType, setFrameType] = useState("Full Rim");

    const [notes, setNotes] = useState("");
    const [consent, setConsent] = useState(false);
    const [error, setError] = useState("");
    const [finished, setFinished] = useState(false);

    const lens =
        lensOptions.find((item) => item.id === selectedLens) ??
        lensOptions[0];

    const totalPD = totalPdMode
        ? Number(pdTotal)
        : Number(pdRight) + Number(pdLeft);

    const diameter =
        !frameWidth
            ? null
            : Number(frameWidth) > 56
                ? 75
                : Number(frameWidth) <= 48
                    ? 65
                    : 70;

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
        const current = Number(prescription[eye][field]) || 0;
        const next = current + amount;

        updatePrescription(
            eye,
            field,
            (next > 0 ? "+" : "") + next.toFixed(2)
        );
    }

    function goToStep(next: number) {
        setError("");
        setStep(next);
        window.scrollTo({ top: 0, behavior: "smooth" });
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
                Number(data.cyl) !== 0 &&
                (!data.axis ||
                    !Number.isInteger(Number(data.axis)) ||
                    Number(data.axis) < 1 ||
                    Number(data.axis) > 180)
            ) {
                setError("AXIS wajib diisi antara 1–180 jika CYL tidak nol.");
                return false;
            }
        }

        if (
            totalPdMode
                ? !pdTotal || Number(pdTotal) <= 0
                : !pdRight ||
                !pdLeft ||
                Number(pdRight) <= 0 ||
                Number(pdLeft) <= 0
        ) {
            setError("Masukkan nilai PD sesuai hasil pemeriksaan.");
            return false;
        }

        return true;
    }

    function nextStep() {
        setError("");

        if (step === 1) {
            if (!validatePrescription()) return;
        }

        if (step === 2) {
            if (
                !frameWidth ||
                !bridgeWidth ||
                !frameHeight ||
                Number(frameWidth) <= 0 ||
                Number(bridgeWidth) <= 0 ||
                Number(frameHeight) <= 0
            ) {
                setError("Lengkapi seluruh ukuran frame terlebih dahulu.");
                return;
            }
        }

        goToStep(step + 1);
    }

    function finishOrder() {
        if (!consent) {
            setError("Setujui ketentuan pemesanan terlebih dahulu.");
            return;
        }

        setError("");
        setFinished(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    return (
        <main className="min-h-screen bg-[#F8F9FA] text-gray-900">
            <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8">

                {/* BREADCRUMB */}
                <nav className="mb-4 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                    <Link href="/" className="hover:text-[#0F4C4A]">
                        Beranda
                    </Link>
                    <span>/</span>
                    <Link href="/lensa" className="hover:text-[#0F4C4A]">
                        Lensa
                    </Link>
                    <span>/</span>
                    <span className="font-semibold text-[#0F4C4A]">
                        Pesan Lensa Saja
                    </span>
                </nav>

                <h1 className="font-serif text-3xl font-medium md:text-4xl">
                    Pesan Lensa Kacamata
                </h1>

                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-gray-500">
                    Lensa dibuat sesuai resep dan dikirim dalam bentuk
                    bulat utuh, siap dipotong dan dipasang pada frame
                    Anda di optik terdekat.
                </p>

                {/* STEPPER */}
                <div className="my-8 grid gap-2 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm md:grid-cols-3">
                    {steps.map((item, index) => (
                        <button
                            key={item.title}
                            type="button"
                            disabled={index + 1 > step || finished}
                            onClick={() => goToStep(index + 1)}
                            className={`flex items-center gap-3 rounded-xl border p-4 text-left ${step === index + 1
                                    ? "border-[#0F4C4A]/30 bg-[#0F4C4A]/5"
                                    : "border-transparent"
                                }`}
                        >
                            <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step >= index + 1
                                        ? "bg-[#0F4C4A] text-white"
                                        : "bg-gray-100 text-gray-400"
                                    }`}
                            >
                                {step > index + 1 ? "✓" : index + 1}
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
                    <div className={`${cardClass} py-16 text-center`}>
                        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-[#0F4C4A]">
                            ✓
                        </div>

                        <h2 className="font-serif text-3xl font-bold text-[#0F4C4A]">
                            Ringkasan Pesanan Siap
                        </h2>

                        <p className="mx-auto mt-3 max-w-md text-gray-500">
                            Data pemesanan telah dilengkapi. Pengiriman
                            resep ke laboratorium dan pembayaran belum
                            terhubung ke server.
                        </p>

                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <button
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
                        <aside className="order-2 space-y-6 lg:order-1 lg:col-span-4 lg:sticky lg:top-24">

                            <div className={cardClass}>
                                <div className="flex items-center justify-between border-b pb-4">
                                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
                                        Spesifikasi Lab
                                    </span>

                                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                        Uncut Lens
                                    </span>
                                </div>

                                <div className="my-5 rounded-xl bg-[#F4F6F6] p-5">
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
                                            opacity=".25"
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
                                            d="M24 100H176 M100 24V176"
                                            stroke="currentColor"
                                            opacity=".3"
                                        />
                                        <circle
                                            cx="100"
                                            cy="100"
                                            r="4"
                                            fill="currentColor"
                                        />
                                        <rect
                                            x="48"
                                            y="122"
                                            width="104"
                                            height="22"
                                            rx="11"
                                            fill="white"
                                        />
                                        <text
                                            x="100"
                                            y="137"
                                            textAnchor="middle"
                                            fontSize="10"
                                            fontWeight="bold"
                                            fill="#0F4C4A"
                                        >
                                            {diameter ? `Ø ${diameter} MM` : "UNCUT LENS"}
                                        </text>
                                    </svg>

                                    <p className="mt-3 text-center text-xs text-gray-500">
                                        Uncut Finished Lens
                                    </p>
                                </div>

                                <div className="space-y-3 text-sm text-gray-600">
                                    {[
                                        "Lensa dibuat sesuai resep mata.",
                                        "Dikirim dalam bentuk bulat utuh.",
                                        "Resep dan ukuran diverifikasi oleh optik.",
                                    ].map((text) => (
                                        <div key={text} className="flex gap-3">
                                            <span className="font-bold text-[#0F4C4A]">
                                                ✓
                                            </span>
                                            <span>{text}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* RINGKASAN HARGA */}
                            <div className={cardClass}>
                                <h3 className="mb-5 border-b pb-4 font-serif text-xl font-bold">
                                    Ringkasan Biaya Lensa
                                </h3>

                                <div className="space-y-4 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span>{lens.name}</span>
                                        <strong className="shrink-0">
                                            {rupiah(lens.price)}
                                        </strong>
                                    </div>

                                    <div className="flex justify-between text-gray-500">
                                        <span>Kalibrasi Lab</span>
                                        <span className="text-emerald-700">
                                            Gratis
                                        </span>
                                    </div>

                                    <div className="flex justify-between text-gray-500">
                                        <span>Packing Lensa</span>
                                        <span className="text-emerald-700">
                                            Gratis
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-5 flex items-center justify-between border-t pt-5">
                                    <span className="text-xs font-semibold uppercase text-gray-500">
                                        Estimasi Total
                                    </span>
                                    <strong className="font-serif text-2xl text-[#0F4C4A]">
                                        {rupiah(lens.price)}
                                    </strong>
                                </div>

                                <p className="mt-3 text-xs text-gray-400">
                                    Harga simulasi desain, belum termasuk ongkir
                                    dan harga dasar jika berlaku.
                                </p>
                            </div>
                        </aside>

                        {/* MAIN FORM */}
                        <section className="order-1 space-y-6 lg:order-2 lg:col-span-8">

                            {/* STEP 1 */}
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
                                                    className={`rounded-lg px-4 py-2 text-xs font-semibold ${mode === "manual"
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
                                                    className={`rounded-lg px-4 py-2 text-xs font-semibold ${mode === "upload"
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
                                                            {(["od", "os"] as Eye[]).map((eye) => (
                                                                <tr
                                                                    key={eye}
                                                                    className="border-b border-gray-100"
                                                                >
                                                                    <td className="p-3 font-semibold">
                                                                        <span className="mr-2 rounded-full bg-emerald-100 px-2 py-1 text-xs text-[#0F4C4A]">
                                                                            {eye === "od" ? "R" : "L"}
                                                                        </span>
                                                                        {eye === "od"
                                                                            ? "OD (Kanan)"
                                                                            : "OS (Kiri)"}
                                                                    </td>

                                                                    {fields.map((field) => (
                                                                        <td key={field} className="p-2">
                                                                            <div className="flex items-center justify-center rounded-lg border border-gray-200">

                                                                                {field !== "axis" && (
                                                                                    <button
                                                                                        type="button"
                                                                                        aria-label={`Kurangi ${eye} ${field}`}
                                                                                        onClick={() =>
                                                                                            changePower(eye, field, -0.25)
                                                                                        }
                                                                                        className="px-2 py-2 hover:bg-gray-100"
                                                                                    >
                                                                                        −
                                                                                    </button>
                                                                                )}

                                                                                <input
                                                                                    aria-label={`${eye} ${field}`}
                                                                                    type={field === "axis" ? "number" : "text"}
                                                                                    inputMode={field === "axis" ? "numeric" : "decimal"}
                                                                                    min={field === "axis" ? 1 : undefined}
                                                                                    max={field === "axis" ? 180 : undefined}
                                                                                    value={prescription[eye][field]}
                                                                                    placeholder={field === "axis" ? "°" : "0.00"}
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
                                                                                            changePower(eye, field, 0.25)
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
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                                                    AXIS wajib diisi jika nilai CYL tidak nol
                                                    (rentang 1°–180°).
                                                </div>

                                                {/* PD */}
                                                <div className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
                                                    <h3 className="font-bold">
                                                        Jarak Titik Pupil (PD)
                                                    </h3>

                                                    <p className="mb-5 mt-1 text-xs text-gray-500">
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
                                                                    step="0.5"
                                                                    min="0"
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
                                                                    step="0.5"
                                                                    min="0"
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
                                                        <span className="font-semibold text-[#0F4C4A]">
                                                            Total PD: {totalPD.toFixed(1)} mm
                                                        </span>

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
                                            <div className="rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-8 text-center">
                                                <div className="mb-3 text-4xl text-[#0F4C4A]">
                                                    ↑
                                                </div>

                                                <h3 className="font-bold">
                                                    Unggah Foto Kartu Resep
                                                </h3>

                                                <p className="my-3 text-xs text-gray-500">
                                                    Format JPG, PNG atau PDF. Maksimal 10 MB.
                                                </p>

                                                <label className="inline-block cursor-pointer rounded-lg border bg-white px-5 py-3 text-sm font-semibold">
                                                    Pilih Berkas
                                                    <input
                                                        type="file"
                                                        accept="image/jpeg,image/png,application/pdf"
                                                        className="hidden"
                                                        onChange={(event) => {
                                                            const selected = event.target.files?.[0];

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
                                                        }}
                                                    />
                                                </label>

                                                {file && (
                                                    <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-[#0F4C4A]">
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

                                    {/* PILIHAN LENSA */}
                                    <div className={cardClass}>
                                        <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                                            Lapisan & Fitur Proteksi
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
                                                    type="button"
                                                    key={item.id}
                                                    aria-pressed={selectedLens === item.id}
                                                    onClick={() => setSelectedLens(item.id)}
                                                    className={`flex flex-col rounded-2xl border p-5 text-left transition ${selectedLens === item.id
                                                            ? "border-[#0F4C4A] bg-[#0F4C4A]/5 ring-1 ring-[#0F4C4A]"
                                                            : "border-gray-200 hover:border-[#0F4C4A]"
                                                        }`}
                                                >
                                                    <div className="mb-4 flex items-center justify-between gap-2">
                                                        <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-bold">
                                                            {item.badge}
                                                        </span>

                                                        <span className="text-lg text-[#0F4C4A]">
                                                            {selectedLens === item.id ? "●" : "○"}
                                                        </span>
                                                    </div>

                                                    <h3 className="text-sm font-bold text-[#0F4C4A]">
                                                        {item.name}
                                                    </h3>

                                                    <p className="mb-5 mt-2 flex-1 text-xs leading-relaxed text-gray-500">
                                                        {item.description}
                                                    </p>

                                                    <div className="w-full border-t pt-4 font-bold text-[#0F4C4A]">
                                                        {rupiah(item.price)}
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* STEP 2 */}
                            {step === 2 && (
                                <div className={cardClass}>
                                    <h2 className="font-serif text-2xl font-bold">
                                        Ukuran Frame Tujuan
                                    </h2>

                                    <p className="mt-2 text-sm text-gray-500">
                                        Masukkan dimensi frame kacamata yang Anda miliki.
                                    </p>

                                    {/* DIAGRAM FRAME */}
                                    <div className="my-6 grid items-center gap-5 rounded-xl border border-gray-200 bg-gray-50 p-5 md:grid-cols-2">
                                        <svg
                                            viewBox="0 0 280 140"
                                            fill="none"
                                            className="w-full text-[#0F4C4A]"
                                        >
                                            <rect
                                                x="20"
                                                y="35"
                                                width="95"
                                                height="65"
                                                rx="20"
                                                stroke="currentColor"
                                                strokeWidth="3"
                                            />
                                            <rect
                                                x="165"
                                                y="35"
                                                width="95"
                                                height="65"
                                                rx="20"
                                                stroke="currentColor"
                                                strokeWidth="3"
                                            />
                                            <path
                                                d="M115 53 Q140 35 165 53"
                                                stroke="currentColor"
                                                strokeWidth="3"
                                            />
                                            <path
                                                d="M20 115H115 M20 110V120 M115 110V120"
                                                stroke="#904d00"
                                            />
                                            <path
                                                d="M115 20H165 M115 15V25 M165 15V25"
                                                stroke="currentColor"
                                            />
                                            <text
                                                x="67"
                                                y="133"
                                                textAnchor="middle"
                                                fill="#904d00"
                                                fontSize="11"
                                            >
                                                A: Lebar Lensa
                                            </text>
                                            <text
                                                x="140"
                                                y="12"
                                                textAnchor="middle"
                                                fill="currentColor"
                                                fontSize="10"
                                            >
                                                DBL
                                            </text>
                                        </svg>

                                        <div className="rounded-xl border bg-white p-4">
                                            <h3 className="text-sm font-bold">
                                                Panduan Kode Frame
                                            </h3>

                                            <p className="my-3 text-xs text-gray-500">
                                                Lihat angka di bagian dalam gagang kacamata.
                                            </p>

                                            <div className="rounded-lg bg-amber-50 p-3 text-center font-mono font-bold text-[#0F4C4A]">
                                                52 □ 18 – 145
                                            </div>

                                            <p className="mt-3 text-xs text-gray-500">
                                                Lebar lensa – jembatan hidung – panjang tangkai.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        {[
                                            {
                                                label: "Lebar Lensa (A)",
                                                value: frameWidth,
                                                setter: setFrameWidth,
                                                placeholder: "52",
                                            },
                                            {
                                                label: "Jembatan Hidung (DBL)",
                                                value: bridgeWidth,
                                                setter: setBridgeWidth,
                                                placeholder: "18",
                                            },
                                            {
                                                label: "Tinggi Vertikal (B)",
                                                value: frameHeight,
                                                setter: setFrameHeight,
                                                placeholder: "38",
                                            },
                                        ].map((item) => (
                                            <label key={item.label}>
                                                <span className="mb-2 block text-xs font-semibold">
                                                    {item.label} (mm)
                                                </span>

                                                <input
                                                    type="number"
                                                    min="1"
                                                    step="0.5"
                                                    value={item.value}
                                                    placeholder={item.placeholder}
                                                    onChange={(event) =>
                                                        item.setter(event.target.value)
                                                    }
                                                    className={inputClass}
                                                />
                                            </label>
                                        ))}

                                        <label>
                                            <span className="mb-2 block text-xs font-semibold">
                                                Bentuk Frame
                                            </span>

                                            <select
                                                value={frameType}
                                                onChange={(event) =>
                                                    setFrameType(event.target.value)
                                                }
                                                className={inputClass}
                                            >
                                                <option>Full Rim</option>
                                                <option>Semi-Rimless</option>
                                                <option>Rimless</option>
                                            </select>
                                        </label>
                                    </div>

                                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
                                        <p className="font-bold text-[#0F4C4A]">
                                            Estimasi Diameter Blank:{" "}
                                            {diameter ? `${diameter} mm` : "—"}
                                        </p>

                                        <p className="mt-2 text-xs text-gray-600">
                                            Estimasi simulasi berdasarkan lebar frame.
                                            Diameter sebenarnya harus diverifikasi oleh optik.
                                        </p>
                                    </div>

                                    <label className="mt-6 block">
                                        <span className="mb-2 block text-sm font-semibold">
                                            Catatan Laboratorium (Opsional)
                                        </span>

                                        <textarea
                                            rows={4}
                                            value={notes}
                                            onChange={(event) => setNotes(event.target.value)}
                                            placeholder="Tambahkan catatan mengenai frame atau resep..."
                                            className={inputClass}
                                        />
                                    </label>
                                </div>
                            )}

                            {/* STEP 3 */}
                            {step === 3 && (
                                <>
                                    <div className={cardClass}>
                                        <h2 className="font-serif text-2xl font-bold">
                                            Ringkasan Pesanan
                                        </h2>

                                        <p className="mt-2 text-sm text-gray-500">
                                            Periksa kembali seluruh data sebelum melanjutkan.
                                        </p>

                                        <div className="mb-4 mt-6 flex items-center justify-between">
                                            <h3 className="font-bold text-[#0F4C4A]">
                                                Resep Mata
                                            </h3>

                                            <button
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
                                                            {(["od", "os"] as Eye[]).map((eye) => (
                                                                <tr key={eye} className="border-b">
                                                                    <td className="p-3 font-bold">
                                                                        {eye.toUpperCase()}
                                                                    </td>

                                                                    {fields.map((field) => (
                                                                        <td key={field} className="p-3">
                                                                            {prescription[eye][field] || "—"}
                                                                        </td>
                                                                    ))}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <p className="mt-4 text-sm">
                                                    Total PD: <strong>{totalPD} mm</strong>
                                                </p>
                                            </>
                                        ) : (
                                            <div className="rounded-lg bg-gray-50 p-4 text-sm">
                                                Berkas resep: {file?.name}
                                            </div>
                                        )}

                                        <div className="my-6 border-t" />

                                        <h3 className="mb-4 font-bold text-[#0F4C4A]">
                                            Spesifikasi Lensa & Frame
                                        </h3>

                                        <div className="space-y-3 text-sm">
                                            {[
                                                ["Jenis Lensa", lens.name],
                                                ["Lebar Lensa", `${frameWidth} mm`],
                                                ["Jembatan Hidung", `${bridgeWidth} mm`],
                                                ["Tinggi Frame", `${frameHeight} mm`],
                                                ["Bentuk Frame", frameType],
                                                ["Estimasi Diameter", `${diameter} mm`],
                                                ["Catatan", notes || "Tidak ada"],
                                            ].map(([label, value]) => (
                                                <div
                                                    key={label}
                                                    className="flex justify-between gap-4 border-b border-gray-100 pb-3"
                                                >
                                                    <span className="text-gray-500">
                                                        {label}
                                                    </span>
                                                    <span className="text-right font-semibold">
                                                        {value}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        <button
                                            onClick={() => goToStep(2)}
                                            className="mt-4 text-xs font-semibold text-[#0F4C4A] underline"
                                        >
                                            Ubah Ukuran Frame
                                        </button>
                                    </div>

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
                                                Saya telah memeriksa data resep dan memahami
                                                bahwa lensa dikirim dalam bentuk bulat utuh
                                                serta memerlukan verifikasi dan pemasangan
                                                oleh tenaga optik.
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

                            {/* NAVIGATION */}
                            <div className="flex flex-col-reverse justify-between gap-4 sm:flex-row">
                                {step === 1 ? (
                                    <Link href="/lensa" className={secondaryButton}>
                                        ← Kembali
                                    </Link>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => goToStep(step - 1)}
                                        className={secondaryButton}
                                    >
                                        ← {step === 2 ? "Kembali ke Isi Resep" : "Kembali"}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={step === 3 ? finishOrder : nextStep}
                                    className={primaryButton}
                                >
                                    {step === 1
                                        ? "Lanjut ke Ukuran Frame"
                                        : step === 2
                                            ? "Lanjut ke Ringkasan & Pembayaran"
                                            : "Konfirmasi Ringkasan"} →
                                </button>
                            </div>
                        </section>
                    </div>
                )}
            </div>
        </main>
    );
}