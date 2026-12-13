"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useAdmin } from "../context/AdminContext";

import {
  fetchAdminSummary,
} from "../services/adminService";

import type {
  AdminSummary,
  OrderStatus,
} from "../types/admin";

import { rupiah } from "../utils/customerUtils";

import {
  Badge,
  Icon,
  PageHeader,
  Stat,
  Tabs,
  btn,
  card,
  input,
} from "./AdminUI";

type Period =
  | "minggu"
  | "bulan"
  | "tahun"
  | "semua"
  | "rentang";

const TEAL =
  "var(--admin-primary, #186764)";

const GOLD =
  "var(--admin-accent, #c99738)";

// ========================================
// HELPER TANGGAL
// ========================================

const dayKey = (d: Date) =>
  d.toLocaleDateString("sv-SE");

function periodBounds(
  period: Period,
  from: string,
  to: string
): [string, string] {
  const now = new Date();
  const today = dayKey(now);

  if (period === "minggu") {
    const monday = new Date(now);

    monday.setDate(
      now.getDate() -
      ((now.getDay() + 6) % 7)
    );

    return [
      dayKey(monday),
      today,
    ];
  }

  if (period === "bulan") {
    return [
      today.slice(0, 7) + "-01",
      today,
    ];
  }

  if (period === "tahun") {
    return [
      today.slice(0, 4) + "-01-01",
      today,
    ];
  }

  if (period === "rentang") {
    return [
      from || "0000-01-01",
      to || "9999-12-31",
    ];
  }

  return [
    "0000-01-01",
    "9999-12-31",
  ];
}

// ========================================
// VALIDASI RESPONSE API
// ========================================

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isNumber(
  value: unknown
): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0
  );
}

function parseAdminSummary(
  value: unknown
): AdminSummary {
  if (
    !isRecord(value) ||
    !isRecord(value.period) ||
    !isRecord(value.tasks) ||
    !Array.isArray(value.chart)
  ) {
    throw new Error(
      "Format ringkasan dashboard tidak valid."
    );
  }

  const period = value.period;
  const tasks = value.tasks;

  if (
    !isNumber(period.orders) ||
    !isNumber(period.revenue) ||
    !isNumber(period.toProcess) ||
    !isNumber(period.ready)
  ) {
    throw new Error(
      "Format statistik dashboard tidak valid."
    );
  }

  if (
    !isNumber(tasks["perlu-dicek"]) ||
    !isNumber(tasks.revisi) ||
    !isNumber(tasks["sedang-dibuat"]) ||
    !isNumber(tasks.siap)
  ) {
    throw new Error(
      "Format tugas prioritas tidak valid."
    );
  }

  const chart = value.chart.map(
    (item: unknown) => {
      if (
        !isRecord(item) ||
        typeof item.key !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(
          item.key
        ) ||
        !isNumber(item.frameLens) ||
        !isNumber(item.lensOnly) ||
        !isNumber(item.revenue)
      ) {
        throw new Error(
          "Format grafik dashboard tidak valid."
        );
      }

      return {
        key: item.key,
        frameLens: item.frameLens,
        lensOnly: item.lensOnly,
        revenue: item.revenue,
      };
    }
  );

  return {
    period: {
      orders: period.orders,
      revenue: period.revenue,
      toProcess: period.toProcess,
      ready: period.ready,
    },

    tasks: {
      "perlu-dicek":
        tasks["perlu-dicek"],

      revisi:
        tasks.revisi,

      "sedang-dibuat":
        tasks["sedang-dibuat"],

      siap:
        tasks.siap,
    },

    chart,
  };
}

// ========================================
// DASHBOARD ADMIN
// ========================================

export default function AdminDashboard() {
  const {
    orders,
    customers,

    ordersLoading,
    ordersError,
    refreshOrders,

    saving,
  } = useAdmin();

  const router = useRouter();

  const [summary, setSummary] =
    useState<AdminSummary | null>(null);

  const [summaryLoading, setSummaryLoading] =
    useState(true);

  const [summaryError, setSummaryError] =
    useState("");

  const [revision, setRevision] =
    useState(0);

  const [period, setPeriod] =
    useState<Period>("bulan");

  const [from, setFrom] =
    useState("");

  const [to, setTo] =
    useState("");

  const [filter, setFilter] =
    useState<"semua" | OrderStatus>(
      "semua"
    );

  // ========================================
  // REFRESH DASHBOARD
  // ========================================

  const refreshDashboard =
    useCallback(() => {
      refreshOrders();

      setRevision(
        (value) => value + 1
      );
    }, [refreshOrders]);

  // ========================================
  // FETCH API SUMMARY
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    const loadSummary = async () => {
      setSummaryLoading(true);
      setSummaryError("");

      try {
        const response =
          await fetchAdminSummary(
            controller.signal
          );

        if (
          controller.signal.aborted
        ) {
          return;
        }

        const data =
          parseAdminSummary(response);

        setSummary(data);
      } catch (error) {
        if (
          controller.signal.aborted
        ) {
          return;
        }

        setSummary(null);

        setSummaryError(
          error instanceof Error
            ? error.message
            : "Gagal memuat ringkasan toko."
        );
      } finally {
        if (
          !controller.signal.aborted
        ) {
          setSummaryLoading(false);
        }
      }
    };

    void loadSummary();

    return () =>
      controller.abort();
  }, [revision, ordersLoading, saving]);

  // ========================================
  // FILTER PESANAN TERBARU
  // ========================================

  const [start, end] =
    periodBounds(
      period,
      from,
      to
    );

  const backendOrders =
    orders.filter(
      (order) =>
        order.source === "backend"
    );

  const inPeriod =
    backendOrders.filter((order) => {
      const key = dayKey(
        new Date(order.createdAt)
      );

      return (
        key >= start &&
        key <= end
      );
    });

  const recent = inPeriod
    .filter(
      (order) =>
        filter === "semua" ||
        order.status === filter
    )
    .sort(
      (a, b) =>
        b.createdAt.localeCompare(
          a.createdAt
        )
    )
    .slice(0, 5);

  // ========================================
  // STATISTIK DARI BACKEND
  // ========================================

  const totalOrders =
    summary?.period.orders;

  const toProcess =
    summary?.period.toProcess;

  const ready =
    summary?.period.ready;

  const revenue =
    summary?.period.revenue;

  // ========================================
  // GRAFIK DARI BACKEND
  // ========================================

  const bars = (
    summary?.chart ?? []
  ).map((item) => {
    const date = new Date(
      `${item.key}T12:00:00`
    );

    return {
      key: item.key,

      label:
        date.toLocaleDateString(
          "id-ID",
          {
            weekday: "short",
          }
        ),

      title:
        date.toLocaleDateString(
          "id-ID",
          {
            day: "numeric",
            month: "short",
            year: "numeric",
          }
        ),

      frameLensa:
        item.frameLens,

      lensa:
        item.lensOnly,

      omzet:
        item.revenue,
    };
  });

  const max = Math.max(
    1,

    ...bars.map((bar) =>
      Math.max(
        bar.frameLensa,
        bar.lensa
      )
    )
  );

  const totalBars =
    bars.reduce(
      (sum, bar) =>
        sum +
        bar.frameLensa +
        bar.lensa,
      0
    );

  const omzet =
    bars.reduce(
      (sum, bar) =>
        sum + bar.omzet,
      0
    );

  // ========================================
  // TUGAS PRIORITAS
  // ========================================

  const tasks = [
    {
      n:
        summary?.tasks[
        "perlu-dicek"
        ] ?? 0,

      title:
        "Resep perlu dicek",

      action:
        "Cek resep",

      href:
        "/admin/validasi",

      icon:
        "fact_check",

      color:
        "bg-amber-100 text-amber-800",
    },

    {
      n:
        summary?.tasks.revisi ?? 0,

      title:
        "Resep butuh revisi",

      action:
        "Perbaiki",

      href:
        "/admin/validasi",

      icon:
        "report",

      color:
        "bg-red-100 text-red-700",
    },

    {
      n:
        summary?.tasks[
        "sedang-dibuat"
        ] ?? 0,

      title:
        "Kacamata di lab",

      action:
        "Lihat progres",

      href:
        "/admin/lab",

      icon:
        "precision_manufacturing",

      color:
        "bg-sky-100 text-sky-800",
    },

    {
      n:
        summary?.tasks.siap ?? 0,

      title:
        "Siap diserahkan",

      action:
        "Hubungi pelanggan",

      href:
        "/admin/pesanan?status=siap",

      icon:
        "local_shipping",

      color:
        "bg-emerald-100 text-emerald-800",
    },
  ].filter(
    (task) => task.n > 0
  );

  const busy =
    summaryLoading ||
    ordersLoading ||
    saving;

  // ========================================
  // TAMPILAN DASHBOARD
  // ========================================

  return (
    <>
      <PageHeader
        title="Ringkasan Toko"
        desc="Pantau pesanan dan tugas yang harus dikerjakan."
      >
        <button
          type="button"
          className={btn.ghost}
          disabled={busy}
          onClick={refreshDashboard}
        >
          <Icon name="refresh" />

          {busy
            ? "Memuat..."
            : "Refresh"}
        </button>

        <Link
          href="/admin/catat"
          className={btn.lime}
        >
          <Icon name="add" />

          Catat Pesanan Baru
        </Link>
      </PageHeader>

      {/* Loading summary */}
      {summaryLoading && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600"
        >
          Memuat ringkasan toko
          dari backend...
        </div>
      )}

      {/* Error summary */}
      {summaryError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4"
        >
          <h2 className="font-semibold text-red-700">
            Gagal memuat ringkasan toko
          </h2>

          <p className="mt-1 text-sm text-red-600">
            {summaryError}
          </p>

          <button
            type="button"
            className={`${btn.primary} mt-3`}
            disabled={summaryLoading}
            onClick={refreshDashboard}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Statistik utama */}
      {summary && (
        <>
          <p className="mb-3 text-xs text-slate-500">
            Ringkasan berdasarkan data
            yang dikembalikan backend.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              label="Pesanan Masuk"
              value={totalOrders ?? 0}
              icon="shopping_bag"
              onClick={() =>
                router.push(
                  "/admin/pesanan"
                )
              }
            />

            <Stat
              label="Perlu Diproses"
              value={toProcess ?? 0}
              icon="build"
              onClick={() =>
                router.push(
                  "/admin/pesanan?status=sedang-dibuat"
                )
              }
            />

            <Stat
              label="Siap Diambil / Dikirim"
              value={ready ?? 0}
              icon="local_shipping"
              onClick={() =>
                router.push(
                  "/admin/pesanan?status=siap"
                )
              }
            />

            {/* Pendapatan */}
            <div className={card}>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-500">
                  Pendapatan
                </span>

                <span className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
                  <Icon name="payments" />
                </span>
              </div>

              <div className="mt-2 text-2xl font-bold tabular-nums">
                {rupiah(revenue ?? 0)}
              </div>
            </div>
          </div>

          {/* Grafik dan tugas */}
          <div className="grid gap-4 xl:grid-cols-3">
            <section
              className={`${card} flex flex-col xl:col-span-2`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-bold">
                    Grafik Pesanan
                  </h2>

                  <p className="text-sm text-slate-500">
                    {totalBars} pesanan
                    {" • "}
                    {rupiah(omzet)}
                  </p>
                </div>

                <select
                  aria-label="Rentang grafik"
                  className={`${input} !w-auto !rounded-full`}
                  value="7h"
                  disabled
                >
                  <option value="7h">
                    7 Hari Terakhir
                  </option>
                </select>
              </div>

              {/* Legenda grafik */}
              <div className="mt-2 flex gap-3 text-xs">
                <span className="flex items-center gap-1">
                  <i
                    className="h-3 w-3 rounded"
                    style={{
                      background: TEAL,
                    }}
                  />

                  Frame + Lensa
                </span>

                <span className="flex items-center gap-1">
                  <i
                    className="h-3 w-3 rounded"
                    style={{
                      background: GOLD,
                    }}
                  />

                  Lensa Saja
                </span>
              </div>

              {/* Grafik */}
              {bars.length > 0 ? (
                <div className="mt-4 flex min-h-48 flex-1 gap-2">
                  {bars.map((bar) => (
                    <div
                      key={bar.key}
                      className="flex min-w-0 flex-1 flex-col items-center gap-1"
                      title={`${bar.title}: ${bar.frameLensa} frame + lensa, ${bar.lensa} lensa saja, ${rupiah(bar.omzet)}`}
                    >
                      <div className="relative w-full flex-1 border-b border-slate-200">
                        <div className="absolute inset-x-0 bottom-0 top-5 flex items-end justify-center gap-px">
                          {(
                            [
                              [
                                bar.frameLensa,
                                TEAL,
                              ],
                              [
                                bar.lensa,
                                GOLD,
                              ],
                            ] as const
                          ).map(
                            (
                              [n, color],
                              index
                            ) => (
                              <div
                                key={index}
                                className="relative w-2/5 max-w-6 rounded-t"
                                style={{
                                  height: `${(n / max) *
                                    100
                                    }%`,

                                  background:
                                    color,
                                }}
                              >
                                {n > 0 && (
                                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-xs font-semibold">
                                    {n}
                                  </span>
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </div>

                      <span className="flex h-4 justify-center whitespace-nowrap text-xs text-slate-500">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-48 items-center justify-center text-sm text-slate-500">
                  Belum ada data grafik.
                </div>
              )}
            </section>

            {/* Tugas prioritas */}
            <section className={card}>
              <h2 className="font-bold">
                Tugas Prioritas
              </h2>

              <p className="mb-3 text-sm text-slate-500">
                Klik untuk mengerjakan.
              </p>

              {tasks.length === 0 && (
                <p className="text-sm text-slate-500">
                  Tidak ada tugas prioritas.
                </p>
              )}

              <div className="flex flex-col gap-2">
                {tasks.map((task) => (
                  <Link
                    key={task.title}
                    href={task.href}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 hover:bg-slate-50"
                  >
                    <span
                      className={`rounded-xl p-2.5 leading-none ${task.color}`}
                    >
                      <Icon
                        name={task.icon}
                      />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">
                        {task.title}
                      </span>

                      <span className="block text-sm text-slate-500">
                        {task.action} →
                      </span>
                    </span>

                    <span className="text-2xl font-bold tabular-nums">
                      {task.n}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </>
      )}

      {/* Pesanan terbaru */}
      <section className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">
            Pesanan Terbaru
          </h2>

          <select
            aria-label="Periode pesanan terbaru"
            className={`${input} !w-auto !rounded-full`}
            value={period}
            onChange={(e) =>
              setPeriod(
                e.target.value as Period
              )
            }
          >
            <option value="minggu">
              Minggu Ini
            </option>

            <option value="bulan">
              Bulan Ini
            </option>

            <option value="tahun">
              Tahun Ini
            </option>

            <option value="semua">
              Semua Waktu
            </option>

            <option value="rentang">
              Pilih Tanggal
            </option>
          </select>
        </div>

        {/* Rentang tanggal */}
        {period === "rentang" && (
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input
              type="date"
              aria-label="Dari tanggal"
              className={`${input} !w-auto`}
              value={from}
              max={to || undefined}
              onChange={(e) =>
                setFrom(e.target.value)
              }
            />

            <span className="text-sm text-slate-500">
              s/d
            </span>

            <input
              type="date"
              aria-label="Sampai tanggal"
              className={`${input} !w-auto`}
              value={to}
              min={from || undefined}
              onChange={(e) =>
                setTo(e.target.value)
              }
            />
          </div>
        )}

        {/* Filter status */}
        <div className="mb-3">
          <Tabs
            value={filter}
            onChange={setFilter}
            items={[
              [
                "semua",
                "Semua",
              ],
              [
                "perlu-dicek",
                "Perlu Dicek",
              ],
              [
                "sedang-dibuat",
                "Sedang Dibuat",
              ],
              [
                "siap",
                "Siap Diambil",
              ],
            ]}
          />
        </div>

        {ordersLoading && (
          <p className="py-4 text-sm text-slate-500">
            Memuat pesanan terbaru...
          </p>
        )}

        {ordersError && (
          <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {ordersError}

            <button
              type="button"
              className={`${btn.ghost} mt-2`}
              onClick={refreshOrders}
            >
              Coba Lagi
            </button>
          </div>
        )}

        {!ordersLoading &&
          !ordersError &&
          recent.length === 0 && (
            <p className="py-4 text-sm text-slate-500">
              Tidak ada pesanan pada
              periode ini.
            </p>
          )}

        {!ordersLoading &&
          !ordersError &&
          recent.map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 text-sm"
            >
              <b className="w-36 tabular-nums">
                {order.id}
              </b>

              <span
                className="w-36 min-w-0 shrink-0 truncate"
                title={
                  customers.find(
                    (customer) =>
                      customer.id === order.customerId
                  )?.name ?? "Pelanggan belum tersedia"
                }
              >
                {customers.find(
                  (customer) =>
                    customer.id === order.customerId
                )?.name ??
                  "Pelanggan belum tersedia"}
              </span>

              <span className="min-w-40 flex-1 text-slate-500">
                {[
                  order.frame,
                  order.lens,
                ]
                  .filter(Boolean)
                  .join(" + ")}
              </span>

              <Badge
                status={order.status}
              />

              <Link
                href={`/admin/pesanan?open=${encodeURIComponent(
                  order.id
                )}`}
                className={btn.ghost}
              >
                Lihat
              </Link>
            </div>
          ))}
      </section>
    </>
  );
}