
"use client";

import Link from "next/link";
import {
  ShoppingBag,
  ClipboardCheck,
  Wrench,
  CheckCircle2,
  ArrowUpRight,
  ArrowRight,
  ClipboardPlus,
  Clock3,
  FileText,
  Inbox,
} from "lucide-react";

import { useAdmin } from "../context/AdminContext";
import { statusStyles } from "../data/adminData";

const quickActions = [
  {
    title: "Catat Pesanan Baru",
    description:
      "Masukkan catatan pesanan dan resep pelanggan.",
    icon: ClipboardPlus,
    href: "/admin/catat",
  },
  {
    title: "Validasi Resep",
    description:
      "Periksa dan konfirmasi hasil ekstraksi resep.",
    icon: ClipboardCheck,
    href: "/admin/validasi",
  },
  {
    title: "Data Resep Pelanggan",
    description:
      "Lihat resep dan riwayat pemeriksaan pelanggan.",
    icon: FileText,
    href: "/admin/resep",
  },
];

export default function AdminDashboard() {
  const { orders } = useAdmin();

  const recentOrders = orders.slice(0, 5);

  const statistics = [
    {
      label: "Total Pesanan",
      value: orders.length,
      description: "Seluruh pesanan masuk",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-600",
      href: "/admin/pesanan",
    },
    {
      label: "Perlu Validasi",
      value: orders.filter(
        (order) => order.status === "Perlu Validasi"
      ).length,
      description: "Resep perlu diperiksa",
      icon: ClipboardCheck,
      color: "bg-amber-50 text-amber-600",
      href: "/admin/validasi",
    },
    {
      label: "Proses Lab",
      value: orders.filter(
        (order) => order.status === "Proses Lab"
      ).length,
      description: "Sedang dalam pengerjaan",
      icon: Wrench,
      color: "bg-violet-50 text-violet-600",
      href: "/admin/lab",
    },
    {
      label: "Pesanan Selesai",
      value: orders.filter(
        (order) => order.status === "Selesai"
      ).length,
      description: "Pesanan telah selesai",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      href: "/admin/pesanan",
    },
  ];

  return (
    <div className="space-y-6">
      {/* ============================= */}
      {/* WELCOME SECTION */}
      {/* ============================= */}

      <section className="relative overflow-hidden rounded-2xl bg-[#0F4C4A] p-6 text-white sm:p-8">
        {/* Background decoration */}

        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="relative">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs">
            <span className="h-2 w-2 rounded-full bg-[#C7F464]" />

            Dashboard Admin
          </div>

          <h1 className="text-2xl font-bold sm:text-3xl">
            Selamat datang, Admin!
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">
            Kelola pesanan, validasi resep kacamata,
            dan pantau proses pengerjaan pelanggan
            dalam satu dashboard.
          </p>

          <Link
            href="/admin/catat"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#C7F464] px-5 py-3 text-sm font-semibold text-[#11131A] transition hover:bg-[#d7ff88]"
          >
            <ClipboardPlus size={18} />

            Catat Pesanan Baru
          </Link>
        </div>
      </section>

      {/* ============================= */}
      {/* STATISTIK PESANAN */}
      {/* ============================= */}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0F4C4A]/30 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={22} />
                </div>

                <ArrowUpRight
                  size={18}
                  className="text-slate-400 transition group-hover:text-[#0F4C4A]"
                />
              </div>

              <p className="mt-4 text-sm font-medium text-slate-500">
                {item.label}
              </p>

              <h2 className="mt-1 text-3xl font-bold text-slate-900">
                {item.value}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                {item.description}
              </p>
            </Link>
          );
        })}
      </section>

      {/* ============================= */}
      {/* AKSES CEPAT */}
      {/* ============================= */}

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Akses Cepat
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Akses fitur pengelolaan pesanan dengan mudah.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#0F4C4A]/40 hover:shadow-sm"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
                  <Icon size={22} />
                </div>

                <div className="flex-1">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {item.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>

                <ArrowRight
                  size={17}
                  className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-[#0F4C4A]"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* ============================= */}
      {/* PESANAN TERBARU */}
      {/* ============================= */}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Pesanan Terbaru
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Pantau pesanan pelanggan yang masuk.
            </p>
          </div>

          <Link
            href="/admin/pesanan"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0F4C4A] hover:underline"
          >
            Lihat Semua

            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Tabel pesanan */}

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
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <tr
                  key={order.id}
                  className="transition hover:bg-slate-50"
                >
                  {/* Nomor pesanan */}

                  <td className="px-5 py-4 font-semibold text-[#0F4C4A]">
                    #{order.id}
                  </td>

                  {/* Nama pelanggan */}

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

                  {/* Produk */}

                  <td className="px-5 py-4 text-slate-600">
                    {order.product}
                  </td>

                  {/* Tanggal */}

                  <td className="px-5 py-4 text-slate-500">
                    {order.date}
                  </td>

                  {/* Status */}

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}

              {/* Empty state */}

              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <div className="flex flex-col items-center px-4 py-16 text-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Inbox size={28} />
                      </div>

                      <h3 className="mt-4 font-semibold text-slate-700">
                        Belum ada pesanan
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        Pesanan pelanggan akan ditampilkan
                        di sini.
                      </p>

                      <Link
                        href="/admin/catat"
                        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F4C4A] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#17615E]"
                      >
                        <ClipboardPlus size={17} />

                        Catat Pesanan Baru
                      </Link>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer tabel */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Clock3 size={15} />

            Menampilkan {recentOrders.length} dari{" "}
            {orders.length} pesanan
          </div>

          <Link
            href="/admin/pesanan"
            className="text-xs font-semibold text-[#0F4C4A] hover:underline"
          >
            Lihat seluruh pesanan
          </Link>
        </div>
      </section>

      {/* ============================= */}
      {/* INFORMASI PENGEMBANGAN */}
      {/* ============================= */}

      <section className="rounded-xl border border-[#0F4C4A]/10 bg-[#EAF3F1] px-5 py-4">
        <div className="flex items-start gap-3">
          <FileText
            size={20}
            className="mt-0.5 shrink-0 text-[#0F4C4A]"
          />

          <div>
            <h3 className="text-sm font-semibold text-[#0F4C4A]">
              Informasi Dashboard
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Dashboard ini digunakan untuk mengelola
              seluruh catatan pesanan pelanggan dalam
              satu sistem, baik pesanan dari website
              maupun marketplace.
            </p>

            <p className="mt-2 text-xs text-slate-500">
              Mode pengembangan: data masih menggunakan
              data simulasi frontend.
            </p>
          </div>
        </div>
      </section>

      {/* Footer dashboard */}

      <footer className="pb-2 text-center text-xs text-slate-400">
        Optik ABC — Sistem Pengelolaan Pesanan dan Resep
      </footer>
    </div>
  );
}
