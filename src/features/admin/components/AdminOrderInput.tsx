
"use client";

import {
  useRef,
  useState,
  type ChangeEvent,
} from "react";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import {
  FileUp,
  FileText,
  ClipboardPaste,
  Sparkles,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Save,
  LoaderCircle,
  X,
  UserRound,
  Glasses,
  ClipboardCheck,
} from "lucide-react";

import { useAdmin } from "../context/AdminContext";

import {
  extractPrescription,
  emptyPrescription,
  csvToNotes,
  sampleNote,
  type ExtractedOrder,
} from "../utils/extractPrescription";

import type {
  AdminOrder,
  EyePrescription,
} from "../types/admin";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const prescriptionFields = [
  "sph",
  "cyl",
  "axis",
  "add",
] as const;

export default function AdminOrderInput() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderId = searchParams.get("id");

  const { addOrder, updateOrder, getOrder } =
    useAdmin();

  const existingOrder = orderId
    ? getOrder(orderId)
    : undefined;

  const fileRef =
    useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<
    "text" | "file"
  >("text");

  const [notes, setNotes] = useState(
    existingOrder?.notes || ""
  );

  const [fileName, setFileName] =
    useState("");

  const [fileNotes, setFileNotes] =
    useState<string[]>([]);

  const [selectedRow, setSelectedRow] =
    useState(0);

  const [result, setResult] =
    useState<ExtractedOrder | null>(
      existingOrder
        ? {
            customer: existingOrder.customer,
            phone: existingOrder.phone,
            product: existingOrder.product,
            prescription:
              existingOrder.prescription ||
              emptyPrescription(),
          }
        : null
    );

  const [loading, setLoading] =
    useState(false);

  const [readingFile, setReadingFile] =
    useState(false);

  const [confirmed, setConfirmed] =
    useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] =
    useState(false);

  const [savedId, setSavedId] =
    useState("");

  const locked =
    loading || readingFile || success;

  const clearResult = () => {
    setResult(null);
    setConfirmed(false);
    setError("");
  };

  const changeMode = (
    nextMode: "text" | "file"
  ) => {
    setMode(nextMode);
    setNotes("");
    setFileName("");
    setFileNotes([]);
    setSelectedRow(0);
    clearResult();

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleFile = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    clearResult();
    setFileName("");
    setFileNotes([]);
    setNotes("");
    setSelectedRow(0);

    const extension = file.name
      .split(".")
      .pop()
      ?.toLowerCase();

    if (
      extension !== "txt" &&
      extension !== "csv"
    ) {
      setError(
        "Gunakan file dengan format TXT atau CSV."
      );
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(
        "Ukuran file maksimal 5 MB."
      );
      event.target.value = "";
      return;
    }

    setReadingFile(true);

    try {
      const content = await file.text();

      if (!content.trim()) {
        throw new Error(
          "File tidak memiliki isi."
        );
      }

      const importedNotes =
        extension === "csv"
          ? csvToNotes(content)
          : [content];

      setFileName(file.name);
      setFileNotes(importedNotes);
      setNotes(importedNotes[0] || "");
      setSelectedRow(0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "File gagal dibaca."
      );

      event.target.value = "";
    } finally {
      setReadingFile(false);
    }
  };

  const removeFile = () => {
    setFileName("");
    setFileNotes([]);
    setSelectedRow(0);
    setNotes("");
    clearResult();

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleExtract = async () => {
    if (!notes.trim()) {
      setError(
        "Masukkan catatan pesanan terlebih dahulu."
      );
      return;
    }

    setError("");
    setResult(null);
    setConfirmed(false);
    setLoading(true);

    try {
      // Simulasi waktu pemrosesan AI.
      await new Promise<void>((resolve) =>
        window.setTimeout(resolve, 1000)
      );

      const extracted =
        extractPrescription(notes);

      setResult(extracted);

      if (
        !extracted.customer ||
        !extracted.product
      ) {
        setError(
          "Sebagian informasi belum ditemukan. Silakan lengkapi hasil ekstraksi secara manual."
        );
      }
    } catch {
      setError(
        "Ekstraksi gagal. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
    }
  };

  const updateCustomer = (
    field: "customer" | "phone" | "product",
    value: string
  ) => {
    setResult((previous) =>
      previous
        ? {
            ...previous,
            [field]: value,
          }
        : previous
    );

    setConfirmed(false);
  };

  const updatePrescription = (
    eye: "od" | "os",
    field: keyof EyePrescription,
    value: string
  ) => {
    setResult((previous) =>
      previous
        ? {
            ...previous,
            prescription: {
              ...previous.prescription,
              [eye]: {
                ...previous.prescription[eye],
                [field]: value,
              },
            },
          }
        : previous
    );

    setConfirmed(false);
  };

  const updatePD = (value: string) => {
    setResult((previous) =>
      previous
        ? {
            ...previous,
            prescription: {
              ...previous.prescription,
              pd: value,
            },
          }
        : previous
    );

    setConfirmed(false);
  };

  const resetForm = () => {
    setMode("text");
    setNotes("");
    setFileName("");
    setFileNotes([]);
    setSelectedRow(0);
    setResult(null);
    setConfirmed(false);
    setError("");
    setSuccess(false);
    setSavedId("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleSave = () => {
    if (!result || success) return;

    setError("");

    if (
      !result.customer.trim() ||
      !result.product.trim()
    ) {
      setError(
        "Nama pelanggan dan produk wajib diisi."
      );
      return;
    }

    if (!confirmed) {
      setError(
        "Tinjau dan konfirmasi hasil ekstraksi terlebih dahulu."
      );
      return;
    }

    if (orderId && !existingOrder) {
      setError(
        "Pesanan tidak ditemukan."
      );
      return;
    }

    if (
      existingOrder?.validation === "Valid"
    ) {
      setError(
        "Pesanan sudah divalidasi. Perubahan resep perlu ditangani melalui proses revisi."
      );
      return;
    }

    const id =
      existingOrder?.id ||
      `ORD-${crypto.randomUUID()
        .slice(0, 8)
        .toUpperCase()}`;

    const prescription = {
      od: {
        sph: result.prescription.od.sph.trim(),
        cyl: result.prescription.od.cyl.trim(),
        axis: result.prescription.od.axis.trim(),
        add: result.prescription.od.add.trim(),
      },
      os: {
        sph: result.prescription.os.sph.trim(),
        cyl: result.prescription.os.cyl.trim(),
        axis: result.prescription.os.axis.trim(),
        add: result.prescription.os.add.trim(),
      },
      pd: result.prescription.pd.trim(),
    };

    const order: AdminOrder = {
      id,

      customer: result.customer.trim(),

      phone: result.phone.trim(),

      product: result.product.trim(),

      date:
        existingOrder?.date ||
        new Date().toLocaleDateString(
          "id-ID",
          {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }
        ),

      status: "Perlu Validasi",

      validation: "Belum Dicek",

      notes: notes.trim(),

      prescription,

      labStage: 0,
    };

    if (existingOrder) {
      updateOrder(existingOrder.id, {
        customer: order.customer,
        phone: order.phone,
        product: order.product,
        notes: order.notes,
        prescription: order.prescription,
        status: order.status,
        validation: order.validation,
        labStage: order.labStage,
      });
    } else {
      addOrder(order);
    }

    setSavedId(id);
    setSuccess(true);
  };

  const startNewOrder = () => {
    resetForm();

    if (orderId) {
      router.replace("/admin/catat");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header halaman */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Catat Pesanan & Resep
          </h1>

          <p className="mt-1 text-sm leading-relaxed text-slate-500">
            Masukkan catatan pesanan pelanggan
            untuk mengekstraksi informasi resep
            kacamata.
          </p>
        </div>

        <Link
          href="/admin/pesanan"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Lihat Pesanan
          <ArrowRight size={17} />
        </Link>
      </section>

      {/* Informasi simulasi */}

      <section className="flex items-start gap-3 rounded-xl border border-[#0F4C4A]/10 bg-[#EAF3F1] p-4">
        <Sparkles
          size={22}
          className="mt-0.5 shrink-0 text-[#0F4C4A]"
        />

        <div>
          <h2 className="text-sm font-semibold text-[#0F4C4A]">
            Ekstraksi Resep Kacamata
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Catatan pesanan dari website maupun
            marketplace dapat diproses melalui
            halaman yang sama.
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Mode pengembangan: ekstraksi masih
            menggunakan simulasi frontend,
            belum terhubung ke layanan AI.
          </p>
        </div>
      </section>

      {/* Indikator tahapan */}

      <section className="grid grid-cols-3 gap-3">
        {[
          {
            number: 1,
            title: "Input Catatan",
            active: !result && !success,
            done: Boolean(result),
          },
          {
            number: 2,
            title: "Tinjau Hasil",
            active: Boolean(result) && !success,
            done: success,
          },
          {
            number: 3,
            title: "Simpan Pesanan",
            active: success,
            done: success,
          },
        ].map((step) => (
          <div
            key={step.number}
            className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-center sm:flex-row sm:text-left ${
              step.active || step.done
                ? "border-[#0F4C4A]/20 bg-[#EAF3F1]"
                : "border-slate-200 bg-white"
            }`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                step.active || step.done
                  ? "bg-[#0F4C4A] text-white"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {step.done ? (
                <CheckCircle2 size={19} />
              ) : (
                step.number
              )}
            </div>

            <span className="text-xs font-semibold text-slate-700 sm:text-sm">
              {step.title}
            </span>
          </div>
        ))}
      </section>

      {orderId && !existingOrder && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Pesanan dengan nomor {orderId} tidak
          ditemukan.
        </div>
      )}

      {existingOrder && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
          Melengkapi catatan pesanan:{" "}
          <strong className="text-[#0F4C4A]">
            #{existingOrder.id}
          </strong>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-2">
        {/* ============================ */}
        {/* INPUT CATATAN PESANAN */}
        {/* ============================ */}

        <section className={cardClass}>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
              <FileText size={23} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Input Catatan Pesanan
              </h2>

              <p className="text-xs text-slate-500">
                Pilih metode input catatan.
              </p>
            </div>
          </div>

          {/* Pilihan metode input */}

          <div className="mb-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={locked}
              onClick={() => changeMode("text")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition disabled:opacity-60 ${
                mode === "text"
                  ? "border-[#0F4C4A] bg-[#EAF3F1] text-[#0F4C4A]"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              <ClipboardPaste size={18} />
              Input Teks
            </button>

            <button
              type="button"
              disabled={locked}
              onClick={() => changeMode("file")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition disabled:opacity-60 ${
                mode === "file"
                  ? "border-[#0F4C4A] bg-[#EAF3F1] text-[#0F4C4A]"
                  : "border-slate-200 text-slate-500 hover:bg-slate-50"
              }`}
            >
              <FileUp size={18} />
              Upload File
            </button>
          </div>

          {/* Input teks */}

          {mode === "text" && (
            <div>
              <label
                htmlFor="order-notes"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Catatan Pesanan
              </label>

              <textarea
                id="order-notes"
                rows={13}
                value={notes}
                disabled={locked}
                onChange={(event) => {
                  setNotes(event.target.value);
                  clearResult();
                }}
                placeholder={
                  "Tempel catatan pesanan pelanggan di sini...\n\nNama:\nWhatsApp:\nProduk:\nOD SPH:\nOS SPH:\nPD:"
                }
                className={`${inputClass} min-h-64 resize-y disabled:bg-slate-50`}
              />

              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-400">
                  {notes.length} karakter
                </p>

                <button
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    setNotes(sampleNote);
                    clearResult();
                  }}
                  className="text-xs font-semibold text-[#0F4C4A] hover:underline disabled:opacity-50"
                >
                  Gunakan Contoh Catatan
                </button>
              </div>
            </div>
          )}

          {/* Upload file */}

          {mode === "file" && (
            <div className="space-y-4">
              <input
                ref={fileRef}
                type="file"
                accept=".csv,.txt"
                onChange={handleFile}
                disabled={locked}
                className="hidden"
              />

              {!fileName && (
                <button
                  type="button"
                  disabled={locked}
                  onClick={() =>
                    fileRef.current?.click()
                  }
                  className="flex w-full flex-col items-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-10 transition hover:border-[#0F4C4A] hover:bg-[#EAF3F1] disabled:opacity-50"
                >
                  {readingFile ? (
                    <LoaderCircle
                      size={35}
                      className="animate-spin text-[#0F4C4A]"
                    />
                  ) : (
                    <UploadCloud
                      size={35}
                      className="text-[#0F4C4A]"
                    />
                  )}

                  <span className="mt-4 text-sm font-semibold text-slate-800">
                    {readingFile
                      ? "Membaca file..."
                      : "Klik untuk memilih file"}
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    Format CSV atau TXT
                  </span>

                  <span className="mt-1 text-xs text-slate-400">
                    Maksimal 5 MB
                  </span>
                </button>
              )}

              {fileName && (
                <div className="flex items-center gap-3 rounded-xl border border-[#0F4C4A]/20 bg-[#EAF3F1] p-4">
                  <FileText
                    size={25}
                    className="shrink-0 text-[#0F4C4A]"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {fileName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {fileNotes.length} catatan
                      ditemukan
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={locked}
                    aria-label="Hapus file"
                    onClick={removeFile}
                    className="rounded-full p-2 text-slate-500 hover:bg-white"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}

              {fileNotes.length > 1 && (
                <div>
                  <label
                    htmlFor="csv-row"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Pilih Catatan Pesanan
                  </label>

                  <select
                    id="csv-row"
                    value={selectedRow}
                    disabled={locked}
                    onChange={(event) => {
                      const index = Number(
                        event.target.value
                      );

                      setSelectedRow(index);
                      setNotes(
                        fileNotes[index] || ""
                      );

                      clearResult();
                    }}
                    className={inputClass}
                  >
                    {fileNotes.map(
                      (item, index) => {
                        const extracted =
                          extractPrescription(
                            item
                          );

                        return (
                          <option
                            key={index}
                            value={index}
                          >
                            Pesanan {index + 1}
                            {extracted.customer
                              ? ` - ${extracted.customer}`
                              : ""}
                          </option>
                        );
                      }
                    )}
                  </select>
                </div>
              )}

              {fileName && (
                <div>
                  <label
                    htmlFor="file-preview"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Isi Catatan
                  </label>

                  <textarea
                    id="file-preview"
                    rows={10}
                    value={notes}
                    disabled={locked}
                    onChange={(event) => {
                      setNotes(
                        event.target.value
                      );

                      clearResult();
                    }}
                    className={`${inputClass} resize-y`}
                  />
                </div>
              )}
            </div>
          )}

          {/* Tombol ekstraksi */}

          <button
            type="button"
            disabled={
              locked || !notes.trim()
            }
            onClick={handleExtract}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#17615E] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <>
                <LoaderCircle
                  size={19}
                  className="animate-spin"
                />
                Memproses Catatan...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Ekstraksi Data Resep
              </>
            )}
          </button>

          {!success && (
            <button
              type="button"
              disabled={locked}
              onClick={resetForm}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RotateCcw size={16} />
              Reset Form
            </button>
          )}
        </section>

        {/* ============================ */}
        {/* HASIL EKSTRAKSI */}
        {/* ============================ */}

        <section className={cardClass}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
                <Sparkles size={23} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Hasil Ekstraksi
                </h2>

                <p className="text-xs text-slate-500">
                  Tinjau informasi yang diperoleh.
                </p>
              </div>
            </div>

            {result && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 size={14} />
                Ekstraksi Selesai
              </span>
            )}
          </div>

          {/* Loading state */}

          {loading && (
            <div className="flex min-h-80 flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#EAF3F1]">
                <LoaderCircle
                  size={34}
                  className="animate-spin text-[#0F4C4A]"
                />
              </div>

              <h3 className="mt-5 font-semibold text-slate-800">
                Memproses Catatan Pesanan
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
                Sistem sedang membaca informasi
                pelanggan dan resep kacamata.
              </p>
            </div>
          )}

          {/* Empty state */}

          {!result && !loading && (
            <div className="flex min-h-80 flex-col items-center justify-center px-4 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <ClipboardCheck size={35} />
              </div>

              <h3 className="mt-5 font-semibold text-slate-800">
                Belum Ada Hasil Ekstraksi
              </h3>

              <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-500">
                Masukkan catatan pesanan dan klik
                tombol Ekstraksi Data Resep untuk
                melihat hasilnya di sini.
              </p>
            </div>
          )}

          {/* Form hasil ekstraksi */}

          {result && !loading && (
            <div className="space-y-6">
              {/* Informasi pelanggan */}

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <UserRound
                    size={18}
                    className="text-[#0F4C4A]"
                  />

                  <h3 className="font-semibold text-slate-900">
                    Informasi Pelanggan
                  </h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="customer-name"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Nama Pelanggan
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      id="customer-name"
                      type="text"
                      value={result.customer}
                      disabled={success}
                      onChange={(event) =>
                        updateCustomer(
                          "customer",
                          event.target.value
                        )
                      }
                      placeholder="Nama pelanggan"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Nomor WhatsApp
                    </label>

                    <input
                      id="customer-phone"
                      type="tel"
                      value={result.phone}
                      disabled={success}
                      onChange={(event) =>
                        updateCustomer(
                          "phone",
                          event.target.value
                        )
                      }
                      placeholder="08xxxxxxxxxx"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="customer-product"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      Produk / Frame / Lensa
                      <span className="ml-1 text-red-500">
                        *
                      </span>
                    </label>

                    <input
                      id="customer-product"
                      type="text"
                      value={result.product}
                      disabled={success}
                      onChange={(event) =>
                        updateCustomer(
                          "product",
                          event.target.value
                        )
                      }
                      placeholder="Nama produk"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-100" />

              {/* Resep kacamata */}

              <div>
                <div className="mb-4 flex items-center gap-2">
                  <Glasses
                    size={21}
                    className="text-[#0F4C4A]"
                  />

                  <h3 className="font-semibold text-slate-900">
                    Data Resep Kacamata
                  </h3>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full min-w-95 text-center text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="px-3 py-3">
                          Mata
                        </th>

                        {prescriptionFields.map(
                          (field) => (
                            <th
                              key={field}
                              className="px-2 py-3"
                            >
                              {field.toUpperCase()}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {(
                        ["od", "os"] as const
                      ).map((eye) => (
                        <tr key={eye}>
                          <td className="px-3 py-4">
                            <p className="font-semibold text-slate-800">
                              {eye.toUpperCase()}
                            </p>

                            <p className="text-[10px] text-slate-400">
                              {eye === "od"
                                ? "Kanan"
                                : "Kiri"}
                            </p>
                          </td>

                          {prescriptionFields.map(
                            (field) => (
                              <td
                                key={field}
                                className="px-1.5 py-3"
                              >
                                <input
                                  type="text"
                                  inputMode={
                                    field ===
                                    "axis"
                                      ? "numeric"
                                      : "decimal"
                                  }
                                  aria-label={`${eye.toUpperCase()} ${field.toUpperCase()}`}
                                  value={
                                    result
                                      .prescription[
                                      eye
                                    ][field]
                                  }
                                  disabled={success}
                                  onChange={(
                                    event
                                  ) =>
                                    updatePrescription(
                                      eye,
                                      field,
                                      event.target
                                        .value
                                    )
                                  }
                                  placeholder="—"
                                  className="w-full min-w-14 rounded-lg border border-slate-200 px-2 py-2.5 text-center text-sm outline-none focus:border-[#0F4C4A] disabled:bg-slate-50"
                                />
                              </td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4">
                  <label
                    htmlFor="prescription-pd"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Pupillary Distance (PD)
                  </label>

                  <div className="relative">
                    <input
                      id="prescription-pd"
                      type="text"
                      inputMode="decimal"
                      value={
                        result.prescription.pd
                      }
                      disabled={success}
                      onChange={(event) =>
                        updatePD(
                          event.target.value
                        )
                      }
                      placeholder="Contoh: 62"
                      className={`${inputClass} pr-14`}
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                      mm
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3">
                  <AlertCircle
                    size={17}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />

                  <p className="text-xs leading-relaxed text-amber-800">
                    Pastikan hasil ekstraksi
                    sesuai dengan catatan asli.
                    Data yang tidak ditemukan
                    dapat dilengkapi secara
                    manual. Pemeriksaan resep
                    dilakukan pada tahap validasi.
                  </p>
                </div>
              </div>

              {/* Konfirmasi admin */}

              <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
                <input
                  type="checkbox"
                  checked={confirmed}
                  disabled={success}
                  onChange={(event) =>
                    setConfirmed(
                      event.target.checked
                    )
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#0F4C4A]"
                />

                <span className="text-sm leading-relaxed text-slate-600">
                  Saya sudah meninjau hasil
                  ekstraksi dan ingin meneruskan
                  data pesanan ke tahap validasi
                  resep.
                </span>
              </label>

              <button
                type="button"
                disabled={
                  !confirmed ||
                  !result.customer.trim() ||
                  !result.product.trim() ||
                  success ||
                  Boolean(
                    orderId && !existingOrder
                  ) ||
                  existingOrder?.validation ===
                    "Valid"
                }
                onClick={handleSave}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#17615E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {success ? (
                  <>
                    <CheckCircle2 size={19} />
                    Pesanan Tersimpan
                  </>
                ) : (
                  <>
                    <Save size={19} />
                    Simpan Pesanan
                  </>
                )}
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Pesan error */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <p className="flex-1">{error}</p>

          <button
            type="button"
            aria-label="Tutup pesan"
            onClick={() => setError("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* Pesan berhasil */}

      {success && (
        <section
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6"
        >
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 size={26} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-emerald-900">
                Pesanan Berhasil Disimpan!
              </h2>

              <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                Pesanan #{savedId} telah
                ditambahkan ke data frontend
                dengan status Perlu Validasi.
              </p>

              <p className="mt-1 text-xs text-emerald-700">
                Data masih tersimpan sementara
                selama sesi pengembangan.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/admin/validasi?id=${encodeURIComponent(savedId)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
            >
              Lanjut Validasi Resep
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/admin/pesanan"
              className="rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              Lihat Daftar Pesanan
            </Link>

            <button
              type="button"
              onClick={startNewOrder}
              className="rounded-xl border border-emerald-200 bg-white px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              Catat Pesanan Baru
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
