"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { useAdmin } from "../context/AdminContext";
import { ORDER_TYPE, STATUS } from "../data/adminData";

import type {
  Order,
  OrderStatus,
  OrderType,
} from "../types/admin";

import {
  formatDate,
  rupiah,
  waLink,
} from "../utils/customerUtils";

import { exportOrdersExcel } from "../utils/exportOrders";
import { printSPK } from "../utils/printSPK";

import {
  Badge,
  Field,
  Icon,
  Modal,
  PageHeader,
  RxTable,
  Stat,
  Tabs,
  btn,
  card,
  input,
} from "./AdminUI";

import PeriodFilter, {
  inPeriod,
  periodLabel,
  type PeriodValue,
} from "./PeriodFilter";

function frameTypeLabel(type: NonNullable<Order["frameSize"]>["type"]) {
  return type === "full_rim" ? "Full Rim" : type === "semi_rimless" ? "Semi Rimless" : type === "rimless" ? "Rimless" : "-";
}

function frameMeasure(value: number | null | undefined) {
  return value == null ? "-" : `${value} mm`;
}

export default function AdminOrders() {
  const {
    orders,
    customers,

    ordersLoading,
    ordersError,
    ordersErrorStatus,
    refreshOrders,

    saving,
    savingError,

    setStatus,
    updateOrder,
    canChangeStatus,
    notify,
  } = useAdmin();

  const router = useRouter();
  const params = useSearchParams();

  // ========================================
  // FILTER PESANAN
  // ========================================

  const statusParam = params.get("status");

  const tab: "semua" | OrderStatus =
    statusParam &&
    Object.prototype.hasOwnProperty.call(
      STATUS,
      statusParam
    )
      ? (statusParam as OrderStatus)
      : "semua";

  const [query, setQuery] = useState("");

  const [type, setType] =
    useState<"" | OrderType>("");

  const [period, setPeriod] =
    useState<PeriodValue>({
      period: "semua",
      from: "",
      to: "",
    });

  const [picked, setPicked] =
    useState<string[]>([]);

  const [edit, setEdit] = useState<{
    id: string;
    status: OrderStatus;
    note: string;
  } | null>(null);

  const busy = saving || ordersLoading;

  // ========================================
  // DATA PELANGGAN
  // ========================================

  const customer = (id: string) =>
    customers.find((c) => c.id === id) ?? {
      id,
      name: "Pelanggan belum tersedia",
      phone: "",
    };

  // ========================================
  // FILTER DATA
  // ========================================

  const q = query.trim().toLowerCase();

  const dated = orders.filter((o) =>
    inPeriod(o.createdAt, period)
  );

  const list = dated.filter(
    (o) =>
      (tab === "semua" || o.status === tab) &&
      (!type || o.type === type) &&
      `${o.id} ${customer(o.customerId).name} ${
        customer(o.customerId).phone
      } ${o.frame} ${o.lens}`
        .toLowerCase()
        .includes(q)
  );

  const selected = list.filter((o) =>
    picked.includes(o.id)
  );

  const detail = orders.find(
    (o) => o.id === params.get("open")
  );

  const editOrder = orders.find(
    (o) => o.id === edit?.id
  );

  // ========================================
  // NAVIGASI
  // ========================================

  const go = (status: string) => {
    setPicked([]);

    router.replace(
      status === "semua"
        ? "/admin/pesanan"
        : `/admin/pesanan?status=${status}`
    );
  };

  const closeDetail = () => {
    router.replace(
      tab === "semua"
        ? "/admin/pesanan"
        : `/admin/pesanan?status=${tab}`
    );
  };

  const detailHref = (id: string) => {
    const search = new URLSearchParams();

    if (tab !== "semua") {
      search.set("status", tab);
    }

    search.set("open", id);

    return `/admin/pesanan?${search.toString()}`;
  };

  const count = (s: OrderStatus) =>
    dated.filter((o) => o.status === s).length;

  // ========================================
  // PILIHAN STATUS DARI BACKEND
  // ========================================

  const getAvailableStatuses = (
    order: Order
  ): OrderStatus[] => {
    if (
      order.status === "dibatalkan" ||
      order.status === "selesai"
    ) {
      return [order.status];
    }

    if (order.source !== "backend") {
      return Object.keys(STATUS) as OrderStatus[];
    }

    return Array.from(
      new Set([
        order.status,
        ...(order.nextStages ?? []),
      ])
    );
  };

  const availableStatuses = editOrder
    ? getAvailableStatuses(editOrder)
    : [];

  const canEditOrder = (order: Order) => {
    if (
      order.status === "dibatalkan" ||
      order.status === "selesai"
    ) {
      return false;
    }

    if (order.source !== "backend") {
      return true;
    }

    return (order.nextStages?.length ?? 0) > 0;
  };

  // ========================================
  // BUKA MODAL EDIT
  // ========================================

  const openEdit = (order: Order) => {
    if (busy) return;

    if (!canEditOrder(order)) {
      notify(
        "Pesanan ini tidak memiliki pilihan perubahan status."
      );
      return;
    }

    setEdit({
      id: order.id,
      status: order.status,
      note:
        order.source === "backend"
          ? order.revisionNote ?? ""
          : order.note ?? "",
    });
  };

  // ========================================
  // SIMPAN PERUBAHAN STATUS
  // ========================================

  const saveEdit = async () => {
    if (!edit || !editOrder || busy) return;

    if (
      !canChangeStatus(
        editOrder,
        edit.status
      )
    ) {
      notify(
        "Perubahan status tidak diizinkan backend."
      );
      return;
    }

    if (
      edit.status === "revisi" &&
      !edit.note.trim()
    ) {
      notify(
        "Masukkan alasan atau catatan revisi."
      );
      return;
    }

    if (
      editOrder.source === "backend" &&
      edit.status === editOrder.status
    ) {
      notify("Belum ada perubahan status.");
      return;
    }

    const patch: Partial<Order> = {
      status: edit.status,
    };

    // Catatan pesanan lokal.
    if (editOrder.source !== "backend") {
      patch.note = edit.note.trim();
    }

    // Catatan revisi untuk backend.
    if (
      editOrder.source === "backend" &&
      edit.status === "revisi"
    ) {
      patch.revisionNote =
        edit.note.trim();
    }

    const success = await updateOrder(
      edit.id,
      patch
    );

    if (!success) return;

    setEdit(null);

    notify(
      "Status pesanan berhasil diperbarui."
    );
  };

  // ========================================
  // EKSPOR EXCEL
  // ========================================

  const exportExcel = async () => {
    const status =
      tab === "semua"
        ? ""
        : STATUS[tab].label;

    const title =
      (status
        ? `Pesanan ${status}`
        : "Semua Pesanan") +
      (type
        ? ` (${ORDER_TYPE[type]})`
        : "");

    try {
      await exportOrdersExcel({
        filename: `${title
          .replace(/[^A-Za-z0-9]+/g, "-")
          .replace(/-$/, "")}.xlsx`,

        title,

        subtitle: periodLabel(period),

        headers: [
          "No",
          "No Nota",
          "Tanggal",
          "Pelanggan",
          "WhatsApp",
          "Tipe",
          "Frame",
          "Lebar Frame",
          "Bridge",
          "Tinggi Frame",
          "Diameter Lensa",
          "Jenis Frame",
          "Catatan Pelanggan",
          "Catatan Admin",
          "Lensa",
          "Status",
          "Total",
        ],

        rows: list.map((o, i) => [
          i + 1,
          o.id,
          formatDate(o.createdAt),
          customer(o.customerId).name,
          customer(o.customerId).phone,
          ORDER_TYPE[o.type],
          o.frame || "-",
          o.frameSize?.width ?? "-",
          o.frameSize?.bridge ?? "-",
          o.frameSize?.height ?? "-",
          o.frameSize?.lensDiameter ?? "-",
          frameTypeLabel(o.frameSize?.type ?? null),
          o.customerNote || "-",
          o.adminNote || "-",
          o.lens || "-",
          STATUS[o.status].label,
          o.total,
        ]),
      });
    } catch {
      notify(
        "Gagal membuat file Excel. Coba lagi."
      );
    }
  };

  // ========================================
  // TANDAI SIAP SECARA MASSAL
  // ========================================

  const markReady = async () => {
    if (busy) return;

    if (!selected.length) {
      notify("Pilih pesanan terlebih dahulu.");
      return;
    }

    const invalidOrder = selected.find(
      (o) =>
        o.status !== "sedang-dibuat" ||
        !canChangeStatus(o, "siap")
    );

    if (invalidOrder) {
      notify(
        "Pilih hanya pesanan Sedang Dibuat yang dapat ditandai siap."
      );
      return;
    }

    const ids = selected.map(
      (o) => o.id
    );

    const success = await setStatus(
      ids,
      "siap"
    );

    if (!success) return;

    setPicked([]);

    notify(
      `${ids.length} pesanan berhasil ditandai siap.`
    );
  };

  // ========================================
  // PESANAN SUDAH DITERIMA
  // ========================================

  const markCompleted = async (
    order: Order
  ) => {
    if (busy) return;

    if (
      !canChangeStatus(order, "selesai")
    ) {
      notify(
        "Pesanan belum dapat ditandai selesai."
      );
      return;
    }

    const success = await setStatus(
      [order.id],
      "selesai"
    );

    if (!success) return;

    notify("Pesanan berhasil diselesaikan.");
  };

  // ========================================
  // ERROR PENGAMBILAN DATA
  // ========================================

  if (ordersError && !ordersLoading) {
    return (
      <>
        <PageHeader
          title="Pesanan Masuk"
          desc="Kelola seluruh pesanan pelanggan."
        />

        <section className={card}>
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <h2 className="font-semibold text-red-700">
              Gagal memuat pesanan
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {ordersError}
            </p>

            {ordersErrorStatus && (
              <p className="mt-1 text-xs text-red-600">
                Status API: {ordersErrorStatus}
              </p>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                className={btn.primary}
                onClick={refreshOrders}
              >
                Coba Lagi
              </button>

              {ordersErrorStatus === 401 && (
                <Link
                  href="/login"
                  className={btn.ghost}
                >
                  Login Kembali
                </Link>
              )}
            </div>
          </div>
        </section>
      </>
    );
  }

  // ========================================
  // TAMPILAN UTAMA
  // ========================================

  return (
    <>
      <PageHeader
        title="Pesanan Masuk"
        desc="Cari, saring, dan ubah status pesanan."
      >
        <button
          type="button"
          onClick={exportExcel}
          disabled={!list.length || busy}
          className={btn.ghost}
        >
          <Icon name="download" />
          Ekspor Excel
        </button>

        <Link
          href="/admin/catat"
          className={btn.lime}
        >
          <Icon name="add" />
          Tambah Pesanan
        </Link>
      </PageHeader>

      {/* Loading pengambilan data */}
      {ordersLoading && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600"
        >
          Memuat pesanan dari backend...
        </div>
      )}

      {/* Loading penyimpanan */}
      {saving && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-700"
        >
          Menyimpan perubahan pesanan...
        </div>
      )}

      {/* Error penyimpanan */}
      {savingError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {savingError}
        </div>
      )}

      {/* Ringkasan pesanan */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Perlu Dicek"
          value={count("perlu-dicek")}
          icon="receipt_long"
          onClick={() => go("perlu-dicek")}
        />

        <Stat
          label="Sedang Dibuat"
          value={count("sedang-dibuat")}
          icon="build"
          onClick={() => go("sedang-dibuat")}
        />

        <Stat
          label="Siap Diambil"
          value={count("siap")}
          icon="local_shipping"
          onClick={() => go("siap")}
        />
      </div>

      <section className={card}>
        {/* Filter status */}
        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            value={tab}
            onChange={go}
            items={[
              ["semua", "Semua"],

              ...(
                Object.keys(STATUS) as OrderStatus[]
              ).map(
                (s): [OrderStatus, string] => [
                  s,
                  STATUS[s].label,
                ]
              ),
            ]}
          />
        </div>

        {/* Pencarian, tipe, dan waktu */}
        <div className="my-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <input
            className={`${input} min-w-0 sm:max-w-sm`}
            placeholder="Cari nota, nama, WA, frame..."
            value={query}
            onChange={(e) =>
              setQuery(e.target.value)
            }
          />

          <select
            className={`${input} sm:!w-auto sm:min-w-[180px]`}
            value={type}
            onChange={(e) =>
              setType(
                e.target.value as OrderType | ""
              )
            }
          >
            <option value="">
              Semua Tipe
            </option>

            {Object.entries(ORDER_TYPE).map(
              ([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              )
            )}
          </select>

          <div className="flex flex-wrap items-center gap-2">
            <PeriodFilter
              value={period}
              onChange={setPeriod}
            />
          </div>

          <button
            type="button"
            className={btn.ghost}
            disabled={busy}
            onClick={refreshOrders}
          >
            <Icon name="refresh" />
            Refresh
          </button>
        </div>

        {/* Aksi pesanan terpilih */}
        {selected.length > 0 && (
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-[var(--admin-accent,#c99738)]/30 p-3 text-sm">
            <b className="mr-auto">
              {selected.length} pesanan dipilih
            </b>

            <button
              type="button"
              className={btn.ghost}
              disabled={busy}
              onClick={() => {
                const lab = selected.filter(
                  (o) =>
                    o.status === "sedang-dibuat"
                );

                if (lab.length) {
                  printSPK(lab, customers);
                } else {
                  notify(
                    "SPK hanya untuk pesanan Sedang Dibuat."
                  );
                }
              }}
            >
              <Icon name="print" />
              Cetak SPK
            </button>

            <button
              type="button"
              className={btn.primary}
              disabled={
                busy ||
                !selected.every(
                  (o) =>
                    o.status === "sedang-dibuat" &&
                    canChangeStatus(o, "siap")
                )
              }
              onClick={markReady}
            >
              {saving
                ? "Menyimpan..."
                : "Tandai Siap"}
            </button>
          </div>
        )}

        {/* Tabel pesanan */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase text-slate-500">
              <tr>
                <th className="p-2">
                  <input
                    type="checkbox"
                    aria-label="Pilih semua"
                    disabled={busy}
                    checked={
                      list.length > 0 &&
                      selected.length === list.length
                    }
                    onChange={(e) =>
                      setPicked(
                        e.target.checked
                          ? list.map((o) => o.id)
                          : []
                      )
                    }
                  />
                </th>

                {[
                  "Nota",
                  "Pelanggan",
                  "Produk",
                  "Status",
                  "Total",
                  "Aksi",
                ].map((h) => (
                  <th key={h} className="p-2">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {list.map((o) => (
                <tr
                  key={o.id}
                  className="border-t border-slate-100 hover:bg-slate-50"
                >
                  <td className="p-2">
                    <input
                      type="checkbox"
                      aria-label={`Pilih ${o.id}`}
                      disabled={busy}
                      checked={picked.includes(o.id)}
                      onChange={() =>
                        setPicked((p) =>
                          p.includes(o.id)
                            ? p.filter(
                                (x) => x !== o.id
                              )
                            : [...p, o.id]
                        )
                      }
                    />
                  </td>

                  {/* Nomor nota */}
                  <td className="p-2 tabular-nums">
                    <b>{o.id}</b>

                    <br />

                    <span className="text-slate-500">
                      {formatDate(o.createdAt)}
                    </span>

                    {o.source === "local" && (
                      <div className="mt-1 text-xs text-amber-600">
                        Data lokal
                      </div>
                    )}
                  </td>

                  {/* Pelanggan */}
                  <td className="p-2">
                    {customer(o.customerId).name}

                    <br />

                    <span className="text-slate-500">
                      {customer(o.customerId).phone ||
                        "-"}
                    </span>
                  </td>

                  {/* Produk */}
                  <td className="p-2">
                    {[o.frame, o.lens]
                      .filter(Boolean)
                      .join(" + ")}

                    <br />

                    <span className="text-slate-500">
                      {ORDER_TYPE[o.type]}
                    </span>
                  </td>

                  {/* Status */}
                  <td className="p-2">
                    <Badge status={o.status} />
                  </td>

                  {/* Total */}
                  <td className="whitespace-nowrap p-2 tabular-nums">
                    {rupiah(o.total)}
                  </td>

                  {/* Aksi */}
                  <td className="whitespace-nowrap p-2">
                    <Link
                      href={detailHref(o.id)}
                      className={btn.ghost}
                    >
                      Lihat
                    </Link>{" "}

                    <button
                      type="button"
                      className={`${btn.ghost} disabled:cursor-not-allowed disabled:opacity-40`}
                      disabled={
                        busy || !canEditOrder(o)
                      }
                      onClick={() => openEdit(o)}
                    >
                      Ubah
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Data kosong */}
        {!ordersLoading && list.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">
            Tidak ada pesanan yang cocok.
          </p>
        )}

        {!ordersLoading && list.length > 0 && (
          <p className="mt-4 text-xs text-slate-500">
            Menampilkan {list.length} dari{" "}
            {orders.length} pesanan.
          </p>
        )}
      </section>

      {/* ========================================
          MODAL DETAIL PESANAN
          ======================================== */}

      {detail && (
        <Modal
          title={`Detail ${detail.id}`}
          onClose={() => {
            if (!saving) closeDetail();
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <b>
                {customer(detail.customerId).name}
              </b>

              <br />

              {customer(detail.customerId).phone ||
                "-"}
            </div>

            <Badge status={detail.status} />
          </div>

          {detail.source === "local" && (
            <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-700">
              Pesanan ini masih tersimpan secara
              lokal, belum masuk database backend.
            </div>
          )}

          {/* Informasi produk */}
          <p className="text-sm">
            {[detail.frame, detail.lens]
              .filter(Boolean)
              .join(" + ")}

            <br />

            {ORDER_TYPE[detail.type]} •{" "}
            {rupiah(detail.total)}
          </p>

          {/* Spesifikasi frame */}
          <section className="rounded-xl border border-slate-200 p-3 text-sm">
            <b>Spesifikasi Frame</b>
            <p className="mt-2 text-slate-600">
              {detail.frame || (detail.type === "lensa" ? "Lensa saja / tanpa frame katalog" : "Frame belum tersedia")}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              {[
                ["Lebar frame", frameMeasure(detail.frameSize?.width)],
                ["Bridge", frameMeasure(detail.frameSize?.bridge)],
                ["Tinggi frame", frameMeasure(detail.frameSize?.height)],
                ["Diameter lensa", frameMeasure(detail.frameSize?.lensDiameter)],
                ["Jenis frame", frameTypeLabel(detail.frameSize?.type ?? null)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg bg-slate-50 p-2">
                  <dt className="text-xs text-slate-500">{label}</dt>
                  <dd className="mt-1 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            {detail.type === "lensa" && (
              <p className="mt-3 text-xs text-amber-700">
                Jika menggunakan frame pelanggan, pastikan frame telah diterima dan diperiksa sebelum perakitan. Status penerimaan belum tersedia pada sistem.
              </p>
            )}
          </section>

          {/* Resep */}
          {detail.rx ? (
            <RxTable rx={detail.rx} />
          ) : (
            <p className="text-sm text-slate-500">
              Tanpa resep.
            </p>
          )}

          {/* Sumber resep */}
          {detail.prescriptionSource && (
            <div className="rounded-lg bg-slate-50 p-3 text-sm">
              <span className="font-medium">
                Sumber resep:{" "}
              </span>

              {detail.prescriptionSource === "OCR"
                ? "Ekstraksi AI / OCR"
                : "Input Manual"}
            </div>
          )}

          {/* Peringatan OCR */}
          {!!detail.prescriptionWarnings?.length && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <b>Peringatan resep</b>

              <ul className="mt-2 list-disc space-y-1 pl-5">
                {detail.prescriptionWarnings.map(
                  (warning, index) => (
                    <li key={index}>
                      {warning}
                    </li>
                  )
                )}
              </ul>
            </div>
          )}

          {/* Dokter */}
          <p className="text-sm">
            Dokter: {detail.doctor || "-"}
          </p>

          {/* Catatan */}
          {detail.source === "backend" ? (
            <div className="space-y-2 text-sm">
              <div className="rounded-lg bg-slate-50 p-3">
                <b>Catatan Pelanggan</b>
                <p className="mt-1 whitespace-pre-wrap break-words">{detail.customerNote || "-"}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <b>Catatan Admin</b>
                <p className="mt-1 whitespace-pre-wrap break-words">{detail.adminNote || "-"}</p>
              </div>
            </div>
          ) : (
            <p className="text-sm">Catatan: {detail.note || "-"}</p>
          )}

          {/* Lampiran catatan pelanggan: menunggu kontrak API */}
          <section className="rounded-xl border border-slate-200 p-3 text-sm">
            <div className="flex items-center gap-2 text-[#186764]">
              <Icon name="attach_file" />
              <b>Lampiran Catatan Pelanggan</b>
            </div>
            <div className="mt-3 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-4 text-center">
              <Icon name="image" />
              <p className="mt-2 font-medium text-slate-600">
                Lampiran belum terintegrasi
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Foto catatan dapat ditampilkan setelah API lampiran pesanan tersedia.
              </p>
            </div>
          </section>

          {/* Catatan revisi */}
          {detail.revisionNote && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <b>Catatan Revisi</b>

              <p className="mt-1">
                {detail.revisionNote}
              </p>
            </div>
          )}

          {/* Progres lab */}
          {detail.status === "sedang-dibuat" && (
            <div className="rounded-xl border border-slate-200 p-3 text-sm">
              <b>Progres Laboratorium</b>

              <div className="mt-2 space-y-1 text-slate-600">
                <p>
                  Meja: {detail.lab.table}
                </p>

                <p>
                  Tahapan: {detail.lab.step}/4
                </p>

                <p>
                  Quality Control:{" "}
                  {
                    detail.lab.qc.filter(Boolean)
                      .length
                  }
                  /4
                </p>
              </div>
            </div>
          )}

          {/* Aksi detail */}
          <div className="flex flex-wrap justify-end gap-2">
            {customer(detail.customerId).phone.trim() && (
              <a
                className={btn.ghost}
                target="_blank"
                rel="noreferrer"
                href={waLink(
                  customer(detail.customerId).phone,
                  `Halo, pesanan ${detail.id} berstatus: ${
                    STATUS[detail.status].label
                  }.`
                )}
              >
                <Icon name="chat" />
                WhatsApp
              </a>
            )}

            {(detail.status === "perlu-dicek" ||
              detail.status === "revisi") && (
              <Link
                className={btn.primary}
                href={`/admin/validasi?id=${encodeURIComponent(
                  detail.id
                )}`}
              >
                Cek Resep
              </Link>
            )}

            {detail.status === "sedang-dibuat" && (
              <Link
                className={btn.primary}
                href={`/admin/lab?id=${encodeURIComponent(
                  detail.id
                )}`}
              >
                Buka di Lab
              </Link>
            )}

            {detail.status === "siap" &&
              canChangeStatus(detail, "selesai") && (
                <button
                  type="button"
                  className={btn.lime}
                  disabled={busy}
                  onClick={() =>
                    markCompleted(detail)
                  }
                >
                  {saving
                    ? "Menyimpan..."
                    : "Sudah Diterima"}
                </button>
              )}
          </div>
        </Modal>
      )}

      {/* ========================================
          MODAL UBAH STATUS
          ======================================== */}

      {edit && editOrder && (
        <Modal
          title={`Ubah Status ${edit.id}`}
          onClose={() => {
            if (!saving) setEdit(null);
          }}
        >
          <div className="rounded-xl bg-slate-50 p-3 text-sm">
            <p className="mb-2 text-slate-500">
              Status saat ini
            </p>

            <Badge status={editOrder.status} />
          </div>

          <Field label="Status Baru">
            <select
              className={input}
              value={edit.status}
              disabled={busy}
              onChange={(e) =>
                setEdit({
                  ...edit,
                  status:
                    e.target.value as OrderStatus,
                })
              }
            >
              {availableStatuses.map((status) => (
                <option
                  key={status}
                  value={status}
                >
                  {STATUS[status].label}
                </option>
              ))}
            </select>
          </Field>

          {/* Catatan revisi backend */}
          {(edit.status === "revisi" ||
            editOrder.source !== "backend") && (
            <Field
              label={
                edit.status === "revisi"
                  ? "Alasan Revisi"
                  : "Catatan"
              }
            >
              <textarea
                className={input}
                rows={3}
                disabled={busy}
                placeholder={
                  edit.status === "revisi"
                    ? "Masukkan alasan revisi resep..."
                    : "Tambahkan catatan..."
                }
                value={edit.note}
                onChange={(e) =>
                  setEdit({
                    ...edit,
                    note: e.target.value,
                  })
                }
              />
            </Field>
          )}

          {editOrder.source === "backend" && (
            <p className="text-xs text-slate-500">
              Pilihan status mengikuti tahapan yang
              diizinkan oleh backend.
            </p>
          )}

          {edit.status === "dibatalkan" &&
            editOrder.status !== "dibatalkan" && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                Pastikan pesanan memang akan
                dibatalkan sebelum menyimpan
                perubahan.
              </div>
            )}

          {savingError && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {savingError}
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={btn.ghost}
              disabled={busy}
              onClick={() => setEdit(null)}
            >
              Batal
            </button>

            <button
              type="button"
              className={`${btn.primary} disabled:cursor-not-allowed disabled:opacity-50`}
              disabled={
                busy ||
                !availableStatuses.includes(
                  edit.status
                ) ||
                (editOrder.source === "backend" &&
                  edit.status === editOrder.status) ||
                (edit.status === "revisi" &&
                  !edit.note.trim())
              }
              onClick={saveEdit}
            >
              {saving
                ? "Menyimpan..."
                : "Simpan Perubahan"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}