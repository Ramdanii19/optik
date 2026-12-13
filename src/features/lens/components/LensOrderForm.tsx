"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getCurrentUser, logoutUser, subscribeToAuthChanges } from "@/services/userService";
import { fetchLenses } from "@/features/lens/services/lensService";
import { validatePrescriptionAndPd } from "@/features/lens/utils/validateOrderInput";
import PrescriptionTable, {
    emptyPrescription,
    prescriptionFields as fields,
    type Eye,
    type PrescriptionField,
    type PrescriptionValues,
} from "@/features/lens/components/PrescriptionTable";
import OrderStepper from "@/features/lens/components/OrderStepper";
import PupilDistanceFields from "@/features/lens/components/PupilDistanceFields";
import {
    lensOnlyOptions as defaultLensOptions,
    lensOnlySteps as steps,
} from "@/features/lens/data/orderForms";
import {
    createOrder,
    OrderApiError,
    toFrameType,
    toOptionalNumber,
    toPrescriptionPayload,
    type CreatedOrder,
} from "@/features/orders/services/orderService";
import {
    readPrescription,
    type PrescriptionOcrResult,
} from "@/features/lens/services/prescriptionService";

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
    const router = useRouter();
    const currentUser = useSyncExternalStore(
        subscribeToAuthChanges,
        getCurrentUser,
        () => null
    );
    const [lensOptions, setLensOptions] = useState(defaultLensOptions);
    const [step, setStep] = useState(1);
    const [mode, setMode] = useState<"manual" | "upload">("manual");

    const [prescription, setPrescription] = useState<PrescriptionValues>({
        od: { ...emptyPrescription },
        os: { ...emptyPrescription },
    });

    const [file, setFile] = useState<File | null>(null);
    const [ocrResult, setOcrResult] = useState<PrescriptionOcrResult | null>(null);
    const [isOcrLoading, setIsOcrLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);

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
    const [noteFile, setNoteFile] = useState<File | null>(null);
    const [notePreview, setNotePreview] = useState("");
    const [noteError, setNoteError] = useState("");

    useEffect(() => {
        if (!noteFile) {
            setNotePreview("");
            return;
        }
        const url = URL.createObjectURL(noteFile);
        setNotePreview(url);
        return () => URL.revokeObjectURL(url);
    }, [noteFile]);

    function selectNoteFile(selected?: File) {
        if (!selected) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type) ||
            selected.size === 0 || selected.size > 5 * 1024 * 1024) {
            setNoteError("Gunakan JPG, PNG, atau WEBP maksimal 5 MB.");
            return;
        }
        setNoteError("");
        setNoteFile(selected);
    }

    function removeNoteFile() {
        setNoteFile(null);
        setNoteError("");
        setError("");
    }
    const [consent, setConsent] = useState(false);
    const [error, setError] = useState("");
    const [finished, setFinished] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        fetchLenses(controller.signal)
            .then((items) => {
                if (items.length > 0) {
                    setLensOptions(items);
                }
            })
            .catch(() => {});
        return () => controller.abort();
    }, []);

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
        field: PrescriptionField,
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
        field: PrescriptionField,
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
            if (!ocrResult) {
                setError("Analisis foto resep terlebih dahulu.");
                return false;
            }
            if (!ocrResult.isPrescription) {
                setError("Foto tidak terbaca sebagai resep kacamata. Silakan unggah foto lain atau isi resep manual.");
                return false;
            }
        }

        const validationError = validatePrescriptionAndPd({
            prescription,
            totalPdMode,
            pdRight,
            pdLeft,
            pdTotal,
        });
        if (validationError) {
            setError(validationError);
            return false;
        }

        return true;
    }

    async function nextStep() {
        setError("");

        if (step === 1) {
            if (mode === "upload" && file && !ocrResult) {
                setIsOcrLoading(true);
                try {
                    const result = await readPrescription(file);
                    setOcrResult(result);
                    setPrescription(result.form);
                    if (result.pd.total !== null) {
                        setTotalPdMode(true);
                        setPdTotal(String(result.pd.total));
                        setPdRight("");
                        setPdLeft("");
                    } else {
                        setTotalPdMode(false);
                        setPdRight(result.pd.right === null ? "" : String(result.pd.right));
                        setPdLeft(result.pd.left === null ? "" : String(result.pd.left));
                        setPdTotal("");
                    }
                    setError(
                        result.isPrescription
                            ? "Hasil OCR sudah terisi. Periksa dan koreksi resep serta PD sebelum melanjutkan."
                            : "Foto tidak terbaca sebagai resep kacamata. Coba foto lain atau isi resep manual."
                    );
                } catch (ocrError) {
                    setError(
                        ocrError instanceof Error
                            ? ocrError.message
                            : "Foto resep tidak dapat diproses. Coba lagi."
                    );
                } finally {
                    setIsOcrLoading(false);
                }
                return;
            }
            if (!validatePrescription()) return;
        }

        if (step === 2) {
            const widthNum = Number(frameWidth);
            if (!frameWidth.trim() || !Number.isInteger(widthNum) || widthNum <= 0) {
                setError("Lebar lensa (A) wajib diisi dengan angka bulat positif dalam milimeter.");
                return;
            }
            if (
                bridgeWidth.trim() !== "" &&
                (!Number.isInteger(Number(bridgeWidth)) || Number(bridgeWidth) <= 0)
            ) {
                setError("Jembatan hidung harus berupa angka bulat positif dalam milimeter.");
                return;
            }
            if (
                frameHeight.trim() !== "" &&
                (!Number.isInteger(Number(frameHeight)) || Number(frameHeight) <= 0)
            ) {
                setError("Tinggi lensa (B) harus berupa angka bulat positif dalam milimeter.");
                return;
            }
        }

        goToStep(step + 1);
    }

    async function finishOrder() {
        if (isSubmitting || isOcrLoading) return;
        // Do not silently discard a selected attachment.
        if (noteFile) {
            setError("Lampiran foto belum dapat dikirim karena API belum tersedia. Hapus lampiran untuk melanjutkan pesanan dengan catatan teks.");
            return;
        }
        if (!consent) {
            setError("Setujui ketentuan pemesanan terlebih dahulu.");
            return;
        }

        setError("");
        setIsSubmitting(true);
        try {
            const order = await createOrder({
                type: "LENS_ONLY",
                lensId: selectedLens,
                prescription: toPrescriptionPayload(prescription),
                prescriptionSource: mode === "upload" ? "OCR" : "MANUAL",
                prescriptionWarnings:
                    mode === "upload"
                        ? ocrResult?.warnings.map((warning) => warning.code) ?? []
                        : [],
                pd: {
                    right: totalPdMode ? null : toOptionalNumber(pdRight),
                    left: totalPdMode ? null : toOptionalNumber(pdLeft),
                    total: totalPdMode ? toOptionalNumber(pdTotal) : null,
                },
                frameWidth: toOptionalNumber(frameWidth),
                bridgeWidth: toOptionalNumber(bridgeWidth),
                frameHeight: toOptionalNumber(frameHeight),
                frameType: toFrameType(frameType),
                notes: notes.trim() || undefined,
                consent: true,
            });
            setCreatedOrder(order);
            setFinished(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (submitError) {
            if (submitError instanceof OrderApiError && submitError.status === 401) {
                logoutUser();
                toast.error("Sesi berakhir", {
                    description: "Silakan masuk kembali untuk membuat pesanan.",
                });
                router.push("/login");
                return;
            }
            if (submitError instanceof OrderApiError && Object.keys(submitError.fieldErrors).length > 0) {
                setError(
                    `${submitError.message}\n${Object.values(submitError.fieldErrors).join("\n")}`
                );
                return;
            }
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : "Pesanan tidak dapat dibuat. Coba lagi."
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="min-h-screen bg-[#F8F9FA] text-gray-900">
            <div className="w-full px-4 pb-20 pt-16 sm:px-8 sm:pt-20 lg:px-12">

                {!currentUser && !finished && (
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                        <span>
                            Anda belum masuk. Masuk ke akun Anda terlebih dahulu agar pesanan dapat dikirim saat checkout.
                        </span>
                        <Link
                            href="/login"
                            className="inline-flex h-8 items-center rounded-lg bg-[#0F4C4A] px-3 font-semibold text-white hover:bg-[#0a3433]"
                        >
                            Masuk Sekarang
                        </Link>
                    </div>
                )}

                <OrderStepper
                    steps={steps}
                    currentStep={step}
                    finished={finished}
                    variant="lens-only"
                    onStepSelect={goToStep}
                />

                {finished ? (
                    <div className={`${cardClass} py-16 text-center`}>
                        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-[#0F4C4A]">
                            ✓
                        </div>

                        <h2 className="font-serif text-3xl font-bold text-[#0F4C4A]">
                            Pesanan Berhasil Dibuat
                        </h2>

                        <p className="mx-auto mt-3 max-w-md text-gray-500">
                            Pesanan Anda sudah tersimpan. Simpan kode pesanan ini
                            untuk referensi saat menghubungi optik.
                        </p>

                        <div className="mx-auto my-7 max-w-md rounded-xl bg-gray-50 p-5 text-left">
                            <div className="flex justify-between gap-4 border-b pb-3 text-sm">
                                <span className="text-gray-500">Kode pesanan</span>
                                <strong>{createdOrder?.code}</strong>
                            </div>
                            <div className="flex justify-between gap-4 border-b py-3 text-sm">
                                <span className="text-gray-500">Status</span>
                                <strong>
                                    {createdOrder?.status === "PENDING_PAYMENT"
                                        ? "Menunggu Pembayaran"
                                        : createdOrder?.status}
                                </strong>
                            </div>
                            <div className="flex justify-between gap-4 border-b py-3 text-sm">
                                <span className="text-gray-500">Lensa</span>
                                <strong>{rupiah(createdOrder?.price.lens ?? 0)}</strong>
                            </div>
                            <div className="flex justify-between gap-4 border-b py-3 text-sm">
                                <span className="text-gray-500">Pengiriman</span>
                                <strong>{rupiah(createdOrder?.price.shipping ?? 0)}</strong>
                            </div>
                            <div className="flex justify-between gap-4 pt-3">
                                <span className="font-semibold">Total dari server</span>
                                <strong className="text-[#0F4C4A]">
                                    {rupiah(createdOrder?.price.total ?? 0)}
                                </strong>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            {createdOrder?.code && (
                                <Link
                                    href={`/pesanan/${createdOrder.code}`}
                                    className={primaryButton}
                                >
                                    Lihat Pesanan & Bayar
                                </Link>
                            )}
                            <Link
                                href="/pesanan"
                                className="inline-flex items-center justify-center rounded-lg border border-[#0F4C4A] px-6 py-3 text-sm font-semibold text-[#0F4C4A] transition hover:bg-[#ECF1F0]"
                            >
                                Riwayat Pesanan
                            </Link>
                            <Link
                                href="/lensa"
                                className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                            >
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
                                                <PrescriptionTable
                                                    prescription={prescription}
                                                    onPrescriptionChange={updatePrescription}
                                                    onPowerChange={changePower}
                                                    showAxisNotice={false}
                                                />

                                                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                                                    AXIS wajib diisi jika nilai CYL tidak nol
                                                    (rentang 1°–180°).
                                                </div>

                                                <PupilDistanceFields
                                                    totalPdMode={totalPdMode}
                                                    pdRight={pdRight}
                                                    pdLeft={pdLeft}
                                                    pdTotal={pdTotal}
                                                    totalPd={totalPD}
                                                    inputClass={inputClass}
                                                    onTotalPdModeChange={setTotalPdMode}
                                                    onPdRightChange={setPdRight}
                                                    onPdLeftChange={setPdLeft}
                                                    onPdTotalChange={setPdTotal}
                                                />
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
                                                    JPG, PNG, atau WEBP. Maksimal 8 MB.
                                                </p>

                                                <label className={`inline-block rounded-lg border bg-white px-5 py-3 text-sm font-semibold ${isOcrLoading ? "cursor-wait opacity-60" : "cursor-pointer"}`}>
                                                    Pilih Berkas
                                                    <input
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        className="hidden"
                                                        disabled={isOcrLoading || isSubmitting}
                                                        onChange={(event) => {
                                                            const selected = event.target.files?.[0];

                                                            if (!selected) return;

                                                            if (
                                                                ![
                                                                    "image/jpeg",
                                                                    "image/png",
                                                                    "image/webp",
                                                                ].includes(selected.type) ||
                                                                selected.size === 0 ||
                                                                selected.size > 8 * 1024 * 1024
                                                            ) {
                                                                setFile(null);
                                                                setOcrResult(null);
                                                                setError(
                                                                    "Gunakan JPG, PNG, atau WEBP maksimal 8 MB."
                                                                );
                                                                event.target.value = "";
                                                                return;
                                                            }

                                                            setFile(selected);
                                                            setOcrResult(null);
                                                            setPrescription({
                                                                od: { ...emptyPrescription },
                                                                os: { ...emptyPrescription },
                                                            });
                                                            setPdRight("");
                                                            setPdLeft("");
                                                            setPdTotal("");
                                                            setTotalPdMode(false);
                                                            setError("");
                                                            event.target.value = "";
                                                        }}
                                                    />
                                                </label>

                                                {file && (
                                                    <div className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-[#0F4C4A]">
                                                        ✓ {file.name}

                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setFile(null);
                                                                setOcrResult(null);
                                                            }}
                                                            className="ml-3 text-red-600 underline"
                                                        >
                                                            Hapus
                                                        </button>
                                                    </div>
                                                )}

                                                {isOcrLoading && (
                                                    <p role="status" className="mt-4 text-sm text-gray-500">
                                                        Membaca data resep...
                                                    </p>
                                                )}

                                                {ocrResult && (
                                                    <div className="mt-6 space-y-5 text-left">
                                                        <div className={`rounded-lg p-4 text-sm ${ocrResult.isPrescription ? "bg-emerald-50 text-emerald-900" : "bg-amber-50 text-amber-900"}`}>
                                                            {ocrResult.isPrescription
                                                                ? "Hasil OCR terisi. Pastikan semua angka sudah sesuai resep asli."
                                                                : "Foto belum terdeteksi sebagai resep kacamata. Anda masih dapat mengisi resep secara manual."}
                                                            {ocrResult.warnings.length > 0 && (
                                                                <ul className="mt-2 list-inside list-disc">
                                                                    {ocrResult.warnings.map((warning) => (
                                                                        <li key={warning.code}>{warning.message}</li>
                                                                    ))}
                                                                </ul>
                                                            )}
                                                        </div>
                                                        <PrescriptionTable
                                                            prescription={prescription}
                                                            onPrescriptionChange={updatePrescription}
                                                            onPowerChange={changePower}
                                                            showAxisNotice={false}
                                                        />
                                                        <PupilDistanceFields
                                                            totalPdMode={totalPdMode}
                                                            pdRight={pdRight}
                                                            pdLeft={pdLeft}
                                                            pdTotal={pdTotal}
                                                            totalPd={totalPD}
                                                            inputClass={inputClass}
                                                            onTotalPdModeChange={setTotalPdMode}
                                                            onPdRightChange={setPdRight}
                                                            onPdLeftChange={setPdLeft}
                                                            onPdTotalChange={setPdTotal}
                                                        />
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
                                                    step="1"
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
                                            maxLength={500}
                                            onChange={(event) => setNotes(event.target.value)}
                                            placeholder="Tambahkan catatan mengenai frame atau resep..."
                                            className={inputClass}
                                        />
                                    </label>
                                    <p className="mt-1 text-right text-xs text-gray-400">{notes.length}/500</p>
                                    <div className="mt-5 rounded-xl border border-gray-200 p-4">
                                        <h3 className="text-sm font-semibold">Lampiran Catatan (Opsional)</h3>
                                        <p className="mt-1 text-xs text-gray-500">JPG, PNG, WEBP. Maksimal 5 MB.</p>
                                        <label className="mt-3 flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 p-5 text-center">
                                            {noteFile && notePreview ? (
                                                /* eslint-disable-next-line @next/next/no-img-element */
                                                <img src={notePreview} alt="Preview lampiran catatan" className="max-h-48 w-full object-contain" />
                                            ) : <span className="text-3xl text-[#0F4C4A]">↑</span>}
                                            <span className="text-sm font-semibold text-[#0F4C4A]">{noteFile ? "Ganti Foto" : "Pilih Foto Catatan"}</span>
                                            <input type="file" aria-label="Pilih foto catatan" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => { selectNoteFile(event.target.files?.[0]); event.target.value = ""; }} />
                                        </label>
                                        {noteFile && <div className="mt-3 flex items-center justify-between gap-3 text-xs"><span className="min-w-0 break-all">{noteFile.name}</span><button type="button" onClick={removeNoteFile} className="shrink-0 font-semibold text-red-600">Hapus</button></div>}
                                        {noteError && <p role="alert" className="mt-2 text-xs text-red-600">{noteError}</p>}
                                        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">Mode preview: foto belum dapat dikirim ke admin. Catatan teks tetap dapat dikirim. Hapus foto sebelum konfirmasi pesanan.</p>
                                    </div>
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
                                            <div className="space-y-4">
                                                <div className="rounded-lg bg-gray-50 p-4 text-sm">
                                                    Berkas resep: {file?.name}
                                                </div>
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-center text-sm">
                                                        <thead className="bg-gray-50 text-xs text-gray-500">
                                                            <tr>
                                                                <th className="p-3">MATA</th>
                                                                {fields.map((field) => (
                                                                    <th key={field} className="p-3 uppercase">{field}</th>
                                                                ))}
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {(["od", "os"] as Eye[]).map((eye) => (
                                                                <tr key={eye} className="border-b">
                                                                    <td className="p-3 font-bold">{eye.toUpperCase()}</td>
                                                                    {fields.map((field) => (
                                                                        <td key={field} className="p-3">{prescription[eye][field] || "—"}</td>
                                                                    ))}
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                                <p className="text-sm">Total PD: <strong>{totalPD} mm</strong></p>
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

                                        {noteFile && (
                                            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
                                                <p className="font-semibold">Lampiran Catatan (Preview)</p>
                                                {notePreview && (
                                                    /* eslint-disable-next-line @next/next/no-img-element */
                                                    <img src={notePreview} alt="Lampiran catatan" className="mt-3 max-h-40 w-full object-contain" />
                                                )}
                                                <p className="mt-2 break-all text-xs">{noteFile.name}</p>
                                                <p className="mt-2 text-xs text-amber-800">Foto belum dapat dikirim. Hapus lampiran untuk melanjutkan pesanan.</p>
                                                <button type="button" onClick={removeNoteFile} className="mt-2 text-xs font-semibold text-red-600 underline">Hapus Lampiran</button>
                                            </div>
                                        )}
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
                                    className="whitespace-pre-line rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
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
                                        disabled={isSubmitting || isOcrLoading}
                                    >
                                        ← {step === 2 ? "Kembali ke Isi Resep" : "Kembali"}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={step === 3 ? finishOrder : nextStep}
                                    className={`${primaryButton} disabled:cursor-not-allowed disabled:opacity-60`}
                                    disabled={isSubmitting || isOcrLoading}
                                >
                                    {isOcrLoading
                                        ? "Membaca Foto Resep..."
                                        : isSubmitting
                                            ? "Membuat Pesanan..."
                                            : step === 1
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
        </div>
    );
}