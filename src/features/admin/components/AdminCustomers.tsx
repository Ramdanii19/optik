
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Users,
  UserPlus,
  Repeat,
  ClipboardCheck,
  Search,
  Download,
  Eye,
  X,
  UserRound,
  Phone,
  ShoppingBag,
  FileText,
  Glasses,
  History,
  CheckCircle2,
  ArrowRight,
  Printer,
  Inbox,
  RotateCcw,
  AlertCircle,
} from "lucide-react";

import { useAdmin } from "../context/AdminContext";

import {
  buildCustomers,
  exportCustomers,
  getInitials,
  normalizePhone,
  type CustomerRecord,
} from "../utils/customerUtils";

import { printPrescription } from "../utils/printPrescription";

import { statusStyles } from "../data/adminData";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10";

type CustomerFilter =
  | "Semua"
  | "Pelanggan Baru"
  | "Pelanggan Berulang"
  | "Memiliki Resep";

type DetailTab =
  | "pesanan"
  | "resep";

export default function AdminCustomers() {
  const { orders } = useAdmin();

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState<CustomerFilter>("Semua");

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [message, setMessage] =
    useState("");

  /* ==================================== */
  /* PENGELOMPOKAN DATA PELANGGAN */
  /* ==================================== */

  const customers = buildCustomers(orders);

  const newCustomers = customers.filter(
    (customer) =>
      customer.totalOrders === 1
  );

  const repeatCustomers = customers.filter(
    (customer) =>
      customer.totalOrders > 1
  );

  const customersWithPrescription =
    customers.filter(
      (customer) =>
        customer.totalPrescriptions > 0
    );

  const filteredCustomers =
    customers.filter((customer) => {
      const keyword = search
        .trim()
        .toLowerCase();

      const phoneKeyword =
        normalizePhone(search);

      const matchesSearch =
        customer.name
          .toLowerCase()
          .includes(keyword) ||
        customer.phone.includes(keyword) ||
        (
          phoneKeyword.length > 0 &&
          normalizePhone(customer.phone)
            .includes(phoneKeyword)
        ) ||
        customer.orders.some((order) =>
          order.id
            .toLowerCase()
            .includes(keyword)
        );

      let matchesFilter = true;

      if (filter === "Pelanggan Baru") {
        matchesFilter =
          customer.totalOrders === 1;
      }

      if (filter === "Pelanggan Berulang") {
        matchesFilter =
          customer.totalOrders > 1;
      }

      if (filter === "Memiliki Resep") {
        matchesFilter =
          customer.totalPrescriptions > 0;
      }

      return (
        matchesSearch && matchesFilter
      );
    });

  const selectedCustomer = customers.find(
    (customer) =>
      customer.id === selectedId
  );

  /* ==================================== */
  /* STATISTIK */
  /* ==================================== */

  const statistics = [
    {
      label: "Total Pelanggan",
      value: customers.length,
      description: "Seluruh data pelanggan",
      icon: Users,
      color: "bg-[#EAF3F1] text-[#0F4C4A]",
      filter: "Semua" as const,
    },
    {
      label: "Pelanggan Baru",
      value: newCustomers.length,
      description: "Memiliki satu pesanan",
      icon: UserPlus,
      color: "bg-blue-50 text-blue-600",
      filter: "Pelanggan Baru" as const,
    },
    {
      label: "Pelanggan Berulang",
      value: repeatCustomers.length,
      description: "Lebih dari satu pesanan",
      icon: Repeat,
      color: "bg-violet-50 text-violet-600",
      filter: "Pelanggan Berulang" as const,
    },
    {
      label: "Memiliki Resep",
      value: customersWithPrescription.length,
      description: "Memiliki resep tervalidasi",
      icon: ClipboardCheck,
      color: "bg-emerald-50 text-emerald-600",
      filter: "Memiliki Resep" as const,
    },
  ];

  const handleExport = () => {
    const exported = exportCustomers(
      filteredCustomers
    );

    if (exported) {
      setMessage(
        "File CSV pelanggan telah dibuat dan proses unduhan dimulai."
      );
    }
  };

  return (
    <div className="space-y-6">

      {/* ============================ */}
      {/* HEADER HALAMAN */}
      {/* ============================ */}

      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Daftar Pelanggan
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Kelola informasi pelanggan,
            riwayat pesanan, dan data resep
            kacamata.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          disabled={
            filteredCustomers.length === 0
          }
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#17615E] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download size={18} />
          Export CSV
        </button>
      </section>

      {/* ============================ */}
      {/* STATISTIK PELANGGAN */}
      {/* ============================ */}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

              <p className="mt-4 text-sm font-medium text-slate-500">
                {item.label}
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900">
                {item.value}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                {item.description}
              </p>
            </button>
          );
        })}
      </section>

      {/* Informasi data pelanggan */}

      <section className="flex items-start gap-3 rounded-xl border border-[#0F4C4A]/10 bg-[#EAF3F1] p-4">
        <Users
          size={23}
          className="shrink-0 text-[#0F4C4A]"
        />

        <div>
          <h2 className="text-sm font-semibold text-[#0F4C4A]">
            Data Pelanggan Terintegrasi
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Informasi pelanggan diambil secara
            otomatis dari data pesanan yang
            tercatat dalam sistem. Pesanan
            dengan nomor WhatsApp yang sama
            dikelompokkan dalam satu profil
            pelanggan sementara.
          </p>
        </div>
      </section>

      {/* Notifikasi export */}

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700"
        >
          <CheckCircle2
            size={20}
            className="shrink-0"
          />

          <p className="flex-1">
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

      {/* ============================ */}
      {/* TABEL PELANGGAN */}
      {/* ============================ */}

      <section className={cardClass}>
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Data Pelanggan
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Cari dan lihat informasi pelanggan
            Optik ABC.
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
              aria-label="Cari pelanggan"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Cari nama, WhatsApp, atau nomor pesanan..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            aria-label="Filter pelanggan"
            value={filter}
            onChange={(event) =>
              setFilter(
                event.target.value as CustomerFilter
              )
            }
            className={`${inputClass} lg:w-56`}
          >
            <option value="Semua">
              Semua Pelanggan
            </option>

            <option value="Pelanggan Baru">
              Pelanggan Baru
            </option>

            <option value="Pelanggan Berulang">
              Pelanggan Berulang
            </option>

            <option value="Memiliki Resep">
              Memiliki Resep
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

        {/* Tabel data pelanggan */}

        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-500">
              <tr>
                <th className="px-4 py-4">
                  Nama Pelanggan
                </th>

                <th className="px-4 py-4">
                  Nomor WhatsApp
                </th>

                <th className="px-4 py-4 text-center">
                  Total Pesanan
                </th>

                <th className="px-4 py-4 text-center">
                  Pesanan Selesai
                </th>

                <th className="px-4 py-4 text-center">
                  Resep Valid
                </th>

                <th className="px-4 py-4">
                  Kategori
                </th>

                <th className="px-4 py-4 text-center">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredCustomers.map(
                (customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* Nama pelanggan */}

                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF3F1] text-sm font-bold text-[#0F4C4A]">
                          {getInitials(
                            customer.name
                          )}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {customer.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Pelanggan Optik ABC
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* WhatsApp */}

                    <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                      {customer.phone ||
                        "Belum tersedia"}
                    </td>

                    {/* Total pesanan */}

                    <td className="px-4 py-4 text-center font-semibold text-slate-800">
                      {customer.totalOrders}
                    </td>

                    {/* Pesanan selesai */}

                    <td className="px-4 py-4 text-center font-semibold text-emerald-600">
                      {customer.completedOrders}
                    </td>

                    {/* Total resep */}

                    <td className="px-4 py-4 text-center">
                      <span className="inline-flex min-w-8 items-center justify-center rounded-lg bg-[#EAF3F1] px-2 py-1 text-xs font-semibold text-[#0F4C4A]">
                        {customer.totalPrescriptions}
                      </span>
                    </td>

                    {/* Kategori pelanggan */}

                    <td className="px-4 py-4">
                      <span
                        className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
                          customer.totalOrders > 1
                            ? "bg-violet-50 text-violet-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {customer.totalOrders > 1
                          ? "Berulang"
                          : "Baru"}
                      </span>
                    </td>

                    {/* Tombol detail */}

                    <td className="px-4 py-4">
                      <div className="flex justify-center">
                        <button
                          type="button"
                          title="Lihat detail pelanggan"
                          aria-label={`Lihat detail ${customer.name}`}
                          onClick={() =>
                            setSelectedId(
                              customer.id
                            )
                          }
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-[#0F4C4A] hover:bg-[#EAF3F1] hover:text-[#0F4C4A]"
                        >
                          <Eye size={16} />
                          Detail
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              )}
            </tbody>
          </table>

          {/* Empty state */}

          {filteredCustomers.length === 0 && (
            <div className="flex flex-col items-center px-4 py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Inbox size={30} />
              </div>

              <h3 className="mt-4 font-semibold text-slate-800">
                Tidak Ada Data Pelanggan
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {customers.length === 0
                  ? "Belum ada pelanggan yang tercatat dalam sistem."
                  : "Tidak ada pelanggan yang sesuai dengan pencarian atau filter."}
              </p>

              {customers.length === 0 ? (
                <Link
                  href="/admin/catat"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white"
                >
                  Catat Pesanan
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
          Menampilkan {filteredCustomers.length}{" "}
          dari {customers.length} pelanggan
        </p>
      </section>

      {/* Modal detail pelanggan */}

      {selectedCustomer && (
        <CustomerDetail
          key={selectedCustomer.id}
          customer={selectedCustomer}
          onClose={() =>
            setSelectedId(null)
          }
        />
      )}
    </div>
  );
}

/* ==================================== */
/* MODAL DETAIL PELANGGAN */
/* ==================================== */

function CustomerDetail({
  customer,
  onClose,
}: {
  customer: CustomerRecord;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] =
    useState<DetailTab>("pesanan");

  const [expandedPrescription, setExpandedPrescription] =
    useState<string | null>(null);

  const [error, setError] = useState("");

  const prescriptions =
    customer.orders.filter(
      (order) =>
        order.validation === "Valid" &&
        Boolean(order.prescription)
    );

  useEffect(() => {
    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="customer-detail-title"
        onClick={(event) =>
          event.stopPropagation()
        }
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-xl"
      >

        {/* Header modal */}

        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
              <UserRound size={23} />
            </div>

            <div>
              <h2
                id="customer-detail-title"
                className="text-lg font-bold text-slate-900"
              >
                Detail Pelanggan
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Informasi dan riwayat pelanggan
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Tutup detail pelanggan"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">

          {/* ============================ */}
          {/* PROFIL PELANGGAN */}
          {/* ============================ */}

          <section className="rounded-2xl bg-[#EAF3F1] p-5">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#0F4C4A] text-xl font-bold text-white">
                {getInitials(customer.name)}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-xl font-bold text-[#0F4C4A]">
                  {customer.name}
                </h3>

                <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <Phone size={15} />

                  {customer.phone ||
                    "Nomor WhatsApp belum tersedia"}
                </div>

                <span className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0F4C4A]">
                  {customer.totalOrders > 1
                    ? "Pelanggan Berulang"
                    : "Pelanggan Baru"}
                </span>
              </div>
            </div>
          </section>

          {/* Statistik pelanggan */}

          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              {
                label: "Total Pesanan",
                value: customer.totalOrders,
                icon: ShoppingBag,
                color: "text-blue-600",
              },
              {
                label: "Pesanan Selesai",
                value: customer.completedOrders,
                icon: CheckCircle2,
                color: "text-emerald-600",
              },
              {
                label: "Resep Valid",
                value: customer.totalPrescriptions,
                icon: FileText,
                color: "text-[#0F4C4A]",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <Icon
                    size={20}
                    className={item.color}
                  />

                  <p className="mt-3 text-xs text-slate-500">
                    {item.label}
                  </p>

                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </section>

          {/* ============================ */}
          {/* TAB RIWAYAT */}
          {/* ============================ */}

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5">
            <button
              type="button"
              onClick={() =>
                setActiveTab("pesanan")
              }
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                activeTab === "pesanan"
                  ? "bg-white text-[#0F4C4A] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <ShoppingBag size={17} />
              Riwayat Pesanan
            </button>

            <button
              type="button"
              onClick={() =>
                setActiveTab("resep")
              }
              className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition sm:text-sm ${
                activeTab === "resep"
                  ? "bg-white text-[#0F4C4A] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Glasses size={17} />
              Riwayat Resep
            </button>
          </div>

          {/* ============================ */}
          {/* RIWAYAT PESANAN */}
          {/* ============================ */}

          {activeTab === "pesanan" && (
            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <History
                    size={20}
                    className="text-[#0F4C4A]"
                  />

                  <h3 className="font-semibold text-slate-900">
                    Riwayat Pesanan
                  </h3>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {customer.orders.length} pesanan
                </span>
              </div>

              <div className="space-y-3">
                {customer.orders.map(
                  (order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
                            <ShoppingBag size={20} />
                          </div>

                          <div>
                            <p className="text-sm font-bold text-[#0F4C4A]">
                              #{order.id}
                            </p>

                            <p className="mt-1 text-sm font-medium text-slate-800">
                              {order.product}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {order.date}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[order.status]
                          }`}
                        >
                          {order.status}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <span className="text-xs text-slate-500">
                          Validasi:{" "}

                          <strong
                            className={
                              order.validation === "Valid"
                                ? "text-emerald-600"
                                : "text-amber-600"
                            }
                          >
                            {order.validation}
                          </strong>
                        </span>

                        {order.validation === "Valid" ? (
                          <Link
                            href={`/admin/lab?id=${encodeURIComponent(
                              order.id
                            )}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C4A] hover:underline"
                          >
                            Lihat Pengerjaan
                            <ArrowRight size={14} />
                          </Link>
                        ) : (
                          <Link
                            href={
                              order.prescription
                                ? `/admin/validasi?id=${encodeURIComponent(
                                    order.id
                                  )}`
                                : `/admin/catat?id=${encodeURIComponent(
                                    order.id
                                  )}`
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C4A] hover:underline"
                          >
                            {order.prescription
                              ? "Lihat Validasi"
                              : "Lengkapi Resep"}

                            <ArrowRight size={14} />
                          </Link>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
            </section>
          )}

          {/* ============================ */}
          {/* RIWAYAT RESEP */}
          {/* ============================ */}

          {activeTab === "resep" && (
            <section>
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Glasses
                    size={21}
                    className="text-[#0F4C4A]"
                  />

                  <h3 className="font-semibold text-slate-900">
                    Riwayat Resep Kacamata
                  </h3>
                </div>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {prescriptions.length} resep
                </span>
              </div>

              {prescriptions.length > 0 ? (
                <div className="space-y-3">
                  {prescriptions.map(
                    (order) => {
                      const rx =
                        order.prescription;

                      const expanded =
                        expandedPrescription ===
                        order.id;

                      if (!rx) return null;

                      return (
                        <div
                          key={order.id}
                          className="rounded-xl border border-slate-200 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
                                <FileText size={20} />
                              </div>

                              <div>
                                <p className="text-sm font-bold text-[#0F4C4A]">
                                  RX-{order.id}
                                </p>

                                <p className="mt-1 text-sm text-slate-700">
                                  {order.product}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                  {order.date}
                                </p>
                              </div>
                            </div>

                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={14} />
                              Valid
                            </span>
                          </div>

                          {/* Detail ukuran resep */}

                          {expanded && (
                            <div className="mt-5">
                              <div className="overflow-x-auto rounded-xl border border-slate-200">
                                <table className="w-full min-w-[340px] text-center text-sm">
                                  <thead className="bg-slate-50 text-xs text-slate-500">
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
                                          className="px-3 py-3"
                                        >
                                          {field}
                                        </th>
                                      ))}
                                    </tr>
                                  </thead>

                                  <tbody className="divide-y divide-slate-100">
                                    {(
                                      ["od", "os"] as const
                                    ).map((eye) => (
                                      <tr key={eye}>
                                        <td className="px-3 py-3 font-bold text-slate-800">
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
                                            className="px-3 py-3 text-slate-700"
                                          >
                                            {rx[eye][field] ||
                                              "—"}
                                          </td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#EAF3F1] px-4 py-3 text-sm">
                                <span className="text-slate-600">
                                  Pupillary Distance
                                </span>

                                <strong className="text-[#0F4C4A]">
                                  {rx.pd || "—"} mm
                                </strong>
                              </div>
                            </div>
                          )}

                          {/* Tombol aksi resep */}

                          <div className="mt-4 grid gap-2 border-t border-slate-100 pt-4 sm:grid-cols-2">
                            <button
                              type="button"
                              aria-expanded={expanded}
                              onClick={() =>
                                setExpandedPrescription(
                                  expanded
                                    ? null
                                    : order.id
                                )
                              }
                              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                              <Eye size={16} />

                              {expanded
                                ? "Tutup Detail"
                                : "Lihat Detail Resep"}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setError("");

                                const opened =
                                  printPrescription(
                                    order
                                  );

                                if (!opened) {
                                  setError(
                                    "Dokumen tidak dapat dibuka. Pastikan browser mengizinkan pop-up."
                                  );
                                }
                              }}
                              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F4C4A] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#17615E]"
                            >
                              <Printer size={16} />
                              Cetak Resep
                            </button>
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center">
                  <Glasses
                    size={35}
                    className="text-slate-300"
                  />

                  <h4 className="mt-4 text-sm font-semibold text-slate-700">
                    Belum Ada Resep Valid
                  </h4>

                  <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
                    Resep pelanggan akan muncul
                    setelah dikonfirmasi melalui
                    halaman Validasi Resep.
                  </p>

                  <Link
                    href="/admin/validasi"
                    className="mt-4 text-xs font-semibold text-[#0F4C4A] hover:underline"
                  >
                    Buka Validasi Resep
                  </Link>
                </div>
              )}
            </section>
          )}

          {/* Informasi pencocokan */}

          <div className="rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">
            Profil dan riwayat pelanggan
            sementara dikelompokkan berdasarkan
            nomor WhatsApp. Pastikan identitas
            pelanggan sebelum menggunakan
            riwayat resep sebelumnya.
          </div>

          {/* Error */}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700"
            >
              <AlertCircle
                size={19}
                className="shrink-0"
              />

              <p className="flex-1">
                {error}
              </p>

              <button
                type="button"
                aria-label="Tutup pesan error"
                onClick={() => setError("")}
              >
                <X size={18} />
              </button>
            </div>
          )}

          {/* Tombol bawah modal */}

          <div className="grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Tutup
            </button>

            <Link
              href="/admin/resep"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
            >
              <FileText size={18} />
              Data Resep Pelanggan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
