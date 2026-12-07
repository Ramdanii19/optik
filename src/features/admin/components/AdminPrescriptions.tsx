
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  FileText,
  ClipboardCheck,
  Search,
  Users,
  Glasses,
  Download,
  Printer,
  Eye,
  X,
  Inbox,
  ShieldCheck,
  History,
  UserRound,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

import { useAdmin } from "../context/AdminContext";

import { printPrescription } from "../utils/printPrescription";

import { exportPrescriptions } from "../utils/exportPrescriptions";

import type { AdminOrder } from "../types/admin";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10";

type PrescriptionFilter =
  | "Semua"
  | "Proses Lab"
  | "Siap Kirim"
  | "Selesai";

function normalizePhone(phone: string) {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("0")) {
    return "62" + digits.slice(1);
  }

  return digits;
}

function getCustomerKey(order: AdminOrder) {
  const phone = normalizePhone(
    order.phone || ""
  );

  return phone
    ? `phone:${phone}`
    : `order:${order.id}`;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "Proses Lab":
      return "bg-violet-50 text-violet-700";

    case "Siap Kirim":
      return "bg-blue-50 text-blue-700";

    case "Selesai":
      return "bg-emerald-50 text-emerald-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default function AdminPrescriptions() {
  const { orders } = useAdmin();

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<PrescriptionFilter>("Semua");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState<"success" | "error">("success");

  /* ==================================== */
  /* DATA RESEP YANG SUDAH DIVALIDASI */
  /* ==================================== */

  const prescriptions = orders.filter(
    (order) =>
      order.validation === "Valid" &&
      Boolean(order.prescription)
  );

  const totalCustomers = new Set(
    prescriptions.map(getCustomerKey)
  ).size;

  const filteredPrescriptions =
    prescriptions.filter((order) => {
      const keyword = search
        .trim()
        .toLowerCase();

      const matchesSearch = [
        order.id,
        order.customer,
        order.phone || "",
        order.product,
      ].some((value) =>
        value.toLowerCase().includes(keyword)
      );

      const matchesFilter =
        filter === "Semua" ||
        order.status === filter;

      return matchesSearch && matchesFilter;
    });

  const selectedOrder = prescriptions.find(
    (order) => order.id === selectedId
  );

  const statistics = [
    {
      label: "Total Resep",
      value: prescriptions.length,
      icon: FileText,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Resep Tervalidasi",
      value: prescriptions.length,
      icon: ClipboardCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Pelanggan",
      value: totalCustomers,
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
  ];

  /* ==================================== */
  /* EXPORT CSV */
  /* ==================================== */

  const handleExport = () => {
    const exported = exportPrescriptions(
      filteredPrescriptions
    );

    if (exported) {
      setMessageType("success");

      setMessage(
        "File CSV telah dibuat dan proses unduhan dimulai."
      );
    } else {
      setMessageType("error");

      setMessage(
        "Tidak ada data resep yang dapat diekspor."
      );
    }
  };

  return (
    <div className="space-y-6">

      {/* Header halaman */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Data Resep Pelanggan
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola dan telusuri riwayat resep
            kacamata pelanggan yang telah
            tervalidasi.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={
            filteredPrescriptions.length === 0
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#17615E] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={18} />

          Export CSV
        </button>
      </section>

      {/* Statistik */}

      <section className="grid gap-4 sm:grid-cols-3">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className={cardClass}
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
              >
                <Icon size={23} />
              </div>

              <p className="mt-4 text-sm text-slate-500">
                {item.label}
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          );
        })}
      </section>

      {/* Informasi data resep */}

      <section className="flex items-start gap-3 rounded-xl border border-[#0F4C4A]/10 bg-[#EAF3F1] p-4">
        <ShieldCheck
          size={23}
          className="shrink-0 text-[#0F4C4A]"
        />

        <div>
          <h2 className="text-sm font-semibold text-[#0F4C4A]">
            Arsip Resep Tervalidasi
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Data resep pada halaman ini berasal
            dari pesanan yang telah dikonfirmasi
            melalui proses validasi. Resep
            ditampilkan sebagai arsip dan tidak
            dapat diubah langsung.
          </p>
        </div>
      </section>

      {/* Notifikasi */}

      {message && (
        <div
          role="status"
          className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${
            messageType === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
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

          <p className="flex-1">{message}</p>

          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* ==================================== */}
      {/* TABEL DATA RESEP */}
      {/* ==================================== */}

      <section className={cardClass}>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Daftar Resep Pelanggan
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Cari dan lihat detail resep pelanggan.
          </p>
        </div>

        {/* Pencarian dan filter */}

        <div className="mt-5 flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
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
              placeholder="Cari nama, nomor pesanan, WhatsApp..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            aria-label="Filter status pesanan"
            value={filter}
            onChange={(event) =>
              setFilter(
                event.target.value as PrescriptionFilter
              )
            }
            className={`${inputClass} lg:w-48`}
          >
            <option value="Semua">
              Semua Status
            </option>

            <option value="Proses Lab">
              Proses Lab
            </option>

            <option value="Siap Kirim">
              Siap Kirim
            </option>

            <option value="Selesai">
              Selesai
            </option>
          </select>

          {(search || filter !== "Semua") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("Semua");
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw size={16} />

              Reset
            </button>
          )}
        </div>

        {/* Tabel */}

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-4">
                  Nomor Resep
                </th>

                <th className="px-4 py-4">
                  Pelanggan
                </th>

                <th className="px-4 py-4">
                  Produk
                </th>

                <th className="px-4 py-4">
                  Tanggal Pesanan
                </th>

                <th className="px-4 py-4">
                  Validasi
                </th>

                <th className="px-4 py-4">
                  Status Pesanan
                </th>

                <th className="px-4 py-4 text-center">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredPrescriptions.map(
                (order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#0F4C4A]">
                        RX-{order.id}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        #{order.id}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF3F1] font-semibold text-[#0F4C4A]">
                          {order.customer
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {order.customer}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {order.phone || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {order.product}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      {order.date}
                    </td>

                    <td className="px-4 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 size={13} />

                        Valid
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="Lihat detail resep"
                          aria-label={`Lihat resep ${order.customer}`}
                          onClick={() =>
                            setSelectedId(order.id)
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#0F4C4A] hover:bg-[#EAF3F1] hover:text-[#0F4C4A]"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          type="button"
                          title="Cetak resep"
                          aria-label={`Cetak resep ${order.customer}`}
                          onClick={() => {
                            const opened =
                              printPrescription(order);

                            if (!opened) {
                              setMessageType("error");

                              setMessage(
                                "Dokumen tidak dapat dibuka. Pastikan browser mengizinkan pop-up."
                              );
                            }
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-[#0F4C4A] hover:bg-[#EAF3F1] hover:text-[#0F4C4A]"
                        >
                          <Printer size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          {/* Empty state */}

          {filteredPrescriptions.length === 0 && (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Inbox size={30} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-800">
                Tidak Ada Data Resep
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {prescriptions.length === 0
                  ? "Belum ada resep yang dikonfirmasi melalui halaman validasi."
                  : "Tidak ada resep yang sesuai dengan pencarian atau filter."}
              </p>

              {prescriptions.length === 0 ? (
                <Link
                  href="/admin/validasi"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white"
                >
                  Buka Validasi Resep

                  <ArrowRight size={16} />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("Semua");
                  }}
                  className="mt-4 text-sm font-semibold text-[#0F4C4A]"
                >
                  Reset Pencarian
                </button>
              )}
            </div>
          )}
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Menampilkan {filteredPrescriptions.length}{" "}
          dari {prescriptions.length} data resep
        </p>
      </section>

      {/* Modal detail resep */}

      {selectedOrder && (
        <PrescriptionDetail
          key={selectedOrder.id}
          order={selectedOrder}
          prescriptions={prescriptions}
          onClose={() => setSelectedId(null)}
          onSelect={setSelectedId}
        />
      )}
    </div>
  );
}

/* ==================================== */
/* MODAL DETAIL RESEP PELANGGAN */
/* ==================================== */

function PrescriptionDetail({
  order,
  prescriptions,
  onClose,
  onSelect,
}: {
  order: AdminOrder;
  prescriptions: AdminOrder[];
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  const [error, setError] = useState("");

  const rx = order.prescription;

  const phone = normalizePhone(
    order.phone || ""
  );

  const history = phone
    ? prescriptions.filter(
        (item) =>
          item.id !== order.id &&
          normalizePhone(item.phone || "") ===
            phone
      )
    : [];

  if (!rx) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="prescription-title"
        onClick={(event) =>
          event.stopPropagation()
        }
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >

        {/* Header modal */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
              <FileText size={23} />
            </div>

            <div>
              <h2
                id="prescription-title"
                className="text-lg font-bold text-slate-900"
              >
                Detail Resep Pelanggan
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                RX-{order.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup detail resep"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">

          {/* Informasi pelanggan */}

          <section>
            <div className="mb-4 flex items-center gap-2">
              <UserRound
                size={20}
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
                ["Nomor Pesanan", order.id],
                ["Tanggal Pesanan", order.date],
                ["Produk", order.product],
                ["Status Pesanan", order.status],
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
          </section>

          {/* Data resep */}

          <section>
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

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <ShieldCheck size={15} />

                Resep Valid
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[360px] text-center text-sm">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
                  <tr>
                    {[
                      "Mata",
                      "SPH",
                      "CYL",
                      "AXIS",
                      "ADD",
                    ].map((field) => (
                      <th
                        key={field}
                        className="px-3 py-4"
                      >
                        {field}
                      </th>
                    ))}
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

                        {(
                          [
                            "sph",
                            "cyl",
                            "axis",
                            "add",
                          ] as const
                        ).map((field) => (
                          <td
                            key={field}
                            className="px-3 py-4 font-medium text-slate-700"
                          >
                            {rx[eye][field] || "—"}
                          </td>
                        ))}
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-[#EAF3F1] px-4 py-3">
              <span className="text-sm font-medium text-slate-600">
                Pupillary Distance (PD)
              </span>

              <span className="font-bold text-[#0F4C4A]">
                {rx.pd || "—"} mm
              </span>
            </div>
          </section>

          {/* Catatan pesanan */}

          <section>
            <div className="mb-3 flex items-center gap-2">
              <FileText
                size={19}
                className="text-[#0F4C4A]"
              />

              <h3 className="font-semibold text-slate-900">
                Catatan Pesanan
              </h3>
            </div>

            <div className="max-h-48 overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
              {order.notes ||
                "Tidak ada catatan tambahan."}
            </div>
          </section>

          {/* ==================================== */}
          {/* RIWAYAT RESEP */}
          {/* ==================================== */}

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <History
                  size={21}
                  className="text-[#0F4C4A]"
                />

                <h3 className="font-semibold text-slate-900">
                  Riwayat Resep Lainnya
                </h3>
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {history.length} resep
              </span>
            </div>

            {history.length > 0 ? (
              <div className="space-y-3">
                {history.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() =>
                      onSelect(item.id)
                    }
                    className="flex w-full items-center gap-3 rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#0F4C4A] hover:bg-[#EAF3F1]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
                      <FileText size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-800">
                        RX-{item.id}
                      </p>

                      <p className="mt-1 truncate text-xs text-slate-500">
                        {item.product}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.date}
                      </p>
                    </div>

                    <ArrowRight
                      size={18}
                      className="shrink-0 text-slate-400"
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center">
                <History
                  size={28}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-3 text-sm text-slate-500">
                  {phone
                    ? "Belum ada resep lain dengan nomor WhatsApp yang sama."
                    : "Riwayat tidak dapat dicocokkan karena nomor WhatsApp belum tersedia."}
                </p>
              </div>
            )}

            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Riwayat sementara dicocokkan
              berdasarkan nomor WhatsApp.
              Pastikan identitas pelanggan
              sebelum menggunakan data resep lama.
            </p>
          </section>

          {/* Pesan error */}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={19}
                className="shrink-0"
              />

              {error}
            </div>
          )}

          {/* Tombol aksi */}

          <div className="grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Tutup
            </button>

            <button
              type="button"
              onClick={() => {
                setError("");

                const opened =
                  printPrescription(order);

                if (!opened) {
                  setError(
                    "Dokumen tidak dapat dibuka. Izinkan pop-up pada browser."
                  );
                }
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
            >
              <Printer size={18} />

              Cetak Salinan Resep
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
