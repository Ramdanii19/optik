"use client";

import Link from "next/link";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  useRef,
  useState,
} from "react";

import { useAdmin } from "../context/AdminContext";

import {
  LAB_STEPS,
  QC_ITEMS,
} from "../data/adminData";

import type {
  LabProgress,
} from "../types/admin";

import { printSPK } from "../utils/printSPK";

import {
  Icon,
  PageHeader,
  RxTable,
  Stat,
  Tabs,
  btn,
  card,
  input,
} from "./AdminUI";

export default function AdminLab() {
  const {
    orders,
    customers,
    staff,

    ordersLoading,
    ordersError,
    ordersErrorStatus,
    refreshOrders,

    saving,
    savingError,

    updateOrder,
    canChangeStatus,
    notify,
  } = useAdmin();

  const router = useRouter();

  const id = useSearchParams().get("id");

  const [table, setTable] =
    useState<"0" | "1" | "2">("0");

  const [query, setQuery] =
    useState("");

  const [processing, setProcessing] =
    useState(false);

  const actionLock = useRef(false);

  const busy =
    saving ||
    ordersLoading ||
    processing;

  // ========================================
  // ANTREAN LABORATORIUM
  // ========================================

  const working = orders.filter(
    (o) => o.status === "sedang-dibuat"
  );

  const nameOf = (cid: string) =>
    customers.find(
      (c) => c.id === cid
    )?.name ??
    "Pelanggan belum tersedia";

  const q = query.trim().toLowerCase();

  const list = working.filter(
    (o) =>
      (
        table === "0" ||
        o.lab.table === Number(table)
      ) &&
      `${o.id} ${nameOf(o.customerId)} ${o.frame} ${o.lens}`
        .toLowerCase()
        .includes(q)
  );

  const active =
    list.find((o) => o.id === id) ??
    list[0];

  // ========================================
  // PILIH PESANAN
  // ========================================

  const select = (oid: string) => {
    if (busy) return;

    router.replace(
      `/admin/lab?id=${encodeURIComponent(oid)}`,
      { scroll: false }
    );
  };

  // ========================================
  // TEKNISI
  // ========================================

  const technician = (n: number) =>
    staff.find(
      (s) => s.role.includes(`Meja ${n}`)
    )?.name ??
    "Belum diatur";

  // ========================================
  // UPDATE PROGRES LAB KE BACKEND
  // ========================================

  const setLab = async (
    patch: Partial<LabProgress>
  ) => {
    if (
      !active ||
      busy ||
      actionLock.current
    ) {
      return;
    }

    if (
      active.status !== "sedang-dibuat"
    ) {
      notify(
        "Pesanan tidak berada dalam proses pengerjaan."
      );
      return;
    }

    const nextLab: LabProgress = {
      table: active.lab.table,
      step: active.lab.step,
      qc: [...active.lab.qc],
      ...patch,
    };

    // Validasi meja.
    if (
      nextLab.table !== 1 &&
      nextLab.table !== 2
    ) {
      notify("Meja kerja tidak valid.");
      return;
    }

    // Validasi tahapan.
    if (
      !Number.isInteger(nextLab.step) ||
      nextLab.step < 0 ||
      nextLab.step > LAB_STEPS.length
    ) {
      notify(
        "Tahapan pengerjaan tidak valid."
      );
      return;
    }

    // Validasi checklist QC.
    if (
      nextLab.qc.length !== QC_ITEMS.length ||
      !nextLab.qc.every(
        (value) => typeof value === "boolean"
      )
    ) {
      notify(
        "Checklist Quality Control tidak valid."
      );
      return;
    }

    // Jika tahapan pengerjaan dikembalikan,
    // checklist QC harus diperiksa ulang.
    if (
      nextLab.step < active.lab.step
    ) {
      nextLab.qc = QC_ITEMS.map(
        () => false
      );
    }

    actionLock.current = true;
    setProcessing(true);

    try {
      const success = await updateOrder(
        active.id,
        {
          lab: nextLab,
        }
      );

      if (!success) return;

      // Apabila meja berubah dan filter meja
      // sedang aktif, ikuti meja yang baru.
      if (
        patch.table !== undefined &&
        table !== "0"
      ) {
        setTable(
          String(nextLab.table) as "1" | "2"
        );
      }

      notify(
        active.source === "backend"
          ? "Progres laboratorium berhasil disimpan."
          : "Progres laboratorium disimpan secara lokal."
      );
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Gagal menyimpan progres laboratorium."
      );
    } finally {
      actionLock.current = false;
      setProcessing(false);
    }
  };

  // ========================================
  // CEK KESIAPAN PESANAN
  // ========================================

  const ready = Boolean(
    active &&
    active.lab.step === LAB_STEPS.length &&
    active.lab.qc.length === QC_ITEMS.length &&
    active.lab.qc.every(Boolean)
  );

  const canMarkReady = Boolean(
    active &&
    ready &&
    canChangeStatus(active, "siap")
  );

  // ========================================
  // TANDAI PESANAN SELESAI
  // ========================================

  const markReady = async () => {
    if (
      !active ||
      busy ||
      actionLock.current
    ) {
      return;
    }

    if (!ready) {
      notify(
        "Selesaikan seluruh tahapan dan checklist Quality Control."
      );
      return;
    }

    if (
      !canChangeStatus(active, "siap")
    ) {
      notify(
        "Perubahan status belum diizinkan backend."
      );
      return;
    }

    actionLock.current = true;
    setProcessing(true);

    try {
      const success = await updateOrder(
        active.id,
        {
          status: "siap",
        }
      );

      if (!success) return;

      notify(
        active.source === "backend"
          ? `${active.id} selesai dan siap diambil.`
          : `${active.id} ditandai siap secara lokal.`
      );

      router.replace(
        "/admin/lab",
        { scroll: false }
      );
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Gagal memperbarui status pesanan."
      );
    } finally {
      actionLock.current = false;
      setProcessing(false);
    }
  };

  // ========================================
  // CETAK DAFTAR SPK
  // ========================================

  const printAll = () => {
    if (busy || !list.length) return;

    const printable = list.filter(
      (order) =>
        order.rx &&
        customers.some(
          (customer) =>
            customer.id === order.customerId
        )
    );

    if (!printable.length) {
      notify(
        "Tidak ada pesanan dengan data lengkap untuk dicetak."
      );
      return;
    }

    if (printable.length !== list.length) {
      notify(
        "Pesanan dengan data tidak lengkap tidak ikut dicetak."
      );
    }

    printSPK(printable, customers);
  };

  // ========================================
  // ERROR PENGAMBILAN DATA
  // ========================================

  if (ordersError && !ordersLoading) {
    return (
      <>
        <PageHeader
          title="Proses Pembuatan Kacamata"
          desc="Kelola progres pengerjaan laboratorium."
        />

        <section className={card}>
          <div className="rounded-xl border border-red-200 bg-red-50 p-5">
            <h3 className="font-bold text-red-700">
              Gagal memuat antrean laboratorium
            </h3>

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
        title="Proses Pembuatan Kacamata"
        desc="Klik tahap untuk memperbarui progres pengerjaan."
      >
        <button
          type="button"
          className={btn.ghost}
          disabled={busy}
          onClick={refreshOrders}
        >
          <Icon name="refresh" />

          {ordersLoading
            ? "Memuat..."
            : "Refresh"}
        </button>

        <button
          type="button"
          className={btn.ghost}
          disabled={!list.length || busy}
          onClick={printAll}
        >
          <Icon name="print" />
          Cetak Daftar SPK
        </button>
      </PageHeader>

      {/* LOADING BACKEND */}

      {ordersLoading && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600"
        >
          Memuat antrean laboratorium dari backend...
        </div>
      )}

      {/* LOADING PENYIMPANAN */}

      {(saving || processing) && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-700"
        >
          Menyimpan progres pengerjaan...
        </div>
      )}

      {/* ERROR PENYIMPANAN */}

      {savingError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {savingError}
        </div>
      )}

      {/* ========================================
          RINGKASAN LABORATORIUM
          ======================================== */}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Belum Dikerjakan"
          value={
            working.filter(
              (o) => o.lab.step === 0
            ).length
          }
          icon="inbox"
        />

        <Stat
          label="Sedang Dikerjakan"
          value={
            working.filter(
              (o) => o.lab.step > 0
            ).length
          }
          icon="precision_manufacturing"
        />

        <Stat
          label="Selesai, Siap Diambil"
          value={
            orders.filter(
              (o) => o.status === "siap"
            ).length
          }
          icon="fact_check"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-5">

        {/* ========================================
            ANTREAN LABORATORIUM
            ======================================== */}

        <section
          className={`${card} h-fit xl:col-span-2`}
        >
          <input
            type="search"
            aria-label="Cari antrean lab"
            className={`${input} mb-3`}
            placeholder="Cari nota, nama, frame, lensa..."
            value={query}
            disabled={busy}
            onChange={(e) =>
              setQuery(e.target.value)
            }
          />

          <Tabs
            value={table}
            onChange={(value) => {
              if (!busy) {
                setTable(value);
              }
            }}
            items={[
              ["0", "Semua Meja"],
              ["1", "Meja 1"],
              ["2", "Meja 2"],
            ]}
          />

          <div className="mt-3 flex flex-col gap-2">
            {!ordersLoading &&
              list.length === 0 && (
                <p className="text-sm text-slate-500">
                  {q
                    ? "Tidak ada yang cocok."
                    : table !== "0"
                      ? "Belum ada pekerjaan pada meja ini."
                      : "Belum ada pekerjaan. Setujui resep di halaman Cek Detail Resep."}
                </p>
              )}

            {list.map((o) => {
              const progress = Math.min(
                100,
                Math.max(
                  0,
                  (
                    o.lab.step /
                    LAB_STEPS.length
                  ) * 100
                )
              );

              return (
                <button
                  key={o.id}
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    select(o.id)
                  }
                  className={`cursor-pointer rounded-xl border p-3 text-left text-sm disabled:cursor-not-allowed ${
                    active?.id === o.id
                      ? "border-[var(--admin-dark,#072f2e)] bg-[var(--admin-accent,#c99738)]/20"
                      : "border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex flex-wrap justify-between gap-2">
                    <b className="tabular-nums">
                      {o.id}
                    </b>

                    <span>
                      Meja {o.lab.table}
                    </span>
                  </div>

                  {nameOf(o.customerId)}

                  <div className="mt-1 text-xs text-slate-500">
                    {[o.frame, o.lens]
                      .filter(Boolean)
                      .join(" + ")}
                  </div>

                  {o.source === "local" && (
                    <div className="mt-1 text-xs text-amber-600">
                      Data lokal
                    </div>
                  )}

                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-[var(--admin-primary,#186764)] transition-all"
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>

                  <div className="mt-1 flex justify-between text-xs text-slate-500">
                    <span>
                      {o.lab.step}/
                      {LAB_STEPS.length} tahap
                    </span>

                    <span>
                      {Math.round(progress)}%
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* ========================================
            DETAIL PENGERJAAN
            ======================================== */}

        {active ? (
          <section
            className={`${card} flex flex-col gap-4 xl:col-span-3`}
          >

            {/* INFORMASI PESANAN */}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <b className="tabular-nums">
                  {active.id}
                </b>

                {" • "}

                {nameOf(active.customerId)}

                <div className="text-sm text-slate-500">
                  {[active.frame, active.lens]
                    .filter(Boolean)
                    .join(" + ")}
                </div>
              </div>

              {/* PILIH MEJA */}

              <select
                aria-label="Meja teknisi"
                className={`${input} !w-auto`}
                value={active.lab.table}
                disabled={busy}
                onChange={(e) =>
                  void setLab({
                    table: Number(
                      e.target.value
                    ) as 1 | 2,
                  })
                }
              >
                <option value={1}>
                  Meja 1: {technician(1)}
                </option>

                <option value={2}>
                  Meja 2: {technician(2)}
                </option>
              </select>
            </div>

            {/* INFORMASI PENYIMPANAN */}

            {active.source === "local" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
                Pesanan ini masih tersimpan secara
                lokal dan belum masuk database backend.
              </div>
            )}

            {/* PARAMETER RESEP */}

            <div className="rounded-xl border border-slate-200 p-4">
              <h3 className="mb-3 font-bold">
                Parameter Resep Mata
              </h3>

              {active.rx ? (
                <RxTable rx={active.rx} />
              ) : (
                <p className="text-sm text-amber-700">
                  Data resep belum tersedia.
                  Periksa kembali sebelum melakukan
                  pengerjaan.
                </p>
              )}

              <p className="mt-3 text-sm">
                Dokter: {active.doctor || "-"}
              </p>
            </div>

            {/* PERINGATAN OCR */}

            {!!active.prescriptionWarnings?.length && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <div className="mb-2 flex items-center gap-2 font-semibold">
                  <Icon name="warning" />
                  Peringatan Resep
                </div>

                <ul className="list-disc space-y-1 pl-5">
                  {active.prescriptionWarnings.map(
                    (warning, index) => (
                      <li key={index}>
                        {warning}
                      </li>
                    )
                  )}
                </ul>
              </div>
            )}

            {/* CATATAN LAB */}

            <div className="rounded-xl bg-slate-50 p-3 text-sm">
              <b>Catatan untuk Lab</b>

              <p className="mt-1 whitespace-pre-wrap text-slate-600">
                {active.adminNote ||
                  active.note ||
                  "-"}
              </p>
            </div>

            {/* ========================================
                TAHAPAN PENGERJAAN
                ======================================== */}

            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">
                  Tahapan Pengerjaan
                </h3>

                <span className="text-sm text-slate-500">
                  {active.lab.step}/
                  {LAB_STEPS.length} selesai
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {LAB_STEPS.map((step, i) => {
                  const done =
                    i < active.lab.step;

                  return (
                    <button
                      key={step}
                      type="button"
                      aria-pressed={done}
                      disabled={
                        busy ||
                        i > active.lab.step ||
                        !active.rx
                      }
                      onClick={() =>
                        void setLab({
                          step: done
                            ? i
                            : i + 1,
                        })
                      }
                      className={`flex cursor-pointer flex-col items-center gap-1 rounded-xl p-3 text-center text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                        done
                          ? "bg-[var(--admin-accent,#c99738)]"
                          : "bg-slate-100"
                      }`}
                    >
                      <Icon
                        name={
                          done
                            ? "check_circle"
                            : "radio_button_unchecked"
                        }
                      />

                      {step}
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Selesaikan tahapan secara berurutan.
                Klik kembali tahap yang sudah selesai
                untuk mengulang pengerjaan.
              </p>
            </div>

            {/* ========================================
                QUALITY CONTROL
                ======================================== */}

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold">
                  Cek Mutu (Quality Control)
                </h3>

                <span className="text-sm font-semibold text-slate-600">
                  {
                    active.lab.qc.filter(Boolean)
                      .length
                  }
                  /{QC_ITEMS.length}
                </span>
              </div>

              <div className="mb-3 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-[var(--admin-primary,#186764)] transition-all"
                  style={{
                    width: `${
                      (
                        active.lab.qc.filter(Boolean)
                          .length /
                        QC_ITEMS.length
                      ) * 100
                    }%`,
                  }}
                />
              </div>

              {QC_ITEMS.map((item, i) => (
                <label
                  key={item}
                  className="flex cursor-pointer items-center gap-2 py-2 text-sm"
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-[var(--admin-dark,#072f2e)]"
                    checked={
                      active.lab.qc[i] ?? false
                    }
                    disabled={
                      busy ||
                      !active.rx ||
                      active.lab.step <
                        LAB_STEPS.length
                    }
                    onChange={() =>
                      void setLab({
                        qc: active.lab.qc.map(
                          (v, j) =>
                            i === j ? !v : v
                        ),
                      })
                    }
                  />

                  {item}
                </label>
              ))}

              {active.lab.step <
                LAB_STEPS.length && (
                <p className="mt-2 text-xs text-slate-500">
                  Checklist dapat diisi setelah
                  seluruh tahapan pengerjaan selesai.
                </p>
              )}
            </div>

            {/* ========================================
                INFORMASI KESIAPAN
                ======================================== */}

            {ready ? (
              <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                <Icon name="check_circle" />

                Seluruh tahapan dan pemeriksaan mutu
                telah selesai.
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">
                <Icon name="info" />

                Lengkapi seluruh tahapan dan
                checklist sebelum menandai pesanan
                selesai.
              </div>
            )}

            {ready &&
              !canMarkReady && (
                <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  Backend belum mengizinkan
                  perubahan status menjadi
                  Siap Diambil.
                </div>
              )}

            {/* ========================================
                TOMBOL AKSI
                ======================================== */}

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                className={btn.ghost}
                disabled={
                  busy ||
                  !active.rx ||
                  !customers.some(
                    (c) =>
                      c.id === active.customerId
                  )
                }
                onClick={() =>
                  printSPK(
                    [active],
                    customers
                  )
                }
              >
                <Icon name="print" />
                Cetak SPK
              </button>

              <Link
                href={`/admin/pesanan?open=${encodeURIComponent(active.id)}`}
                className={btn.ghost}
              >
                Lihat Pesanan
              </Link>

              <button
                type="button"
                className={`${btn.primary} disabled:cursor-not-allowed disabled:opacity-50`}
                disabled={
                  busy ||
                  !canMarkReady ||
                  !active.rx
                }
                onClick={markReady}
              >
                <Icon name="check_circle" />

                {saving || processing
                  ? "Menyimpan..."
                  : "Tandai Selesai"}
              </button>
            </div>
          </section>
        ) : (
          <section
            className={`${card} flex min-h-48 flex-col items-center justify-center gap-2 text-center text-sm text-slate-500 xl:col-span-3`}
          >
            <Icon name="precision_manufacturing" />

            {ordersLoading
              ? "Memuat detail pengerjaan..."
              : "Belum ada pesanan yang dipilih."}
          </section>
        )}
      </div>
    </>
  );
}