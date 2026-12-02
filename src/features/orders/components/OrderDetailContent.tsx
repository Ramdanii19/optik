
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Glasses,
  Eye,
  Package,
  MapPin,
  CreditCard,
  Clock,
  ShieldCheck,
} from "lucide-react";

const cardClass =
  "rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-sm";

const order = {
  lens: "Anti-Radiasi Blue Light",
  price: 180000,
  shipping: 20000,
  width: 52,
  bridge: 18,
  height: 38,
  frameType: "Full Rim",
  diameter: 70,
  pd: 62,
};

const prescription = [
  {
    eye: "OD (Kanan)",
    sph: "-1.00",
    cyl: "-0.50",
    axis: "175°",
    add: "—",
  },
  {
    eye: "OS (Kiri)",
    sph: "-0.75",
    cyl: "-0.75",
    axis: "180°",
    add: "—",
  },
];

function rupiah(value: number) {
  return "Rp " + value.toLocaleString("id-ID");
}

export default function OrderDetailContent() {
  const params = useParams<{ id: string }>();

  const orderId = params.id;

  const total = order.price + order.shipping;

  return (
    <main className="min-h-screen bg-[#F8F9FA] text-[#1C2524]">
      <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6 lg:px-8">

        {/* BREADCRUMB */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <nav className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
            <Link href="/">Beranda</Link>
            <span>/</span>
            <Link href="/lensa">Lensa</Link>
            <span>/</span>
            <span className="font-semibold text-[#0F4C4A]">
              Detail Pesanan
            </span>
          </nav>

          <Link
            href="/lensa/pesan"
            className="flex items-center gap-2 text-sm font-semibold text-[#0F4C4A]"
          >
            <ArrowLeft size={16} />
            Kembali ke Pemesanan
          </Link>
        </div>

        {/* HEADER PESANAN */}
        <section className={`${cardClass} mb-7`}>
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">

            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                  <Clock size={13} />
                  Draf Siap Dipesan
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600">
                  Data Simulasi
                </span>
              </div>

              <h1 className="font-serif text-3xl font-bold text-[#0F4C4A]">
                Detail Pesanan
              </h1>

              <p className="mt-2 font-mono text-lg font-semibold">
                #{orderId}
              </p>

              <p className="mt-2 text-sm text-amber-700">
                Menunggu Pembayaran
              </p>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4DFD5] px-5 py-3 text-sm font-semibold hover:bg-gray-50 print:hidden"
            >
              <Download size={17} />
              Cetak / Simpan PDF
            </button>

          </div>
        </section>

        <div className="grid items-start gap-6 lg:grid-cols-12">

          {/* KOLOM KIRI */}
          <div className="space-y-6 lg:col-span-8">

            {/* PRODUK */}
            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
                <Package size={21} className="text-[#0F4C4A]" />

                <h2 className="font-serif text-xl font-bold">
                  Produk Pesanan
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl bg-[#ECF1F0]">
                  <Glasses
                    size={64}
                    strokeWidth={1.2}
                    className="text-[#0F4C4A]"
                  />
                </div>

                <div className="flex-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Lensa Saja
                  </span>

                  <h3 className="mt-2 font-serif text-xl font-bold text-[#0F4C4A]">
                    {order.lens}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Uncut Finished Lens
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    1 pasang lensa
                  </p>
                </div>

                <strong className="text-lg text-[#0F4C4A]">
                  {rupiah(order.price)}
                </strong>
              </div>
            </section>

            {/* RESEP MATA */}
            <section className={cardClass}>
              <div className="mb-5 flex items-center justify-between gap-3 border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <Eye size={21} className="text-[#0F4C4A]" />

                  <h2 className="font-serif text-xl font-bold">
                    Parameter Resep Mata
                  </h2>
                </div>

                <Link
                  href="/lensa/pesan"
                  className="text-xs font-semibold text-[#0F4C4A] underline print:hidden"
                >
                  Isi Resep
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] text-center text-sm">
                  <thead className="bg-[#F4F6F6] text-xs text-gray-500">
                    <tr>
                      <th className="p-4 text-left">MATA</th>
                      <th className="p-4">SPH</th>
                      <th className="p-4">CYL</th>
                      <th className="p-4">AXIS</th>
                      <th className="p-4">ADD</th>
                    </tr>
                  </thead>

                  <tbody>
                    {prescription.map((item) => (
                      <tr
                        key={item.eye}
                        className="border-b border-gray-100"
                      >
                        <td className="p-4 text-left font-semibold text-[#0F4C4A]">
                          {item.eye}
                        </td>

                        <td className="p-4 font-mono">{item.sph}</td>
                        <td className="p-4 font-mono">{item.cyl}</td>
                        <td className="p-4 font-mono">{item.axis}</td>
                        <td className="p-4 font-mono">{item.add}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-xl bg-[#ECF1F0] p-4">
                <span className="text-sm font-semibold">
                  Pupillary Distance (PD)
                </span>

                <strong className="text-[#0F4C4A]">
                  {order.pd} mm
                </strong>
              </div>

              <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <ShieldCheck
                  size={20}
                  className="shrink-0 text-amber-700"
                />

                <p className="text-xs leading-relaxed text-amber-800">
                  Resep di atas merupakan contoh tampilan.
                  Resep pelanggan harus diverifikasi oleh
                  optisien sebelum lensa diproses.
                </p>
              </div>
            </section>

            {/* UKURAN FRAME */}
            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
                <Glasses size={21} className="text-[#0F4C4A]" />

                <h2 className="font-serif text-xl font-bold">
                  Spesifikasi Frame Tujuan
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  ["Lebar Lensa (A)", `${order.width} mm`],
                  ["Jembatan Hidung", `${order.bridge} mm`],
                  ["Tinggi Frame (B)", `${order.height} mm`],
                  ["Bentuk Frame", order.frameType],
                  ["Estimasi Blank", `${order.diameter} mm`],
                  ["Jenis Pengiriman", "Uncut Lens"],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-[#F8F9FA] p-4"
                  >
                    <p className="text-xs text-gray-500">
                      {label}
                    </p>

                    <p className="mt-2 font-semibold text-[#0F4C4A]">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* PENGIRIMAN */}
            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
                <MapPin size={21} className="text-[#0F4C4A]" />

                <h2 className="font-serif text-xl font-bold">
                  Tujuan Pengiriman
                </h2>
              </div>

              <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5">
                <p className="font-semibold">
                  Alamat belum ditambahkan
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Alamat penerima akan dilengkapi pada
                  tahap checkout.
                </p>
              </div>
            </section>
          </div>

          {/* KOLOM KANAN */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-4">

            <section className={cardClass}>
              <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
                <CreditCard
                  size={21}
                  className="text-[#0F4C4A]"
                />

                <h2 className="font-serif text-xl font-bold">
                  Ringkasan Pembayaran
                </h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between gap-3">
                  <span>Harga Lensa</span>
                  <strong>{rupiah(order.price)}</strong>
                </div>

                <div className="flex justify-between">
                  <span>Kalibrasi Lab</span>
                  <span className="text-emerald-700">
                    Gratis
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Packing Lensa</span>
                  <span className="text-emerald-700">
                    Gratis
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimasi Ongkir</span>
                  <strong>{rupiah(order.shipping)}</strong>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-[#ECF1F0] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Estimasi Total
                </p>

                <p className="mt-2 font-serif text-3xl font-bold text-[#0F4C4A]">
                  {rupiah(total)}
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Harga contoh, bukan tagihan aktual.
                </p>
              </div>

              <button
                type="button"
                disabled
                className="mt-5 flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-5 py-4 text-sm font-bold text-white opacity-60 print:hidden"
              >
                Lanjut ke Pembayaran
                <ArrowRight size={17} />
              </button>

              <p className="mt-3 text-center text-xs text-gray-500">
                Checkout belum terhubung.
              </p>
            </section>

            <section className={cardClass}>
              <h3 className="mb-5 font-serif text-xl font-bold">
                Status Pesanan
              </h3>

              <div className="space-y-6">
                {[
                  "Draf Pesanan",
                  "Verifikasi Resep",
                  "Pembayaran",
                  "Proses Laboratorium",
                  "Pengiriman",
                  "Pesanan Selesai",
                ].map((item, index) => (
                  <div
                    key={item}
                    className="flex items-center gap-3"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        index === 0
                          ? "bg-[#0F4C4A] text-white"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      {index === 0 ? "✓" : index + 1}
                    </div>

                    <span
                      className={`text-sm ${
                        index === 0
                          ? "font-semibold text-[#0F4C4A]"
                          : "text-gray-400"
                      }`}
                    >
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </section>

          </aside>
        </div>
      </div>
    </main>
  );
}
