
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  Ruler,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  ThumbsUp,
} from "lucide-react";

import { frames, type Frame } from "@/features/catalog/data/frames";
import FrameCard from "@/features/catalog/components/FrameCard";

const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

// TAB DETAIL PRODUK
const TABS = [
  { id: "specs", label: "Detail & Spesifikasi" },
  { id: "reviews", label: "Ulasan Pelanggan" },
  { id: "lenses", label: "Panduan Resep & Lensa" },
] as const;

type TabId = (typeof TABS)[number]["id"];

// DATA CONTOH ULASAN
const reviews = [
  {
    initials: "RW",
    name: "Rina Wulandari",
    date: "2 hari lalu",
    likes: 14,
    text: "Ukuran 52-18 pas sekali di pangkal hidung dan tidak mudah melorot saat dipakai bekerja seharian. Kualitas asetatnya kokoh dan rapi.",
  },
  {
    initials: "AD",
    name: "Alex Done",
    date: "5 hari lalu",
    likes: 8,
    text: "Bentuk cat-eye tidak berlebihan, cocok untuk wajah lonjong. Pengiriman ke Jakarta aman dan cepat sampai dalam dua hari.",
  },
  {
    initials: "DS",
    name: "Dansky Santoso",
    date: "1 minggu lalu",
    likes: 5,
    text: "Warna tortoiseshell aslinya sangat elegan dan tidak kusam. Gagang kacamata tidak menekan pelipis sama sekali.",
  },
];

const ratingBars = [
  { label: "5 bintang", value: 85 },
  { label: "4 bintang", value: 12 },
  { label: "3 bintang", value: 3 },
  { label: "2 bintang", value: 0 },
  { label: "1 bintang", value: 0 },
];

// PANDUAN RESEP
const prescriptionTerms = [
  {
    title: "SPH (Sphere)",
    text: "Tingkat rabun jauh (minus) atau rabun dekat (plus).",
  },
  {
    title: "CYL (Cylinder)",
    text: "Kekuatan koreksi untuk kondisi astigmatisme atau silinder.",
  },
  {
    title: "AXIS (Sudut)",
    text: "Orientasi koreksi silinder dalam derajat, dari 1 hingga 180 derajat.",
  },
  {
    title: "PD (Pupillary Distance)",
    text: "Jarak antara titik tengah kedua pupil dalam milimeter.",
  },
];

// JENIS LENSA
const lensTypes = [
  {
    title: "Standar Single Vision",
    text: "Lensa optik jernih untuk satu fokus jarak jauh atau jarak baca dekat.",
    price: "Termasuk dasar",
  },
  {
    title: "Blue Light / Anti Radiasi",
    text: "Lensa dengan filter untuk mengurangi transmisi sebagian cahaya biru.",
    price: "+ Rp 180.000",
  },
  {
    title: "Photochromic",
    text: "Transparan di dalam ruangan dan menggelap saat terpapar sinar UV.",
    price: "+ Rp 250.000",
  },
  {
    title: "Progresif",
    text: "Kombinasi jarak jauh, menengah, dan dekat tanpa garis pembatas di lensa.",
    price: "+ Rp 400.000",
  },
];

// TAHAPAN PEMESANAN
const orderSteps = [
  {
    title: "Pilih Frame",
    text: "Tentukan warna frame dan cek kesesuaian ukuran wajah Anda.",
  },
  {
    title: "Isi Resep",
    text: "Masukkan angka SPH, CYL, AXIS, dan PD atau unggah foto resep.",
  },
  {
    title: "Resep Ditinjau Optik",
    text: "Refraksionis optik memverifikasi keabsahan data parameter optik Anda.",
  },
  {
    title: "Lensa Dibuat & Dikirim",
    text: "Lensa presisi dipasang rapi pada frame, dicek, lalu dikirim aman.",
  },
];

// KOMPONEN BINTANG
function Stars() {
  return (
    <span className="text-base leading-none text-amber-400">
      ★★★★★
    </span>
  );
}

// HALAMAN DETAIL FRAME
export default function FrameDetailContent({
  frame,
}: {
  frame: Frame;
}) {
  const gallery =
    frame.gallery && frame.gallery.length > 0
      ? frame.gallery
      : [{ label: "Tampak depan", src: frame.image }];

  const [active, setActive] = useState(0);
  const [tab, setTab] = useState<TabId>("specs");
  const [favorite, setFavorite] = useState(false);
  const [notice, setNotice] = useState("");

  const activeImage = gallery[active] ?? gallery[0];

  function showNotice(message: string) {
    setNotice(message);
    setTimeout(() => setNotice(""), 2500);
  }

  // SPESIFIKASI FRAME
  const [lensWidth, bridge, temple] = frame.size.split("-");

  const specs = [
    {
      label: "Lebar lensa",
      value: `${lensWidth} mm`,
      mono: true,
    },
    {
      label: "Jembatan",
      value: `${bridge} mm`,
      mono: true,
    },
    {
      label: "Panjang gagang",
      value: `${temple} mm`,
      mono: true,
    },
    {
      label: "Material",
      value: frame.material,
    },
    frame.weight && {
      label: "Berat",
      value: frame.weight,
      mono: true,
    },
    frame.shape && {
      label: "Bentuk",
      value: frame.shape,
    },
    frame.color && {
      label: "Warna",
      value: frame.color,
    },
  ].filter(Boolean) as {
    label: string;
    value: string;
    mono?: boolean;
  }[];

  // FRAME SERUPA
  const similar = frames
    .filter((f) => f.id !== frame.id)
    .slice(0, 4);

  return (
    <main className="mx-auto max-w-[1240px] px-4 pb-20 pt-24 sm:px-6 lg:px-8">

      {/* BREADCRUMB */}
      <nav className="flex flex-wrap items-center gap-2 pb-8 pt-3 text-xs text-gray-500">
        <Link
          href="/"
          className="hover:text-gray-900"
        >
          Beranda
        </Link>

        <span>/</span>

        <Link
          href="/katalog"
          className="hover:text-gray-900"
        >
          Katalog Frame
        </Link>

        <span>/</span>

        <span className="font-medium text-gray-900">
          {frame.name}
        </span>
      </nav>

      {/* DETAIL PRODUK */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">

        {/* GALERI PRODUK */}
        <div className="flex min-w-0 flex-col items-start gap-4 md:flex-row lg:col-span-7">

          {/* Gambar utama */}
          <div className="relative flex min-h-[380px] w-full items-center justify-center overflow-hidden rounded-2xl border border-gray-200/80 bg-[#F1EEE6] p-8 shadow-sm sm:min-h-[480px] md:flex-1">

            {/* Tombol favorit */}
            <button
              type="button"
              aria-label="Simpan ke wishlist"
              aria-pressed={favorite}
              onClick={() => setFavorite((v) => !v)}
              className={`absolute right-4 top-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border bg-white/90 shadow-sm transition-colors ${
                favorite
                  ? "border-red-300 text-red-500"
                  : "border-gray-200 text-gray-700 hover:text-red-500"
              }`}
            >
              <Heart
                size={18}
                fill={favorite ? "currentColor" : "none"}
              />
            </button>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImage.src}
              alt={`${frame.name} - ${activeImage.label}`}
              className="max-h-[340px] w-full max-w-[430px] object-contain mix-blend-multiply drop-shadow-lg"
            />
          </div>

          {/* Thumbnail galeri */}
          {gallery.length > 1 && (
            <div className="flex w-full shrink-0 flex-row gap-3 md:w-[104px] md:flex-col">
              {gallery.map((item, i) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={i === active}
                  className={`flex h-20 min-w-0 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 bg-[#F1EEE6] p-2 transition-all md:h-[114px] ${
                    i === active
                      ? "border-[#0F4C4A]"
                      : "border-transparent opacity-70 hover:border-gray-300"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.label}
                    className="max-h-12 w-auto object-contain mix-blend-multiply"
                  />

                  <span className="mt-1 max-w-full truncate text-[10px] font-medium text-gray-700">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* INFORMASI DAN PEMBELIAN */}
        <div className="flex min-w-0 flex-col space-y-6 lg:col-span-5">

          {/* Nama produk */}
          <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#0F4C4A] sm:text-4xl">
            {frame.name}
          </h1>

          {/* Rating */}
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Stars />

            <span className="text-xs font-medium text-gray-700 sm:text-sm">
              4,8 (24 ulasan pelanggan)
            </span>

            <span className="text-[10px] text-gray-400">
              Data contoh
            </span>
          </div>

          {/* Harga */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">

              <div className="text-3xl font-extrabold tracking-tight text-gray-900">
                {rupiah.format(frame.price)}
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/60 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                Stok tersedia
              </span>
            </div>

            <p className="text-xs text-gray-500">
              Harga frame. Lensa dihitung sesuai resep di
              langkah berikutnya.
            </p>
          </div>

          {/* Kesesuaian bentuk wajah */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-teal-100 bg-teal-50/60 p-3 text-xs text-gray-800">
            <Sparkles
              size={16}
              className="text-[#0F4C4A]"
            />

            <span className="font-medium">
              Cocok untuk wajah:{" "}
              <strong className="text-[#0F4C4A]">
                {frame.faceShapes.join(", ")}
              </strong>
            </span>

            <span className="text-gray-300">•</span>

            <Link
              href="/"
              className="font-semibold text-[#0F4C4A] underline underline-offset-2 hover:text-teal-900"
            >
              Cek bentuk wajah Anda
            </Link>
          </div>

          {/* Ukuran frame */}
          <div>
            <p className="mb-1.5 text-xs font-bold uppercase tracking-wide text-gray-900">
              Ukuran Frame
            </p>

            <p className="font-mono text-xs font-semibold text-gray-900">
              {frame.size}
            </p>
          </div>

          {/* Tombol pembelian */}
          <div className="space-y-3 pt-2">

            <button
              type="button"
              onClick={() =>
                showNotice("Langkah isi resep segera hadir.")
              }
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0F4C4A] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all hover:bg-[#0a3433] active:scale-[0.99]"
            >
              <ShoppingBag size={18} />
              Beli Sekarang
            </button>

            <button
              type="button"
              onClick={() =>
                showNotice(
                  "Fitur keranjang belum terhubung."
                )
              }
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-[#0F4C4A] bg-white px-6 py-3 text-sm font-medium text-[#0F4C4A] transition-all hover:bg-gray-50 active:scale-[0.99]"
            >
              <ShoppingCart size={18} />
              Masukkan ke Keranjang
            </button>

            {/* Notifikasi */}
            <p
              role="status"
              className={`rounded-lg bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700 transition-opacity ${
                notice ? "opacity-100" : "opacity-0"
              }`}
            >
              {notice || "\u00A0"}
            </p>
          </div>
        </div>
      </div>

      {/* TAB INFORMASI PRODUK */}
      <div className="mt-16 border-t border-gray-100 pt-6">

        {/* Navigasi tab */}
        <div className="flex items-center gap-8 overflow-x-auto border-b border-gray-200 text-sm font-semibold">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`cursor-pointer whitespace-nowrap border-b-2 pb-3 transition-colors ${
                tab === t.id
                  ? "border-[#0F4C4A] font-bold text-[#0F4C4A]"
                  : "border-transparent text-gray-400 hover:text-gray-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Isi tab */}
        <div className="pt-8">

          {/* TAB SPESIFIKASI */}
          {tab === "specs" && (
            <div className="grid grid-cols-1 items-start gap-8 text-sm lg:grid-cols-12 lg:gap-12">

              {/* Tabel spesifikasi */}
              <div className="lg:col-span-7">
                <h3 className="mb-4 text-base font-bold text-gray-900">
                  Spesifikasi Teknis Frame
                </h3>

                <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white">
                  {specs.map((row, i) => (
                    <div
                      key={row.label}
                      className={`flex items-center justify-between gap-4 px-4 py-3 text-xs ${
                        i % 2 === 0
                          ? "bg-gray-50/70"
                          : ""
                      }`}
                    >
                      <span className="font-medium text-gray-600">
                        {row.label}
                      </span>

                      <span
                        className={`text-right font-semibold text-gray-900 ${
                          row.mono ? "font-mono" : ""
                        }`}
                      >
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-gray-500">
                  Kode ukuran {frame.size} tercetak di dalam
                  gagang kacamata.
                </p>
              </div>

              {/* Panduan ukuran */}
              <div className="rounded-2xl border border-gray-200 bg-[#F1EEE6]/40 p-6 lg:col-span-5">

                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-gray-900">
                  <Ruler
                    size={18}
                    className="text-[#0F4C4A]"
                  />
                  Panduan Ukuran
                </h4>

                <ul className="space-y-2 text-xs text-gray-700">
                  <li>
                    • Lihat kode di dalam gagang kacamata
                    lama Anda
                  </li>

                  <li>
                    • Bandingkan ukuran frame dengan
                    kacamata lama Anda
                  </li>

                  <li>
                    • Ragu?{" "}
                    <a
                      href="https://wa.me/6281279001979"
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#0F4C4A] underline underline-offset-2"
                    >
                      Tanya optik via WhatsApp
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* TAB ULASAN PELANGGAN */}
          {tab === "reviews" && (
            <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">

              {/* Daftar ulasan */}
              <div className="flex flex-col gap-6 lg:col-span-8">

                <div className="border-b border-gray-100 pb-2">
                  <h3 className="text-base font-bold text-gray-900">
                    Ulasan Pelanggan
                  </h3>

                  <span className="text-xs text-gray-400">
                    Contoh tampilan ulasan pelanggan
                  </span>
                </div>

                {reviews.map((r) => (
                  <div
                    key={r.name}
                    className="flex items-start gap-3.5 border-b border-gray-100 pb-6"
                  >
                    {/* Avatar */}
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
                      {r.initials}
                    </div>

                    {/* Isi ulasan */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">

                        <span className="text-xs font-bold text-gray-900">
                          {r.name}
                        </span>

                        <span className="text-[11px] text-gray-400">
                          {r.date}
                        </span>
                      </div>

                      <div className="mt-0.5 text-xs text-amber-400">
                        ★★★★★
                      </div>

                      <p className="mt-2 text-xs font-medium leading-relaxed text-gray-700">
                        {r.text}
                      </p>

                      <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] text-gray-500">
                        <ThumbsUp size={12} />
                        {r.likes}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Ringkasan rating */}
              <div className="rounded-2xl border border-gray-200 bg-white p-6 lg:col-span-4">

                <div className="flex items-end gap-2">
                  <span className="text-4xl font-extrabold text-gray-900">
                    4,8
                  </span>

                  <span className="pb-1 text-xs text-gray-500">
                    / 5.0 dari 24 ulasan
                  </span>
                </div>

                <div className="mt-4 space-y-2">
                  {ratingBars.map((b) => (
                    <div
                      key={b.label}
                      className="flex items-center gap-2 text-[11px] text-gray-600"
                    >
                      <span className="w-14 shrink-0">
                        {b.label}
                      </span>

                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-amber-400"
                          style={{
                            width: `${b.value}%`,
                          }}
                        />
                      </div>

                      <span className="w-8 text-right">
                        {b.value}%
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-[11px] text-gray-500">
                  Rating dan ulasan masih menggunakan
                  data contoh.
                </p>
              </div>
            </div>
          )}

          {/* TAB PANDUAN RESEP DAN LENSA */}
          {tab === "lenses" && (
            <div className="space-y-6">

              {/* Cara membaca resep */}
              <section className="rounded-2xl border border-gray-200 bg-white p-6">

                <h3 className="mb-1 text-base font-bold text-gray-900">
                  Cara Membaca Resep (SPH, CYL, AXIS, PD)
                </h3>

                <p className="mb-4 text-xs text-gray-500">
                  Resep dokter mata atau optometris biasanya
                  memuat empat parameter utama:
                </p>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {prescriptionTerms.map((t) => (
                    <div
                      key={t.title}
                      className="rounded-xl bg-gray-50 p-4"
                    >
                      <p className="font-mono text-[11px] font-bold text-gray-900">
                        {t.title}
                      </p>

                      <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                        {t.text}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Pilihan jenis lensa */}
              <section className="rounded-2xl border border-gray-200 bg-white p-6">

                <h3 className="mb-4 text-base font-bold text-gray-900">
                  Jenis Lensa
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {lensTypes.map((l) => (
                    <div
                      key={l.title}
                      className="flex flex-col justify-between rounded-xl border border-gray-100 bg-[#faf9f5] p-4"
                    >
                      <div>
                        <p className="text-xs font-bold text-gray-900">
                          {l.title}
                        </p>

                        <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                          {l.text}
                        </p>
                      </div>

                      <p className="mt-4 text-[11px] font-semibold text-gray-900">
                        {l.price}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Proses pesanan */}
              <section className="rounded-2xl border border-gray-200 bg-white p-6">

                <h3 className="mb-4 text-base font-bold text-gray-900">
                  Proses Pesanan Anda
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {orderSteps.map((s, i) => (
                    <div
                      key={s.title}
                      className="rounded-xl bg-gray-50 p-4"
                    >
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F4C4A] text-[10px] font-bold text-white">
                        {i + 1}
                      </span>

                      <p className="mt-2 text-xs font-bold text-gray-900">
                        {s.title}
                      </p>

                      <p className="mt-1 text-[11px] leading-relaxed text-gray-500">
                        {s.text}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </div>

      {/* ======================================= */}
      {/* FRAME SERUPA - HASIL REVISI KETIGA       */}
      {/* MENGGUNAKAN CARD YANG SAMA DENGAN KATALOG */}
      {/* ======================================= */}

      <section className="mt-16 border-t border-gray-100 pt-10">

        {/* Judul section */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold text-gray-900">
              Frame Serupa
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              Rekomendasi model dan proporsi serupa untuk
              referensi Anda
            </p>
          </div>

          {/* Link menuju katalog */}
          <Link
            href="/katalog"
            className="flex items-center gap-1 text-xs font-semibold text-[#0F4C4A] transition-colors hover:underline"
          >
            Lihat Semua Katalog
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* GRID FRAME SERUPA */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {/* Menggunakan reusable FrameCard */}
          {similar.map((f) => (
            <FrameCard
              key={f.id}
              frame={f}
            />
          ))}

        </div>
      </section>
    </main>
  );
}
