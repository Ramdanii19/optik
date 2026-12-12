"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import Link from "next/link";

import { useAdmin } from "../context/AdminContext";

import type {
  Customer,
  Order,
} from "../types/admin";

import {
  formatDate,
  waLink,
  yearsSince,
} from "../utils/customerUtils";

import {
  Icon,
  PageHeader,
  Tabs,
  btn,
  card,
  input,
} from "./AdminUI";

// ========================================
// TYPES
// ========================================

type Kind = "siap" | "revisi" | "cek-mata";

const KEY = "optik-abc-chat-dibuka";

// ========================================
// TEMPLATE PESAN WHATSAPP
// ========================================

const MESSAGE: Record<
  Kind,
  (
    name: string,
    order: Order,
    store: string
  ) => string
> = {
  siap: (name, order, store) =>
    `Halo ${name},

Kami dari ${store} ingin menginformasikan bahwa kacamata Anda dengan nomor nota ${order.id} sudah selesai dan siap diambil.

Silakan datang ke toko untuk mengambil pesanan Anda.

Terima kasih telah mempercayakan kebutuhan kacamata Anda kepada kami.`,

  revisi: (name, order, store) => {
    const reason = order.revisionNote?.trim();

    return `Halo ${name},

Kami dari ${store} ingin menginformasikan bahwa resep kacamata untuk pesanan ${order.id} memerlukan pemeriksaan kembali.

${
  reason
    ? `Catatan pemeriksaan: ${reason}\n\n`
    : ""
}Mohon konfirmasi atau kirim kembali foto resep yang jelas agar pesanan dapat segera kami proses.

Terima kasih.`;
  },

  "cek-mata": (name, order, store) =>
    `Halo ${name},

Kami dari ${store} ingin mengingatkan bahwa catatan resep kacamata terakhir Anda tercatat pada ${formatDate(order.createdAt)}.

Sudah lebih dari dua tahun sejak pencatatan tersebut. Apabila belum melakukan pemeriksaan mata kembali, Anda dapat mempertimbangkan untuk melakukan pemeriksaan mata ulang.

Terima kasih.`,
};

// ========================================
// VALIDASI NOMOR WHATSAPP
// ========================================

function normalizePhone(
  phone: string | null | undefined
): string | null {
  const raw = phone?.trim();

  if (!raw) return null;

  if (!/^\+?[\d\s().-]+$/.test(raw)) {
    return null;
  }

  let number = raw.replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = `62${number.slice(1)}`;
  } else if (number.startsWith("8")) {
    number = `62${number}`;
  }

  if (!/^[1-9]\d{7,14}$/.test(number)) {
    return null;
  }

  return number;
}

// ========================================
// RIWAYAT CHAT LOKAL
// ========================================

function readOpened(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const data: unknown = JSON.parse(
      localStorage.getItem(KEY) ?? "[]"
    );

    if (!Array.isArray(data)) {
      return [];
    }

    return data.filter(
      (item): item is string =>
        typeof item === "string"
    );
  } catch {
    return [];
  }
}

// ========================================
// VALIDASI DATA RESEP
// ========================================

function hasPrescription(order: Order): boolean {
  if (!order.rx) return false;

  if (
    order.status === "dibatalkan" ||
    order.status === "menunggu-pembayaran" ||
    order.status === "revisi" ||
    order.status === "perlu-dicek"
  ) {
    return false;
  }

  const od = order.rx.od.sph.trim();
  const os = order.rx.os.sph.trim();

  return (
    od !== "" &&
    os !== "" &&
    Number.isFinite(Number(od)) &&
    Number.isFinite(Number(os))
  );
}

// ========================================
// ADMIN CHAT
// ========================================

export default function AdminChat() {
  const {
    orders,
    customers,
    settings,

    ordersLoading,
    ordersError,
    ordersErrorStatus,

    customersLoading,
    customersError,
    customersErrorStatus,

    refreshAdminData,
    notify,
  } = useAdmin();

  const [kind, setKind] =
    useState<Kind>("siap");

  const [query, setQuery] = useState("");

  const [opened, setOpened] =
    useState<string[]>([]);

  const loading =
    ordersLoading || customersLoading;

  const error =
    ordersError || customersError;

  const unauthorized =
    ordersErrorStatus === 401 ||
    customersErrorStatus === 401;

  const forbidden =
    ordersErrorStatus === 403 ||
    customersErrorStatus === 403;

  const storeName =
    settings.profile.name?.trim() ||
    "Optik ABC";

  // ========================================
  // LOAD RIWAYAT CHAT
  // ========================================

  useEffect(() => {
    setOpened(readOpened());
  }, []);

  // ========================================
  // DATA PELANGGAN BACKEND
  // ========================================

  const customerMap = useMemo(
    () =>
      new Map(
        customers.map((customer) => [
          customer.id,
          customer,
        ])
      ),
    [customers]
  );

  // ========================================
  // DATA PESANAN BACKEND
  // ========================================

  const backendOrders = useMemo(
    () =>
      orders.filter(
        (order) => order.source === "backend"
      ),
    [orders]
  );

  // ========================================
  // RESEP TERBARU SETIAP PELANGGAN
  // ========================================

  const latest = useMemo(() => {
    const map = new Map<string, Order>();

    for (const order of backendOrders) {
      if (!hasPrescription(order)) continue;

      const date = Date.parse(order.createdAt);

      if (!Number.isFinite(date)) continue;

      const previous = map.get(
        order.customerId
      );

      if (
        !previous ||
        date > Date.parse(previous.createdAt)
      ) {
        map.set(order.customerId, order);
      }
    }

    return Array.from(map.values());
  }, [backendOrders]);

  // ========================================
  // KELOMPOK PESAN
  // ========================================

  const groups = useMemo<
    Record<Kind, Order[]>
  >(
    () => ({
      siap: backendOrders.filter(
        (order) => order.status === "siap"
      ),

      revisi: backendOrders.filter(
        (order) => order.status === "revisi"
      ),

      "cek-mata": latest.filter(
        (order) =>
          yearsSince(order.createdAt) > 2
      ),
    }),
    [backendOrders, latest]
  );

  // ========================================
  // DATA BARIS CHAT
  // ========================================

  const rows = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return groups[kind]
      .map((order) => {
        const customer: Customer | undefined =
          customerMap.get(order.customerId);

        const name =
          customer?.name?.trim() ||
          "Pelanggan belum tersedia";

        const phone = normalizePhone(
          customer?.phone
        );

        return {
          order,
          customer,
          name,
          phone,

          message: MESSAGE[kind](
            name,
            order,
            storeName
          ),

          key: `${kind}:${order.id}`,
        };
      })
      .filter((row) => {
        const searchable = [
          row.name,
          row.customer?.phone,
          row.phone,
          row.order.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchable.includes(keyword);
      })
      .sort(
        (a, b) =>
          Date.parse(b.order.createdAt) -
          Date.parse(a.order.createdAt)
      );
  }, [
    groups,
    kind,
    query,
    customerMap,
    storeName,
  ]);

  // ========================================
  // STATISTIK CHAT
  // ========================================

  const availableCount = rows.filter(
    (row) => row.customer && row.phone
  ).length;

  const openedCount = rows.filter(
    (row) => opened.includes(row.key)
  ).length;

  const invalidCount = rows.filter(
    (row) => !row.customer || !row.phone
  ).length;

  // ========================================
  // TANDAI CHAT SUDAH DIBUKA
  // ========================================

  const mark = (key: string) => {
    const next = [
      ...new Set([
        ...readOpened(),
        ...opened,
        key,
      ]),
    ];

    setOpened(next);

    try {
      localStorage.setItem(
        KEY,
        JSON.stringify(next)
      );
    } catch {
      // Riwayat tetap tersedia selama
      // halaman masih terbuka.
    }

    notify(
      "Tautan WhatsApp dibuka. Pastikan pesan dikirim melalui WhatsApp."
    );
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <>
      <PageHeader
        title="Chat WhatsApp"
        desc="Hubungi pelanggan berdasarkan status pesanan dan riwayat resep."
      />

      {/* ========================================
          INFORMASI FITUR
          ======================================== */}

      <div className="flex items-start gap-3 rounded-2xl border border-[#186764]/15 bg-[#186764]/5 p-4">

        <Icon
          name="info"
          className="text-[#186764]"
        />

        <div>

          <p className="text-sm font-semibold text-[#186764]">
            Pesan WhatsApp Siap Digunakan
          </p>

          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Pesan dibuat berdasarkan data pesanan
            dan pelanggan. Klik Kirim WA untuk
            membuka WhatsApp, kemudian tekan
            tombol kirim di WhatsApp.
          </p>

        </div>

      </div>

      {/* ========================================
          STATISTIK
          ======================================== */}

      {!loading && !error && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          <div className={card}>

            <div className="flex items-center justify-between">

              <span className="text-sm text-slate-500">
                Dapat Dihubungi
              </span>

              <Icon
                name="chat"
                className="text-[#186764]"
              />

            </div>

            <p className="mt-2 text-2xl font-bold text-[#072f2e]">
              {availableCount}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Nomor tersedia dan format valid
            </p>

          </div>

          <div className={card}>

            <div className="flex items-center justify-between">

              <span className="text-sm text-slate-500">
                Chat Sudah Dibuka
              </span>

              <Icon
                name="check_circle"
                className="text-[#186764]"
              />

            </div>

            <p className="mt-2 text-2xl font-bold text-[#072f2e]">
              {openedCount}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Riwayat pada browser ini
            </p>

          </div>

          <div className={card}>

            <div className="flex items-center justify-between">

              <span className="text-sm text-slate-500">
                Perlu Diperiksa
              </span>

              <Icon
                name="warning"
                className="text-amber-500"
              />

            </div>

            <p className="mt-2 text-2xl font-bold text-amber-600">
              {invalidCount}
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Data pelanggan atau nomor tidak valid
            </p>

          </div>

        </div>
      )}

      {/* ========================================
          FILTER DAN PENCARIAN
          ======================================== */}

      <section
        className={`${card} flex flex-wrap items-center gap-3`}
      >
        <div className="relative min-w-56 flex-1">

          <input
            type="search"
            className={`${input} w-full`}
            placeholder="Cari nama, nomor, atau nota..."
            value={query}
            onChange={(event) =>
              setQuery(event.target.value)
            }
          />

        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => {
            void refreshAdminData();
          }}
          className={`${btn.ghost} disabled:opacity-50`}
        >
          <Icon
            name="refresh"
            className={
              loading ? "animate-spin" : ""
            }
          />

          Refresh

        </button>

        <Tabs
          value={kind}
          onChange={setKind}
          items={[
            [
              "siap",
              `Siap Diambil (${
                loading || error
                  ? "-"
                  : groups.siap.length
              })`,
            ],
            [
              "revisi",
              `Minta Foto Resep (${
                loading || error
                  ? "-"
                  : groups.revisi.length
              })`,
            ],
            [
              "cek-mata",
              `Cek Mata Ulang (${
                loading || error
                  ? "-"
                  : groups["cek-mata"].length
              })`,
            ],
          ]}
        />

      </section>

      {/* ========================================
          LOADING
          ======================================== */}

      {loading ? (
        <section className={card}>

          <div className="flex flex-col items-center justify-center gap-3 py-16">

            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#186764]/20 border-t-[#186764]" />

            <p className="text-sm text-slate-500">
              Memuat data pelanggan dan pesanan...
            </p>

          </div>

        </section>
      ) : error ? (

        /* ========================================
           ERROR BACKEND
           ======================================== */

        <section className={card}>

          <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">

            <Icon
              name="error"
              className="text-4xl text-red-500"
            />

            <h3 className="font-bold text-slate-700">
              Data Gagal Dimuat
            </h3>

            <p className="max-w-md text-sm text-slate-500">
              {error}
            </p>

            {unauthorized || forbidden ? (
              <Link
                href="/login"
                className={btn.primary}
              >
                Login Kembali
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  void refreshAdminData();
                }}
                className={btn.primary}
              >
                <Icon name="refresh" />

                Coba Lagi

              </button>
            )}

          </div>

        </section>
      ) : (

        /* ========================================
           DAFTAR CHAT
           ======================================== */

        <section className={card}>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">

            <div>

              <h3 className="font-bold text-[#072f2e]">
                {kind === "siap"
                  ? "Pesanan Siap Diambil"
                  : kind === "revisi"
                    ? "Pesanan Memerlukan Revisi"
                    : "Pengingat Cek Mata Ulang"}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {rows.length} data ditemukan
              </p>

            </div>

          </div>

          {/* DATA KOSONG */}

          {rows.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">

              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">

                <Icon
                  name="chat"
                  className="text-3xl text-slate-400"
                />

              </div>

              <h3 className="font-semibold text-slate-600">
                Tidak Ada Pelanggan
              </h3>

              <p className="max-w-sm text-sm text-slate-400">
                {query.trim()
                  ? "Tidak ada data yang sesuai dengan pencarian."
                  : kind === "siap"
                    ? "Belum ada pesanan yang siap diambil."
                    : kind === "revisi"
                      ? "Belum ada pesanan yang membutuhkan revisi."
                      : "Belum ada pelanggan dengan catatan resep lebih dari dua tahun."}
              </p>

              {query.trim() && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className={btn.ghost}
                >
                  Hapus Pencarian
                </button>
              )}

            </div>
          )}

          {/* BARIS PELANGGAN */}

          {rows.map((row) => {
            const done = opened.includes(
              row.key
            );

            const canContact = Boolean(
              row.customer && row.phone
            );

            return (
              <div
                key={row.key}
                className="flex flex-wrap items-start gap-4 border-b border-slate-100 py-4 text-sm last:border-0"
              >

                {/* IDENTITAS PELANGGAN */}

                <div className="w-48 space-y-1">

                  <div className="flex items-center gap-2">

                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#186764]/10 text-[#186764]">

                      <Icon name="person" />

                    </div>

                    <b className="break-words">
                      {row.name}
                    </b>

                  </div>

                  <div className="tabular-nums text-slate-500">
                    {row.customer?.phone ||
                      "Nomor belum tersedia"}
                  </div>

                  <div className="tabular-nums text-slate-500">
                    {row.order.id}
                  </div>

                  <div className="text-xs text-slate-400">
                    {formatDate(
                      row.order.createdAt
                    )}
                  </div>

                  <Link
                    href={`/admin/pesanan?open=${encodeURIComponent(
                      row.order.id
                    )}`}
                    className="inline-block text-xs font-semibold text-[#186764] hover:underline"
                  >
                    Lihat Pesanan
                  </Link>

                </div>

                {/* PREVIEW PESAN */}

                <div className="min-w-0 flex-1 basis-64 rounded-xl bg-slate-50 p-4">

                  <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">

                    <Icon name="chat" />

                    PREVIEW PESAN

                  </div>

                  <p className="whitespace-pre-wrap break-words leading-relaxed text-slate-700">
                    {row.message}
                  </p>

                </div>

                {/* TOMBOL WHATSAPP */}

                <div className="flex w-40 flex-col items-center gap-2">

                  {canContact && row.phone ? (
                    <a
                      href={waLink(
                        row.phone,
                        row.message
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        mark(row.key)
                      }
                      className={`${
                        done
                          ? btn.ghost
                          : btn.primary
                      } w-full`}
                    >
                      <Icon name="send" />

                      {done
                        ? "Kirim Lagi"
                        : "Kirim WA"}

                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className={`${btn.ghost} w-full cursor-not-allowed opacity-50`}
                    >
                      <Icon name="send" />

                      Kirim WA

                    </button>
                  )}

                  {!canContact ? (
                    <span className="text-center text-xs text-amber-600">
                      {!row.customer
                        ? "Data pelanggan belum tersedia"
                        : "Nomor WhatsApp tidak valid"}
                    </span>
                  ) : done ? (
                    <span className="flex items-center gap-1 text-xs text-[#186764]">

                      <Icon name="check_circle" />

                      Chat sudah dibuka

                    </span>
                  ) : (
                    <span className="text-center text-xs text-slate-400">
                      Belum dibuka
                    </span>
                  )}

                </div>

              </div>
            );
          })}

        </section>
      )}

      {/* ========================================
          INFORMASI RIWAYAT
          ======================================== */}

      <p className="text-center text-xs leading-relaxed text-slate-400">
        Riwayat chat dibuka disimpan secara lokal
        pada browser. Sistem belum dapat
        memastikan apakah pesan telah dikirim,
        diterima, atau dibaca oleh pelanggan.
      </p>
    </>
  );
}