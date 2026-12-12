"use client";

import Link from "next/link";

import { useSearchParams } from "next/navigation";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAdmin } from "../context/AdminContext";

import type {
  Order,
  Rx,
} from "../types/admin";

import {
  formatDate,
  waLink,
  yearsSince,
} from "../utils/customerUtils";

import { exportOrdersExcel } from "../utils/exportOrders";

import { printPrescription } from "../utils/printPrescription";

import {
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

// ========================================
// TYPE
// ========================================

type PrescriptionFilter =
  | "semua"
  | "aktif"
  | "lama"
  | "repeat";

type PrescriptionOrder = Order & {
  rx: Rx;
};

// ========================================
// VALIDASI DATA RESEP
// ========================================

function hasPrescription(
  order: Order
): order is PrescriptionOrder {
  if (
    order.source !== "backend" ||
    order.status === "dibatalkan" ||
    order.status === "menunggu-pembayaran" ||
    !order.rx
  ) {
    return false;
  }

  const right = order.rx.od.sph.trim();
  const left = order.rx.os.sph.trim();

  return (
    right !== "" &&
    left !== "" &&
    Number.isFinite(Number(right)) &&
    Number.isFinite(Number(left))
  );
}

function isOld(iso: string) {
  return yearsSince(iso) > 2;
}

// ========================================
// ADMIN PRESCRIPTIONS
// ========================================

export default function AdminPrescriptions() {
  const searchParams = useSearchParams();

  const customerParam = searchParams.get("c");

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

  // ========================================
  // STATE
  // ========================================

  const [picked, setPicked] =
    useState<string | null>(customerParam);

  const [pickedOrder, setPickedOrder] =
    useState<string | null>(null);

  const [query, setQuery] =
    useState("");

  const [filter, setFilter] =
    useState<PrescriptionFilter>("semua");

  const [photo, setPhoto] =
    useState("");

  const [exporting, setExporting] =
    useState(false);

  const [period, setPeriod] =
    useState<PeriodValue>({
      period: "semua",
      from: "",
      to: "",
    });

  // ========================================
  // LOADING DAN ERROR
  // ========================================

  const loading =
    ordersLoading || customersLoading;

  const error =
    ordersError || customersError;

  const errorStatus =
    ordersErrorStatus ?? customersErrorStatus;

  // ========================================
  // SINKRONISASI PARAMETER PELANGGAN
  // ========================================

  useEffect(() => {
    setPicked(customerParam);
    setPickedOrder(null);
  }, [customerParam]);

  // ========================================
  // DATA RESEP BACKEND
  // ========================================

  const prescriptionOrders = useMemo(
    () =>
      orders
        .filter(hasPrescription)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        ),
    [orders]
  );

  // ========================================
  // KELOMPOKKAN RESEP PER PELANGGAN
  // ========================================

  const records = useMemo(() => {
    const historyMap = new Map<
      string,
      PrescriptionOrder[]
    >();

    prescriptionOrders.forEach((order) => {
      const history =
        historyMap.get(order.customerId) ?? [];

      history.push(order);

      historyMap.set(
        order.customerId,
        history
      );
    });

    return customers
      .map((customer) => ({
        customer,

        history:
          historyMap.get(customer.id) ?? [],
      }))
      .filter(
        (record) => record.history.length > 0
      )
      .sort(
        (a, b) =>
          b.history[0].createdAt.localeCompare(
            a.history[0].createdAt
          )
      );
  }, [customers, prescriptionOrders]);

  // ========================================
  // FILTER PERIODE
  // ========================================

  const periodRecords = useMemo(
    () =>
      records
        .map((record) => ({
          ...record,

          periodHistory: record.history.filter(
            (order) =>
              inPeriod(order.createdAt, period)
          ),
        }))
        .filter(
          (record) =>
            record.periodHistory.length > 0
        ),
    [records, period]
  );

  // ========================================
  // PENCARIAN DAN FILTER
  // ========================================

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();

    return periodRecords.filter((record) => {
      if (
        customerParam &&
        record.customer.id !== customerParam
      ) {
        return false;
      }

      const latest =
        record.history[0].createdAt;

      const searchable = [
        record.customer.name,
        record.customer.phone,
        record.customer.email ?? "",

        ...record.history.map(
          (order) => order.id
        ),
      ]
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(q)) {
        return false;
      }

      if (filter === "aktif") {
        return yearsSince(latest) < 1;
      }

      if (filter === "lama") {
        return isOld(latest);
      }

      if (filter === "repeat") {
        return record.history.length > 1;
      }

      return true;
    });
  }, [
    periodRecords,
    query,
    filter,
    customerParam,
  ]);

  // ========================================
  // PELANGGAN DAN RESEP AKTIF
  // ========================================

  const active =
    list.find(
      (record) =>
        record.customer.id === picked
    ) ?? list[0];

  const latest = active?.history[0];

  const selectedOrder =
    active?.periodHistory.find(
      (order) => order.id === pickedOrder
    ) ?? active?.periodHistory[0];

  // ========================================
  // STATISTIK RESEP
  // ========================================

  const dated = periodRecords.flatMap(
    (record) => record.periodHistory
  );

  const repeatCount = periodRecords.filter(
    (record) => record.history.length > 1
  ).length;

  const oldCount = periodRecords.filter(
    (record) =>
      isOld(record.history[0].createdAt)
  ).length;

  // ========================================
  // DATA EKSPOR
  // ========================================

  const exportRows = list.flatMap(
    (record) =>
      record.periodHistory.map((order) => ({
        o: order,
        c: record.customer,
      }))
  );

  // ========================================
  // EKSPOR EXCEL
  // ========================================

  const exportExcel = async () => {
    if (
      exporting ||
      loading ||
      error ||
      !exportRows.length
    ) {
      return;
    }

    setExporting(true);

    const suffix = {
      semua: "",
      aktif: " (Aktif Kurang dari 1 Tahun)",
      lama: " (Perlu Cek Ulang)",
      repeat: " (Pesan Ulang)",
    }[filter];

    try {
      await exportOrdersExcel({
        filename:
          `Arsip-Resep${
            filter === "semua"
              ? ""
              : "-" + filter
          }.xlsx`,

        sheetName: "Resep",

        title:
          "Arsip Resep Pelanggan" + suffix,

        subtitle: periodLabel(period),

        headers: [
          "No",
          "No Nota",
          "Tanggal",
          "Pelanggan",
          "WhatsApp",
          "Lensa",
          "Status",
          "Sumber Resep",

          ...["Kanan", "Kiri"].flatMap(
            (side) =>
              [
                "SPH",
                "CYL",
                "AXIS",
                "ADD",
                "PD",
              ].map(
                (value) =>
                  `${value} ${side}`
              )
          ),

          "Total PD",
          "Dokter / Klinik",
        ],

        rows: exportRows.map(
          ({ o, c }, index) => {
            const rx = o.rx;

            const rightPD =
              rx.od.pd.trim();

            const leftPD =
              rx.os.pd.trim();

            const totalPD =
              rx.pdMode === "total"
                ? rx.pdTotal || "-"
                : rightPD &&
                    leftPD &&
                    Number.isFinite(
                      Number(rightPD)
                    ) &&
                    Number.isFinite(
                      Number(leftPD)
                    )
                  ? String(
                      Number(rightPD) +
                        Number(leftPD)
                    )
                  : "-";

            return [
              index + 1,
              o.id,
              formatDate(o.createdAt),
              c.name,
              c.phone || "-",
              o.lens || "-",
              o.status,

              o.prescriptionSource === "OCR"
                ? "OCR"
                : o.prescriptionSource === "MANUAL"
                  ? "Manual"
                  : "-",

              ...[rx.od, rx.os].flatMap(
                (eye) => [
                  eye.sph || "-",
                  eye.cyl || "-",
                  eye.axis || "-",
                  eye.add || "-",

                  rx.pdMode === "total"
                    ? "-"
                    : eye.pd || "-",
                ]
              ),

              totalPD,

              o.doctor || "-",
            ];
          }
        ),
      });

      notify(
        "Arsip resep berhasil diekspor."
      );
    } catch {
      notify(
        "Gagal membuat file Excel. Coba lagi."
      );
    } finally {
      setExporting(false);
    }
  };

  // ========================================
  // CETAK RESEP
  // ========================================

  const handlePrint = (
    order: PrescriptionOrder
  ) => {
    if (!active || loading || error) {
      return;
    }

    try {
      printPrescription(
        order,
        active.customer,
        settings
      );
    } catch {
      notify(
        "Gagal mencetak resep. Coba lagi."
      );
    }
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <>
      <PageHeader
        title="Data Resep Pelanggan"
        desc="Arsip resep, cetak salinan, dan pesan ulang."
      >
        <button
          type="button"
          className={btn.ghost}
          disabled={loading}
          onClick={refreshAdminData}
        >
          <Icon name="refresh" />
          Muat Ulang
        </button>

        <button
          type="button"
          className={btn.ghost}
          disabled={
            loading ||
            !!error ||
            exporting ||
            !exportRows.length
          }
          onClick={exportExcel}
        >
          <Icon name="download" />

          {exporting
            ? "Mengekspor..."
            : "Ekspor Excel"}
        </button>

        <Link
          href="/admin/catat"
          className={btn.lime}
        >
          <Icon name="add" />
          Input Resep Baru
        </Link>
      </PageHeader>

      {/* ========================================
          STATISTIK
          ======================================== */}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Total Arsip Resep"
          value={
            loading || error
              ? "—"
              : dated.length
          }
          icon="folder_shared"
        />

        <Stat
          label="Pelanggan Pesan Ulang"
          value={
            loading || error
              ? "—"
              : repeatCount
          }
          icon="autorenew"
          onClick={() =>
            setFilter("repeat")
          }
        />

        <Stat
          label="Perlu Cek Mata (> 2 thn)"
          value={
            loading || error
              ? "—"
              : oldCount
          }
          icon="event_busy"
          onClick={() =>
            setFilter("lama")
          }
        />
      </div>

      {/* ========================================
          FILTER
          ======================================== */}

      <section
        className={`${card} flex flex-wrap items-center gap-3`}
      >
        <input
          type="search"
          className={`${input} min-w-56 flex-1`}
          placeholder="Cari nama, nota, atau WhatsApp..."
          value={query}
          onChange={(e) =>
            setQuery(e.target.value)
          }
        />

        <Tabs
          value={filter}
          onChange={setFilter}
          items={[
            ["semua", "Semua"],
            ["aktif", "Aktif (< 1 thn)"],
            ["lama", "Perlu Cek Ulang"],
            ["repeat", "Pesan Ulang"],
          ]}
        />

        <PeriodFilter
          value={period}
          onChange={setPeriod}
        />
      </section>

      {/* FILTER PELANGGAN DARI DAFTAR PELANGGAN */}

      {customerParam && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-100 bg-teal-50 p-3 text-sm text-teal-800">
          <span>
            Menampilkan resep pelanggan yang dipilih.
          </span>

          <Link
            href="/admin/resep"
            className={btn.ghost}
          >
            Lihat Semua Pelanggan
          </Link>
        </div>
      )}

      {/* ========================================
          LOADING
          ======================================== */}

      {loading && (
        <section className={card}>
          <div className="flex items-center justify-center gap-3 py-12 text-sm text-slate-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-[#072f2e]" />

            Memuat data resep pelanggan...
          </div>
        </section>
      )}

      {/* ========================================
          ERROR
          ======================================== */}

      {!loading && error && (
        <section className={card}>
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <div className="flex items-center gap-2 font-semibold">
              <Icon name="error" />
              Gagal Memuat Data Resep
            </div>

            <p className="mt-2">
              {error}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={btn.ghost}
                onClick={refreshAdminData}
              >
                Coba Lagi
              </button>

              {(errorStatus === 401 ||
                errorStatus === 403) && (
                <Link
                  href="/login"
                  className={btn.primary}
                >
                  Login Kembali
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ========================================
          DATA RESEP
          ======================================== */}

      {!loading && !error && (
        <div className="grid items-start gap-4 xl:grid-cols-5">
          {/* ========================================
              DAFTAR PELANGGAN
              ======================================== */}

          <section
            className={`${card} h-fit xl:col-span-2`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">
                Daftar Resep
              </h2>

              <span className="text-xs text-slate-500">
                {list.length} pelanggan
              </span>
            </div>

            {list.length === 0 && (
              <div className="py-8 text-center text-sm text-slate-500">
                <Icon name="folder_shared" />

                <p className="mt-2">
                  Data resep tidak ditemukan.
                </p>

                <p className="mt-1 text-xs">
                  Coba ubah pencarian atau filter.
                </p>
              </div>
            )}

            {list.map((record) => (
              <button
                key={record.customer.id}
                type="button"
                onClick={() => {
                  setPicked(
                    record.customer.id
                  );

                  setPickedOrder(null);
                }}
                className={`block w-full cursor-pointer rounded-xl p-3 text-left text-sm ${
                  active?.customer.id ===
                  record.customer.id
                    ? "bg-[var(--admin-accent,#c99738)]/30"
                    : "hover:bg-slate-50"
                }`}
              >
                <b>
                  {record.customer.name}
                </b>

                <br />

                <span className="text-slate-500">
                  {formatDate(
                    record.periodHistory[0]
                      .createdAt
                  )}

                  {" • "}

                  {record.periodHistory.length} resep
                </span>

                {record.customer.phone && (
                  <p className="mt-1 text-xs text-slate-500">
                    {record.customer.phone}
                  </p>
                )}
              </button>
            ))}
          </section>

          {/* ========================================
              DETAIL RESEP
              ======================================== */}

          {active && selectedOrder ? (
            <section
              className={`${card} flex flex-col gap-4 xl:col-span-3`}
            >
              {/* DATA PELANGGAN */}

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold">
                    {active.customer.name}
                  </h2>

                  <p className="text-sm text-slate-500">
                    {active.customer.phone ||
                      "Nomor HP belum tersedia"}
                  </p>

                  {latest && (
                    <p className="mt-1 text-xs text-slate-500">
                      Resep terakhir{" "}
                      {formatDate(
                        latest.createdAt
                      )}
                    </p>
                  )}
                </div>

                <Link
                  href={`/admin/pesanan?open=${encodeURIComponent(
                    selectedOrder.id
                  )}`}
                  className={btn.ghost}
                >
                  Lihat Pesanan
                </Link>
              </div>

              {/* INFORMASI RESEP */}

              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">
                    Nomor Nota
                  </p>

                  <b>
                    {selectedOrder.id}
                  </b>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Tanggal Resep
                  </p>

                  <b>
                    {formatDate(
                      selectedOrder.createdAt
                    )}
                  </b>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Jenis Lensa
                  </p>

                  <b>
                    {selectedOrder.lens || "-"}
                  </b>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Dokter / Klinik
                  </p>

                  <b>
                    {selectedOrder.doctor || "-"}
                  </b>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Sumber Resep
                  </p>

                  <b>
                    {selectedOrder.prescriptionSource ===
                    "OCR"
                      ? "Gen AI OCR"
                      : selectedOrder.prescriptionSource ===
                          "MANUAL"
                        ? "Input Manual"
                        : "Belum diketahui"}
                  </b>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Model Frame
                  </p>

                  <b>
                    {selectedOrder.frame || "-"}
                  </b>
                </div>
              </div>

              {/* UKURAN LENSA */}

              <div>
                <h3 className="mb-3 text-sm font-bold">
                  Ukuran Lensa
                </h3>

                <RxTable
                  rx={selectedOrder.rx}
                />
              </div>

              {/* CATATAN PEMBACAAN AI */}

              {!!selectedOrder
                .prescriptionWarnings?.length && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  <div className="flex items-center gap-2 font-semibold">
                    <Icon name="warning" />

                    Catatan Pembacaan AI
                  </div>

                  <ul className="mt-2 list-disc space-y-1 pl-5">
                    {selectedOrder.prescriptionWarnings.map(
                      (warning, index) => (
                        <li key={index}>
                          {warning}
                        </li>
                      )
                    )}
                  </ul>
                </div>
              )}

              {/* CATATAN RESEP */}

              {selectedOrder.note && (
                <div className="rounded-xl bg-slate-50 p-3 text-sm">
                  <h3 className="mb-1 font-semibold">
                    Catatan
                  </h3>

                  <p className="whitespace-pre-wrap text-slate-600">
                    {selectedOrder.note}
                  </p>
                </div>
              )}

              {/* FOTO RESEP */}

              <div className="rounded-xl border border-slate-200 p-3">
                <h3 className="mb-2 text-sm font-bold">
                  Foto Resep
                </h3>

                {selectedOrder.photo ? (
                  <button
                    type="button"
                    className={btn.ghost}
                    onClick={() =>
                      setPhoto(
                        selectedOrder.photo ?? ""
                      )
                    }
                  >
                    <Icon name="image" />

                    Lihat Foto Resep
                  </button>
                ) : (
                  <div className="rounded-xl bg-slate-50 p-4 text-center text-xs text-slate-500">
                    <Icon name="image_not_supported" />

                    <p className="mt-2">
                      Foto resep asli belum tersedia
                      pada arsip backend.
                    </p>
                  </div>
                )}
              </div>

              {/* ========================================
                  RIWAYAT RESEP
                  ======================================== */}

              <div>
                <h3 className="mb-2 text-sm font-bold">
                  Riwayat Resep
                </h3>

                {active.periodHistory.map(
                  (order) => (
                    <div
                      key={order.id}
                      className={`flex flex-wrap items-center gap-2 rounded-lg border-t border-slate-100 p-2 text-sm tabular-nums ${
                        selectedOrder.id === order.id
                          ? "bg-teal-50"
                          : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setPickedOrder(
                            order.id
                          )
                        }
                        className="min-w-40 flex-1 text-left"
                      >
                        <b className="text-xs">
                          {formatDate(
                            order.createdAt
                          )}
                        </b>

                        <p className="mt-1 text-sm">
                          OD {order.rx.od.sph || "-"}
                          {" / "}
                          OS {order.rx.os.sph || "-"}
                        </p>

                        <p className="text-xs text-slate-500">
                          {order.lens || "-"}
                        </p>
                      </button>

                      {order.photo && (
                        <button
                          type="button"
                          className={btn.ghost}
                          onClick={() =>
                            setPhoto(
                              order.photo ?? ""
                            )
                          }
                        >
                          Foto
                        </button>
                      )}

                      <button
                        type="button"
                        className={btn.ghost}
                        onClick={() =>
                          handlePrint(order)
                        }
                      >
                        <Icon name="print" />

                        Cetak
                      </button>
                    </div>
                  )
                )}
              </div>

              {/* ========================================
                  TOMBOL AKSI
                  ======================================== */}

              <div className="flex flex-wrap justify-end gap-2">
                {active.customer.phone && (
                  <a
                    className={btn.ghost}
                    target="_blank"
                    rel="noreferrer"
                    href={waLink(
                      active.customer.phone,

                      `Halo ${active.customer.name}, kami dari ${settings.profile.name}. Kami ingin mengingatkan untuk melakukan pemeriksaan mata kembali apabila diperlukan.`
                    )}
                  >
                    <Icon name="chat" />

                    Ingatkan Cek Mata
                  </a>
                )}

                <button
                  type="button"
                  className={btn.ghost}
                  onClick={() =>
                    handlePrint(selectedOrder)
                  }
                >
                  <Icon name="print" />

                  Cetak Resep
                </button>

                <Link
                  className={btn.primary}
                  href={`/admin/catat?repeat=${encodeURIComponent(
                    selectedOrder.id
                  )}`}
                >
                  <Icon name="autorenew" />

                  Pesan Ulang
                </Link>
              </div>
            </section>
          ) : (
            <section
              className={`${card} xl:col-span-3`}
            >
              <div className="py-12 text-center text-sm text-slate-500">
                <Icon name="description" />

                <p className="mt-2">
                  Belum ada resep yang dapat ditampilkan.
                </p>
              </div>
            </section>
          )}
        </div>
      )}

      {/* ========================================
          MODAL FOTO RESEP
          ======================================== */}

      {photo && (
        <Modal
          title="Foto Resep"
          onClose={() => setPhoto("")}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}

          <img
            src={photo}
            alt="Foto resep pelanggan"
            className="max-h-[70vh] w-full rounded-xl object-contain"
          />
        </Modal>
      )}
    </>
  );
}