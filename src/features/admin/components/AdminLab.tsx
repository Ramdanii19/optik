
"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import {
  Wrench,
  Glasses,
  Search,
  CheckCircle2,
  Clock3,
  PackageCheck,
  Printer,
  ArrowRight,
  Scissors,
  ShieldCheck,
  Package,
  UserRound,
  ClipboardList,
  AlertCircle,
  Inbox,
  Truck,
  X,
} from "lucide-react";

import { useAdmin } from "../context/AdminContext";

import { printSPK } from "../utils/printSPK";

import type { AdminOrder } from "../types/admin";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10";

const labStages = [
  {
    title: "Pemotongan Lensa",
    description:
      "Lensa dipotong sesuai ukuran dan bentuk frame.",
    icon: Scissors,
  },
  {
    title: "Pemasangan Lensa ke Frame",
    description:
      "Lensa dipasang pada frame pilihan pelanggan.",
    icon: Glasses,
  },
  {
    title: "Quality Control",
    description:
      "Pemeriksaan kesesuaian resep, kondisi frame, dan hasil pemasangan.",
    icon: ShieldCheck,
  },
  {
    title: "Pengemasan",
    description:
      "Kacamata dibersihkan dan dikemas sebelum diserahkan kepada pelanggan.",
    icon: Package,
  },
];

type LabFilter =
  | "Semua"
  | "Proses Lab"
  | "Siap Kirim"
  | "Selesai";

function getProgress(order: AdminOrder) {
  if (
    order.status === "Siap Kirim" ||
    order.status === "Selesai"
  ) {
    return 100;
  }

  const stage = Math.max(
    0,
    Math.min(
      labStages.length,
      Math.trunc(order.labStage || 0)
    )
  );

  return Math.round(
    (stage / labStages.length) * 100
  );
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

export default function AdminLab() {
  const searchParams = useSearchParams();

  const requestedId = searchParams.get("id");

  return (
    <LabContent
      key={requestedId || "all"}
      initialId={requestedId}
    />
  );
}

function LabContent({
  initialId,
}: {
  initialId: string | null;
}) {
  const { orders } = useAdmin();

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<LabFilter>("Semua");

  const labOrders = orders.filter(
    (order) =>
      order.validation === "Valid" &&
      Boolean(order.prescription) &&
      (
        order.status === "Proses Lab" ||
        order.status === "Siap Kirim" ||
        order.status === "Selesai"
      )
  );

  const [selectedId, setSelectedId] =
    useState<string | null>(
      initialId ||
        labOrders.find(
          (order) =>
            order.status === "Proses Lab"
        )?.id ||
        labOrders[0]?.id ||
        null
    );

  const selectedOrder = labOrders.find(
    (order) => order.id === selectedId
  );

  const filteredOrders = labOrders.filter(
    (order) => {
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
        order.status === filter;

      return matchesSearch && matchesFilter;
    }
  );

  const statistics = [
    {
      label: "Sedang Diproses",
      value: labOrders.filter(
        (order) =>
          order.status === "Proses Lab"
      ).length,
      icon: Wrench,
      color: "bg-violet-50 text-violet-600",
      filter: "Proses Lab" as const,
    },
    {
      label: "Siap Kirim",
      value: labOrders.filter(
        (order) =>
          order.status === "Siap Kirim"
      ).length,
      icon: PackageCheck,
      color: "bg-blue-50 text-blue-600",
      filter: "Siap Kirim" as const,
    },
    {
      label: "Pesanan Selesai",
      value: labOrders.filter(
        (order) =>
          order.status === "Selesai"
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      filter: "Selesai" as const,
    },
  ];

  return (
    <div className="space-y-6">

      {/* Header halaman */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Proses Laboratorium
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Pantau dan kelola tahapan pengerjaan
            kacamata pelanggan.
          </p>
        </div>

        <Link
          href="/admin/validasi"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Validasi Resep
          <ArrowRight size={17} />
        </Link>
      </section>

      {/* Statistik laboratorium */}

      <section className="grid gap-4 sm:grid-cols-3">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.label}
              type="button"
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
                <Icon size={23} />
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

      {/* Informasi proses lab */}

      <section className="flex items-start gap-3 rounded-xl border border-[#0F4C4A]/10 bg-[#EAF3F1] p-4">
        <ShieldCheck
          size={23}
          className="shrink-0 text-[#0F4C4A]"
        />

        <div>
          <h2 className="text-sm font-semibold text-[#0F4C4A]">
            Pesanan Terverifikasi
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Hanya pesanan dengan resep yang
            telah dikonfirmasi oleh admin yang
            dapat masuk ke proses laboratorium.
          </p>
        </div>
      </section>

      <div className="grid items-start gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">

        {/* ============================ */}
        {/* DAFTAR PESANAN LAB */}
        {/* ============================ */}

        <section className={cardClass}>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Daftar Pengerjaan
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Pilih pesanan untuk melihat progress.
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
              aria-label="Cari pesanan lab"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Cari pesanan..."
              className={`${inputClass} pl-10`}
            />
          </div>

          {/* Filter */}

          <select
            aria-label="Filter status lab"
            value={filter}
            onChange={(event) =>
              setFilter(
                event.target.value as LabFilter
              )
            }
            className={`${inputClass} mt-3`}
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

          {/* Daftar pesanan */}

          <div className="mt-5 max-h-[650px] space-y-3 overflow-y-auto">
            {filteredOrders.map((order) => {
              const progress =
                getProgress(order);

              return (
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
                      <Glasses size={22} />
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
                        className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${getStatusStyle(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-[11px] text-slate-500">
                      <span>Progress</span>

                      <span>{progress}%</span>
                    </div>

                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#0F4C4A] transition-all"
                        style={{
                          width: `${progress}%`,
                        }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}

            {filteredOrders.length === 0 && (
              <div className="flex flex-col items-center py-12 text-center">
                <Inbox
                  size={36}
                  className="text-slate-300"
                />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  Tidak Ada Pesanan
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Belum ada pesanan pada filter ini.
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
            dari {labOrders.length} pesanan
          </p>
        </section>

        {/* ============================ */}
        {/* DETAIL PENGERJAAN */}
        {/* ============================ */}

        {selectedOrder ? (
          <LabDetail
            key={selectedOrder.id}
            order={selectedOrder}
          />
        ) : (
          <section className={cardClass}>
            <div className="flex min-h-96 flex-col items-center justify-center px-4 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Wrench size={36} />
              </div>

              <h2 className="mt-5 font-semibold text-slate-800">
                Belum Ada Pesanan Dipilih
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
                Pilih pesanan yang telah
                divalidasi untuk melihat tahapan
                pengerjaan laboratorium.
              </p>

              <Link
                href="/admin/validasi"
                className="mt-5 rounded-xl bg-[#0F4C4A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
              >
                Buka Validasi Resep
              </Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/* ==================================== */
/* DETAIL LABORATORIUM */
/* ==================================== */

function LabDetail({
  order,
}: {
  order: AdminOrder;
}) {
  const { updateOrder } = useAdmin();

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const isFinished =
    order.status === "Selesai";

  const isReady =
    order.status === "Siap Kirim";

  const currentStage =
    isFinished || isReady
      ? labStages.length
      : Math.max(
          0,
          Math.min(
            labStages.length,
            Math.trunc(order.labStage || 0)
          )
        );

  const progress = getProgress(order);

  const prescription = order.prescription;

  /* Menyelesaikan tahapan pengerjaan */

  const handleNextStage = () => {
    if (
      order.validation !== "Valid" ||
      !prescription ||
      order.status !== "Proses Lab"
    ) {
      return;
    }

    setError("");

    const nextStage = Math.min(
      currentStage + 1,
      labStages.length
    );

    if (nextStage >= labStages.length) {
      updateOrder(order.id, {
        labStage: labStages.length,
        status: "Siap Kirim",
      });

      setMessage(
        "Seluruh tahapan laboratorium selesai. Pesanan siap dikirim atau diserahkan kepada pelanggan."
      );
    } else {
      updateOrder(order.id, {
        labStage: nextStage,
        status: "Proses Lab",
      });

      setMessage(
        `${labStages[currentStage].title} berhasil diselesaikan.`
      );
    }
  };

  /* Menyelesaikan pesanan */

  const handleComplete = () => {
    if (order.status !== "Siap Kirim") {
      return;
    }

    updateOrder(order.id, {
      status: "Selesai",
      labStage: labStages.length,
    });

    setShowConfirmation(false);

    setMessage(
      "Pesanan berhasil ditandai selesai."
    );
  };

  /* Cetak surat perintah kerja */

  const handlePrint = () => {
    setError("");

    const opened = printSPK(order);

    if (!opened) {
      setError(
        "SPK tidak dapat dibuka. Pastikan resep sudah valid dan browser mengizinkan pop-up."
      );
    }
  };

  return (
    <section className={cardClass}>

      {/* Header detail */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
            <Wrench size={23} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Detail Pengerjaan
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              #{order.id}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(order.status)}`}
        >
          {order.status}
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
            Informasi Pesanan
          </h3>
        </div>

        <div className="grid gap-5 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          {[
            ["Nama Pelanggan", order.customer],
            ["Nomor WhatsApp", order.phone || "—"],
            ["Produk", order.product],
            ["Tanggal Pesanan", order.date],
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

      {/* ============================ */}
      {/* DATA RESEP */}
      {/* ============================ */}

      <div className="mt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Glasses
              size={21}
              className="text-[#0F4C4A]"
            />

            <h3 className="font-semibold text-slate-900">
              Resep Kacamata
            </h3>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 size={14} />
            Resep Valid
          </span>
        </div>

        {prescription && (
          <>
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[360px] text-center text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="px-3 py-4">
                      Mata
                    </th>

                    <th className="px-3 py-4">
                      SPH
                    </th>

                    <th className="px-3 py-4">
                      CYL
                    </th>

                    <th className="px-3 py-4">
                      AXIS
                    </th>

                    <th className="px-3 py-4">
                      ADD
                    </th>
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

                          <p className="text-[10px] text-slate-400">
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
                            {prescription[eye][field] ||
                              "—"}
                          </td>
                        ))}
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-sm text-slate-600">
                Pupillary Distance (PD)
              </span>

              <span className="font-bold text-[#0F4C4A]">
                {prescription.pd || "—"} mm
              </span>
            </div>
          </>
        )}

        <button
          type="button"
          onClick={handlePrint}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0F4C4A]/30 bg-[#EAF3F1] px-4 py-3 text-sm font-semibold text-[#0F4C4A] transition hover:bg-[#dcebe8]"
        >
          <Printer size={18} />
          Cetak Surat Perintah Kerja (SPK)
        </button>
      </div>

      {/* ============================ */}
      {/* PROGRESS PENGERJAAN */}
      {/* ============================ */}

      <div className="mt-7">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ClipboardList
              size={20}
              className="text-[#0F4C4A]"
            />

            <h3 className="font-semibold text-slate-900">
              Progress Pengerjaan
            </h3>
          </div>

          <span className="text-lg font-bold text-[#0F4C4A]">
            {progress}%
          </span>
        </div>

        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0F4C4A] transition-all duration-500"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {currentStage} dari {labStages.length}{" "}
          tahapan telah diselesaikan.
        </p>

        {/* Timeline pengerjaan */}

        <div className="mt-6">
          {labStages.map((stage, index) => {
            const Icon = stage.icon;

            const completed =
              index < currentStage;

            const active =
              index === currentStage &&
              order.status === "Proses Lab";

            return (
              <div
                key={stage.title}
                className="relative flex gap-4 pb-6 last:pb-0"
              >
                {index < labStages.length - 1 && (
                  <div
                    className={`absolute bottom-0 left-[21px] top-11 w-0.5 ${
                      completed
                        ? "bg-[#0F4C4A]"
                        : "bg-slate-200"
                    }`}
                  />
                )}

                <div
                  className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                    completed
                      ? "bg-[#0F4C4A] text-white"
                      : active
                        ? "border-2 border-[#0F4C4A] bg-[#EAF3F1] text-[#0F4C4A]"
                        : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {completed ? (
                    <CheckCircle2 size={22} />
                  ) : (
                    <Icon size={21} />
                  )}
                </div>

                <div
                  className={`flex-1 rounded-xl border p-4 ${
                    active
                      ? "border-[#0F4C4A]/20 bg-[#EAF3F1]"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-slate-800">
                      {stage.title}
                    </h4>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        completed
                          ? "bg-emerald-50 text-emerald-700"
                          : active
                            ? "bg-amber-50 text-amber-700"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {completed
                        ? "Selesai"
                        : active
                          ? "Sedang Dikerjakan"
                          : "Menunggu"}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {stage.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ============================ */}
      {/* AKSI PENGERJAAN */}
      {/* ============================ */}

      {order.status === "Proses Lab" && (
        <div className="mt-6">
          <div className="mb-4 flex items-start gap-3 rounded-xl bg-amber-50 p-4">
            <Clock3
              size={20}
              className="shrink-0 text-amber-600"
            />

            <p className="text-xs leading-relaxed text-amber-800">
              Pastikan tahapan pengerjaan saat
              ini benar-benar telah selesai
              sebelum melanjutkan ke tahapan
              berikutnya.
            </p>
          </div>

          <button
            type="button"
            onClick={handleNextStage}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-[#17615E]"
          >
            <CheckCircle2 size={19} />

            {currentStage === labStages.length - 1
              ? "Selesaikan Pengerjaan Lab"
              : "Selesaikan Tahapan Ini"}

            <ArrowRight size={17} />
          </button>
        </div>
      )}

      {/* Pesanan siap kirim */}

      {isReady && (
        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <div className="flex items-start gap-3">
            <Truck
              size={25}
              className="shrink-0 text-blue-600"
            />

            <div>
              <h3 className="font-bold text-blue-900">
                Pesanan Siap Kirim
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-blue-700">
                Seluruh tahapan pengerjaan
                telah selesai. Pesanan dapat
                dikirim atau diserahkan kepada
                pelanggan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setShowConfirmation(true)
            }
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
          >
            <PackageCheck size={19} />
            Tandai Pesanan Selesai
          </button>
        </div>
      )}

      {/* Pesanan selesai */}

      {isFinished && (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={26}
              className="shrink-0 text-emerald-600"
            />

            <div>
              <h3 className="font-bold text-emerald-900">
                Pesanan Telah Selesai
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-emerald-700">
                Seluruh proses pengerjaan
                pesanan ini telah diselesaikan.
              </p>
            </div>
          </div>

          <Link
            href="/admin/pesanan"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#0F4C4A] hover:underline"
          >
            Lihat Daftar Pesanan
            <ArrowRight size={16} />
          </Link>
        </div>
      )}

      {/* Notifikasi berhasil */}

      {message && (
        <div
          role="status"
          className="mt-5 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CheckCircle2
            size={20}
            className="shrink-0"
          />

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

      {/* Notifikasi error */}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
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

      {/* Konfirmasi penyelesaian pesanan */}

      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="complete-order-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <PackageCheck size={25} />
              </div>

              <button
                type="button"
                aria-label="Tutup konfirmasi"
                onClick={() =>
                  setShowConfirmation(false)
                }
                className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id="complete-order-title"
              className="mt-5 text-lg font-bold text-slate-900"
            >
              Selesaikan Pesanan?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Pastikan pesanan pelanggan{" "}
              <strong>{order.customer}</strong>{" "}
              telah diterima atau diserahkan
              kepada pelanggan sebelum
              menandainya sebagai selesai.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setShowConfirmation(false)
                }
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleComplete}
                className="rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
              >
                Ya, Selesaikan
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
