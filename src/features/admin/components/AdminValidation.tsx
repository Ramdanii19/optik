
"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  ClipboardCheck,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  Search,
  Clock3,
  Glasses,
  UserRound,
  FileText,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  Inbox,
  Pencil,
  X,
} from "lucide-react";

import { useAdmin } from "../context/AdminContext";

import { emptyPrescription } from "../utils/extractPrescription";

import { validatePrescription } from "../utils/validatePrescription";

import type {
  AdminOrder,
  Prescription,
  EyePrescription,
  ValidationStatus,
} from "../types/admin";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10 disabled:bg-slate-50 disabled:text-slate-500";

const prescriptionFields = [
  "sph",
  "cyl",
  "axis",
  "add",
] as const;

const validationStyles: Record<
  ValidationStatus,
  string
> = {
  "Belum Dicek":
    "bg-amber-50 text-amber-700",

  "Perlu Revisi":
    "bg-red-50 text-red-700",

  Valid:
    "bg-emerald-50 text-emerald-700",
};

export default function AdminValidation() {
  const searchParams = useSearchParams();

  const { orders } = useAdmin();

  const requestedId = searchParams.get("id");

  return (
    <ValidationContent
      key={requestedId || "all"}
      initialId={requestedId}
      orders={orders}
    />
  );
}

function ValidationContent({
  initialId,
  orders,
}: {
  initialId: string | null;
  orders: AdminOrder[];
}) {
  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState<
    ValidationStatus | "Semua"
  >("Semua");

  const [selectedId, setSelectedId] =
    useState<string | null>(
      initialId ||
        orders.find(
          (order) =>
            order.status === "Perlu Validasi"
        )?.id ||
        null
    );

  const selectedOrder = orders.find(
    (order) => order.id === selectedId
  );

  const validationOrders = orders.filter(
    (order) =>
      order.prescription !== null ||
      order.status === "Perlu Validasi"
  );

  const filteredOrders =
    validationOrders.filter((order) => {
      const keyword = search
        .trim()
        .toLowerCase();

      const matchesSearch = [
        order.id,
        order.customer,
        order.product,
      ].some((value) =>
        value.toLowerCase().includes(keyword)
      );

      const matchesFilter =
        filter === "Semua" ||
        order.validation === filter;

      return matchesSearch && matchesFilter;
    });

  const statistics = [
    {
      label: "Belum Dicek",
      value: validationOrders.filter(
        (order) =>
          order.validation === "Belum Dicek"
      ).length,
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
      filter: "Belum Dicek" as const,
    },
    {
      label: "Perlu Revisi",
      value: validationOrders.filter(
        (order) =>
          order.validation === "Perlu Revisi"
      ).length,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
      filter: "Perlu Revisi" as const,
    },
    {
      label: "Resep Valid",
      value: validationOrders.filter(
        (order) =>
          order.validation === "Valid"
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      filter: "Valid" as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header halaman */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Validasi Resep Kacamata
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Periksa kelengkapan dan konfirmasi
            data resep sebelum proses laboratorium.
          </p>
        </div>

        <Link
          href="/admin/pesanan"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Daftar Pesanan
          <ArrowRight size={17} />
        </Link>
      </section>

      {/* Statistik validasi */}

      <section className="grid gap-4 sm:grid-cols-3">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.label}
              onClick={() =>
                setFilter(item.filter)
              }
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:shadow-md ${
                filter === item.filter
                  ? "border-[#0F4C4A]"
                  : "border-slate-200"
              }`}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={22} />
              </div>

              <p className="mt-4 text-sm text-slate-500">
                {item.label}
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
            </button>
          );
        })}
      </section>

      {/* Informasi validasi */}

      <section className="flex items-start gap-3 rounded-xl border border-[#0F4C4A]/10 bg-[#EAF3F1] p-4">
        <ShieldCheck
          size={23}
          className="shrink-0 text-[#0F4C4A]"
        />

        <div>
          <h2 className="text-sm font-semibold text-[#0F4C4A]">
            Pemeriksaan Data Resep
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Sistem memeriksa kelengkapan dan
            format data secara otomatis.
            Admin tetap harus mencocokkan data
            dengan resep asli pelanggan sebelum
            meneruskan pesanan ke laboratorium.
          </p>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        {/* ============================ */}
        {/* DAFTAR RESEP */}
        {/* ============================ */}

        <section className={cardClass}>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Daftar Resep
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Pilih pesanan yang ingin diperiksa.
            </p>
          </div>

          {/* Pencarian */}

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              aria-label="Cari resep pelanggan"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Cari pelanggan..."
              className={`${inputClass} pl-10`}
            />
          </div>

          {/* Filter */}

          <select
            aria-label="Filter validasi"
            value={filter}
            onChange={(event) =>
              setFilter(
                event.target.value as
                  | ValidationStatus
                  | "Semua"
              )
            }
            className={`${inputClass} mt-3`}
          >
            <option value="Semua">
              Semua Status
            </option>

            <option value="Belum Dicek">
              Belum Dicek
            </option>

            <option value="Perlu Revisi">
              Perlu Revisi
            </option>

            <option value="Valid">
              Valid
            </option>
          </select>

          {/* Daftar pesanan */}

          <div className="mt-5 max-h-[600px] space-y-3 overflow-y-auto">
            {filteredOrders.map((order) => (
              <button
                type="button"
                key={order.id}
                onClick={() =>
                  setSelectedId(order.id)
                }
                className={`w-full rounded-xl border p-4 text-left transition ${
                  selectedId === order.id
                    ? "border-[#0F4C4A] bg-[#EAF3F1]"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#0F4C4A]">
                    <ClipboardList size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#0F4C4A]">
                      #{order.id}
                    </p>

                    <h3 className="mt-1 truncate text-sm font-bold text-slate-800">
                      {order.customer}
                    </h3>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {order.product}
                    </p>

                    <span
                      className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${validationStyles[order.validation]}`}
                    >
                      {order.validation}
                    </span>
                  </div>
                </div>
              </button>
            ))}

            {filteredOrders.length === 0 && (
              <div className="flex flex-col items-center py-12 text-center">
                <Inbox
                  size={35}
                  className="text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  Tidak ada resep ditemukan
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Coba gunakan filter lainnya.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("Semua");
                  }}
                  className="mt-4 text-xs font-semibold text-[#0F4C4A]"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Menampilkan {filteredOrders.length}{" "}
            dari {validationOrders.length} resep
          </p>
        </section>

        {/* ============================ */}
        {/* DETAIL VALIDASI */}
        {/* ============================ */}

        {selectedOrder ? (
          <ValidationEditor
            key={selectedOrder.id}
            order={selectedOrder}
          />
        ) : (
          <section className={cardClass}>
            <div className="flex min-h-96 flex-col items-center justify-center px-4 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <ClipboardCheck size={36} />
              </div>

              <h2 className="mt-5 font-semibold text-slate-800">
                Belum Ada Resep Dipilih
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                Pilih salah satu pesanan pada
                daftar resep untuk melakukan
                pemeriksaan dan validasi.
              </p>

              <Link
                href="/admin/catat"
                className="mt-5 rounded-xl bg-[#0F4C4A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
              >
                Catat Pesanan Baru
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/* ==================================== */
/* KOMPONEN EDITOR VALIDASI */
/* ==================================== */

function ValidationEditor({
  order,
}: {
  order: AdminOrder;
}) {
  const { updateOrder } = useAdmin();

  const [prescription, setPrescription] =
    useState<Prescription>(() =>
      order.prescription
        ? {
            od: { ...order.prescription.od },
            os: { ...order.prescription.os },
            pd: order.prescription.pd,
          }
        : emptyPrescription()
    );

  const [confirmed, setConfirmed] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState<"success" | "warning">(
      "success"
    );

  const isLocked =
    order.validation === "Valid" ||
    order.status === "Proses Lab" ||
    order.status === "Siap Kirim" ||
    order.status === "Selesai";

  const validation =
    validatePrescription(prescription);

  const updatePrescription = (
    eye: "od" | "os",
    field: keyof EyePrescription,
    value: string
  ) => {
    setPrescription((previous) => ({
      ...previous,
      [eye]: {
        ...previous[eye],
        [field]: value,
      },
    }));

    setConfirmed(false);
    setMessage("");
  };

  const updatePD = (value: string) => {
    setPrescription((previous) => ({
      ...previous,
      pd: value,
    }));

    setConfirmed(false);
    setMessage("");
  };

  const resetPrescription = () => {
    setPrescription(
      order.prescription
        ? {
            od: { ...order.prescription.od },
            os: { ...order.prescription.os },
            pd: order.prescription.pd,
          }
        : emptyPrescription()
    );

    setConfirmed(false);
    setMessage("");
  };

  const normalizePrescription =
    (): Prescription => {
      const normalize = (value: string) =>
        value.trim().replace(",", ".");

      return {
        od: {
          sph: normalize(prescription.od.sph),
          cyl: normalize(prescription.od.cyl),
          axis: normalize(prescription.od.axis),
          add: normalize(prescription.od.add),
        },
        os: {
          sph: normalize(prescription.os.sph),
          cyl: normalize(prescription.os.cyl),
          axis: normalize(prescription.os.axis),
          add: normalize(prescription.os.add),
        },
        pd: normalize(prescription.pd),
      };
    };

  // Simpan resep yang membutuhkan revisi

  const handleRevision = () => {
    if (isLocked) return;

    updateOrder(order.id, {
      prescription: normalizePrescription(),
      validation: "Perlu Revisi",
      status: "Perlu Validasi",
    });

    setConfirmed(false);

    setMessageType("warning");

    setMessage(
      "Resep ditandai perlu revisi. Data belum dapat diteruskan ke proses laboratorium."
    );
  };

  // Konfirmasi resep

  const handleConfirm = () => {
    if (
      isLocked ||
      !validation.valid ||
      !confirmed
    ) {
      return;
    }

    updateOrder(order.id, {
      prescription: normalizePrescription(),
      validation: "Valid",
      status: "Proses Lab",
      labStage: 0,
    });

    setMessageType("success");

    setMessage(
      "Resep berhasil dikonfirmasi dan pesanan diteruskan ke proses laboratorium."
    );
  };

  return (
    <section className={cardClass}>
      {/* Header detail */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
            <ClipboardCheck size={24} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Detail Validasi Resep
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              #{order.id}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${validationStyles[order.validation]}`}
        >
          {order.validation}
        </span>
      </div>

      <div className="my-6 h-px bg-slate-100" />

      {/* Informasi pelanggan */}

      <div>
        <div className="mb-4 flex items-center gap-2">
          <UserRound
            size={19}
            className="text-[#0F4C4A]"
          />

          <h3 className="font-semibold text-slate-900">
            Informasi Pelanggan
          </h3>
        </div>

        <div className="grid gap-5 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          {[
            ["Nama Pelanggan", order.customer],
            ["Nomor WhatsApp", order.phone || "—"],
            ["Produk", order.product],
            ["Tanggal Pesanan", order.date],
            ["Status Pesanan", order.status],
            ["Nomor Pesanan", order.id],
          ].map(([label, value]) => (
            <div key={label}>
              <p className="text-xs text-slate-500">
                {label}
              </p>

              <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                {value}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Catatan asli */}

      <div className="mt-6">
        <div className="mb-3 flex items-center gap-2">
          <FileText
            size={19}
            className="text-[#0F4C4A]"
          />

          <h3 className="font-semibold text-slate-900">
            Catatan Pesanan Asli
          </h3>
        </div>

        <div className="max-h-64 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
          {order.notes ||
            "Tidak ada catatan pesanan."}
        </div>
      </div>

      {/* Pemeriksaan resep */}

      <div className="mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Glasses
              size={21}
              className="text-[#0F4C4A]"
            />

            <h3 className="font-semibold text-slate-900">
              Data Resep Kacamata
            </h3>
          </div>

          {!isLocked && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F4C4A]">
              <Pencil size={14} />
              Dapat diedit
            </span>
          )}
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[400px] text-center text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-3 py-4">
                  Mata
                </th>

                {prescriptionFields.map(
                  (field) => (
                    <th
                      key={field}
                      className="px-2 py-4"
                    >
                      {field.toUpperCase()}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {(["od", "os"] as const).map(
                (eye) => (
                  <tr key={eye}>
                    <td className="px-3 py-4">
                      <p className="font-bold text-slate-800">
                        {eye.toUpperCase()}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-400">
                        {eye === "od"
                          ? "Kanan"
                          : "Kiri"}
                      </p>
                    </td>

                    {prescriptionFields.map(
                      (field) => (
                        <td
                          key={field}
                          className="px-2 py-3"
                        >
                          <input
                            type="text"
                            inputMode={
                              field === "axis"
                                ? "numeric"
                                : "decimal"
                            }
                            aria-label={`${eye.toUpperCase()} ${field.toUpperCase()}`}
                            value={
                              prescription[eye][field]
                            }
                            disabled={isLocked}
                            onChange={(event) =>
                              updatePrescription(
                                eye,
                                field,
                                event.target.value
                              )
                            }
                            placeholder="—"
                            className="w-full min-w-14 rounded-lg border border-slate-200 px-2 py-3 text-center text-sm outline-none transition focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10 disabled:bg-slate-50 disabled:text-slate-500"
                          />
                        </td>
                      )
                    )}
                  </tr>
                )
              )}
            </tbody>
          </table>
        </div>

        {/* Pupillary Distance */}

        <div className="mt-5">
          <label
            htmlFor="validation-pd"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Pupillary Distance (PD)
          </label>

          <div className="relative">
            <input
              id="validation-pd"
              type="text"
              inputMode="decimal"
              value={prescription.pd}
              disabled={isLocked}
              onChange={(event) =>
                updatePD(event.target.value)
              }
              placeholder="Contoh: 62"
              className={`${inputClass} pr-14`}
            />

            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
              mm
            </span>
          </div>
        </div>

        {!isLocked && (
          <button
            type="button"
            onClick={resetPrescription}
            className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-[#0F4C4A]"
          >
            <RotateCcw size={15} />
            Kembalikan Data Tersimpan
          </button>
        )}
      </div>

      {/* ============================ */}
      {/* HASIL PEMERIKSAAN OTOMATIS */}
      {/* ============================ */}

      <div className="mt-6">
        <h3 className="mb-3 font-semibold text-slate-900">
          Hasil Pemeriksaan Otomatis
        </h3>

        {validation.valid ? (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <CheckCircle2
              size={22}
              className="shrink-0 text-emerald-600"
            />

            <div>
              <h4 className="text-sm font-semibold text-emerald-800">
                Format dan Kelengkapan Sesuai
              </h4>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                Data telah memenuhi aturan
                pemeriksaan frontend.
                Cocokkan kembali dengan resep
                asli sebelum mengonfirmasi.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertCircle
                size={22}
                className="shrink-0 text-amber-600"
              />

              <div>
                <h4 className="text-sm font-semibold text-amber-800">
                  Ditemukan {validation.errors.length} Masalah
                </h4>

                <p className="mt-1 text-xs text-amber-700">
                  Lengkapi atau perbaiki data
                  berikut sebelum konfirmasi.
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-2">
              {validation.errors.map(
                (error, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-xs leading-relaxed text-amber-800"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />

                    {error}
                  </li>
                )
              )}
            </ul>
          </div>
        )}
      </div>

      {/* ============================ */}
      {/* KONFIRMASI ADMIN */}
      {/* ============================ */}

      {!isLocked && (
        <div className="mt-6 space-y-4">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) =>
                setConfirmed(
                  event.target.checked
                )
              }
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#0F4C4A]"
            />

            <span className="text-sm leading-relaxed text-slate-600">
              Saya telah mencocokkan data resep
              dengan catatan atau resep asli
              pelanggan dan menyetujui data
              untuk diteruskan ke laboratorium.
            </span>
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleRevision}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
            >
              <AlertCircle size={18} />

              Tandai Perlu Revisi
            </button>

            <button
              type="button"
              disabled={
                !validation.valid ||
                !confirmed
              }
              onClick={handleConfirm}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#17615E] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 size={18} />

              Konfirmasi Resep
            </button>
          </div>
        </div>
      )}

      {/* Resep yang sudah dikonfirmasi */}

      {order.validation === "Valid" && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-start gap-3">
            <ShieldCheck
              size={24}
              className="shrink-0 text-emerald-600"
            />

            <div>
              <h3 className="text-sm font-bold text-emerald-900">
                Resep Telah Dikonfirmasi
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                Data resep dikunci untuk menjaga
                konsistensi selama proses
                pengerjaan pesanan.
              </p>
            </div>
          </div>

          {order.status === "Proses Lab" && (
            <Link
              href={`/admin/lab?id=${encodeURIComponent(order.id)}`}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
            >
              Lihat Proses Lab

              <ArrowRight size={17} />
            </Link>
          )}
        </div>
      )}

      {/* Notifikasi hasil tindakan */}

      {message && (
        <div
          role="status"
          className={`mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm ${
            messageType === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {messageType === "success" ? (
            <CheckCircle2
              size={20}
              className="shrink-0"
            />
          ) : (
            <AlertCircle
              size={20}
              className="shrink-0"
            />
          )}

          <p className="flex-1 leading-relaxed">
            {message}
          </p>

          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}
    </section>
  );
}
