
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Download,
  Eye,
  X,
  ShoppingBag,
  Package,
  ClipboardCheck,
  CheckCircle2,
  Inbox,
  ArrowRight,
} from "lucide-react";

import { useAdmin } from "../context/AdminContext";
import {
  orderStatuses,
  statusStyles,
} from "../data/adminData";

import type { OrderStatus } from "../types/admin";

export default function AdminOrders() {
  const { orders, getOrder } = useAdmin();

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<OrderStatus | "Semua">("Semua");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const selectedOrder = selectedId
    ? getOrder(selectedId)
    : undefined;

  const filteredOrders = orders.filter((order) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch = [
      order.id,
      order.customer,
      order.product,
      order.phone,
    ].some((value) =>
      value.toLowerCase().includes(keyword)
    );

    const matchesStatus =
      statusFilter === "Semua" ||
      order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const statistics = [
    {
      label: "Total Pesanan",
      value: orders.length,
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
      filter: "Semua" as const,
    },
    {
      label: "Pesanan Baru",
      value: orders.filter(
        (order) => order.status === "Baru"
      ).length,
      icon: Package,
      color: "bg-violet-50 text-violet-600",
      filter: "Baru" as const,
    },
    {
      label: "Perlu Validasi",
      value: orders.filter(
        (order) => order.status === "Perlu Validasi"
      ).length,
      icon: ClipboardCheck,
      color: "bg-amber-50 text-amber-600",
      filter: "Perlu Validasi" as const,
    },
    {
      label: "Pesanan Selesai",
      value: orders.filter(
        (order) => order.status === "Selesai"
      ).length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      filter: "Selesai" as const,
    },
  ];

  useEffect(() => {
    if (!selectedId) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedId(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [selectedId]);

  const exportCSV = () => {
    const escapeCSV = (value: string) => {
      const safeValue =
        /^\s*[=+\-@]/.test(value) ||
        /^[\t\r\n]/.test(value)
          ? "'" + value
          : value;

      return `"${safeValue.replace(/"/g, '""')}"`;
    };

    const headers = [
      "Nomor Pesanan",
      "Nama Pelanggan",
      "Produk",
      "Tanggal",
      "Status Pesanan",
      "Status Validasi",
    ];

    const rows = filteredOrders.map((order) => [
      order.id,
      order.customer,
      order.product,
      order.date,
      order.status,
      order.validation,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map(escapeCSV).join(";")
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Laporan-Pesanan-Optik-ABC.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.setTimeout(
      () => URL.revokeObjectURL(url),
      1000
    );
  };

  return (
    <div className="space-y-6">
      {/* Header halaman */}
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Daftar Pesanan
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola dan pantau seluruh pesanan
            pelanggan Optik ABC.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={exportCSV}
            disabled={filteredOrders.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Download size={17} />
            Export CSV
          </button>

          <Link
            href="/admin/catat"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#17615E]"
          >
            <Plus size={18} />
            Catat Pesanan
          </Link>
        </div>
      </section>

      {/* Statistik pesanan */}
      <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.label}
              onClick={() =>
                setStatusFilter(item.filter)
              }
              className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition hover:shadow-md ${
                statusFilter === item.filter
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

      {/* Tabel pesanan */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-slate-900">
            Seluruh Pesanan
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Daftar pesanan dan status pengerjaan
            pelanggan.
          </p>

          {/* Search dan filter */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                aria-label="Cari pesanan"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Cari nomor pesanan, pelanggan, atau produk..."
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10"
              />
            </div>

            <select
              aria-label="Filter status pesanan"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as
                    | OrderStatus
                    | "Semua"
                )
              }
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-[#0F4C4A]"
            >
              <option value="Semua">
                Semua Status
              </option>

              {orderStatuses.map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {status}
                </option>
              ))}
            </select>

            {(search || statusFilter !== "Semua") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("Semua");
                }}
                className="rounded-xl px-4 py-3 text-sm font-medium text-[#0F4C4A] hover:bg-[#EAF3F1]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-5 py-4">
                  No. Pesanan
                </th>
                <th className="px-5 py-4">
                  Pelanggan
                </th>
                <th className="px-5 py-4">
                  Produk
                </th>
                <th className="px-5 py-4">
                  Tanggal
                </th>
                <th className="px-5 py-4">
                  Status
                </th>
                <th className="px-5 py-4">
                  Validasi
                </th>
                <th className="px-5 py-4 text-center">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4 font-semibold text-[#0F4C4A]">
                    #{order.id}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {order.customer}
                    </p>

                    {order.phone && (
                      <p className="mt-1 text-xs text-slate-500">
                        {order.phone}
                      </p>
                    )}
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {order.product}
                  </td>

                  <td className="px-5 py-4 text-slate-500">
                    {order.date}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${
                        order.validation === "Valid"
                          ? "bg-emerald-50 text-emerald-700"
                          : order.validation === "Perlu Revisi"
                            ? "bg-red-50 text-red-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {order.validation}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedId(order.id)
                      }
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0F4C4A] transition hover:border-[#0F4C4A] hover:bg-[#EAF3F1]"
                    >
                      <Eye size={16} />
                      Detail
                    </button>
                  </td>
                </tr>
              ))}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <div className="flex flex-col items-center py-16">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Inbox size={27} />
                      </div>

                      <p className="mt-4 font-semibold text-slate-700">
                        Pesanan tidak ditemukan
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Coba gunakan kata kunci
                        atau filter lainnya.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
          Menampilkan {filteredOrders.length} dari{" "}
          {orders.length} pesanan
        </div>
      </section>

      {/* Modal detail pesanan */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedId(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-detail-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-6">
              <div>
                <h2
                  id="order-detail-title"
                  className="text-xl font-bold text-slate-900"
                >
                  Detail Pesanan
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  #{selectedOrder.id}
                </p>
              </div>

              <button
                type="button"
                aria-label="Tutup detail"
                onClick={() =>
                  setSelectedId(null)
                }
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            <div className="space-y-6 p-6">
              {/* Informasi pelanggan */}
              <div>
                <h3 className="mb-4 font-semibold text-slate-900">
                  Informasi Pesanan
                </h3>

                <div className="grid grid-cols-2 gap-5 rounded-xl bg-slate-50 p-5">
                  {[
                    [
                      "Nama Pelanggan",
                      selectedOrder.customer,
                    ],
                    [
                      "Nomor WhatsApp",
                      selectedOrder.phone || "—",
                    ],
                    [
                      "Produk",
                      selectedOrder.product,
                    ],
                    [
                      "Tanggal Pesanan",
                      selectedOrder.date,
                    ],
                    [
                      "Status Pesanan",
                      selectedOrder.status,
                    ],
                    [
                      "Status Validasi",
                      selectedOrder.validation,
                    ],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <p className="text-xs text-slate-500">
                        {label}
                      </p>

                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Catatan */}
              <div>
                <h3 className="mb-3 font-semibold text-slate-900">
                  Catatan Pesanan
                </h3>

                <p className="whitespace-pre-wrap rounded-xl border border-slate-200 p-4 text-sm leading-relaxed text-slate-600">
                  {selectedOrder.notes ||
                    "Belum ada catatan pesanan."}
                </p>
              </div>

              {/* Resep */}
              <div>
                <h3 className="mb-3 font-semibold text-slate-900">
                  Data Resep Kacamata
                </h3>

                {selectedOrder.prescription ? (
                  <>
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full text-center text-sm">
                        <thead className="bg-slate-50 text-xs text-slate-500">
                          <tr>
                            {[
                              "Mata",
                              "SPH",
                              "CYL",
                              "AXIS",
                              "ADD",
                            ].map((label) => (
                              <th
                                key={label}
                                className="px-3 py-3"
                              >
                                {label}
                              </th>
                            ))}
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                          {(["od", "os"] as const).map(
                            (eye) => {
                              const prescription =
                                selectedOrder.prescription![eye];

                              return (
                                <tr key={eye}>
                                  <td className="px-3 py-3 font-semibold">
                                    {eye.toUpperCase()}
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
                                      className="px-3 py-3 text-slate-600"
                                    >
                                      {prescription[field] ||
                                        "—"}
                                    </td>
                                  ))}
                                </tr>
                              );
                            }
                          )}
                        </tbody>
                      </table>
                    </div>

                    <p className="mt-3 text-sm text-slate-600">
                      Pupil Distance (PD):{" "}
                      <strong>
                        {selectedOrder.prescription.pd
                          ? `${selectedOrder.prescription.pd} mm`
                          : "—"}
                      </strong>
                    </p>
                  </>
                ) : (
                  <div className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                    Data resep belum tersedia.
                    Masukkan catatan pesanan terlebih
                    dahulu.
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 p-6">
              <button
                type="button"
                onClick={() =>
                  setSelectedId(null)
                }
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Tutup
              </button>

              {selectedOrder.validation !== "Valid" && (
                <Link
                  href={
                    selectedOrder.prescription
                      ? `/admin/validasi?id=${encodeURIComponent(selectedOrder.id)}`
                      : `/admin/catat?id=${encodeURIComponent(selectedOrder.id)}`
                  }
                  onClick={() =>
                    setSelectedId(null)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#17615E]"
                >
                  {selectedOrder.prescription
                    ? "Validasi Resep"
                    : "Catat Resep"}
                  <ArrowRight size={17} />
                </Link>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
