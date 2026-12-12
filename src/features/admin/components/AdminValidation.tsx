"use client";

import Link from "next/link";
import {
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useState } from "react";

import { useAdmin } from "../context/AdminContext";

import type { Order } from "../types/admin";

import { waLink } from "../utils/customerUtils";
import { printSPK } from "../utils/printSPK";
import { validatePrescription } from "../utils/validatePrescription";

import {
  Badge,
  Field,
  Icon,
  Modal,
  PageHeader,
  RxTable,
  Tabs,
  btn,
  card,
  input,
} from "./AdminUI";

// ========================================
// HALAMAN VALIDASI RESEP
// ========================================

export default function AdminValidation() {
  const {
    orders,
    customers,
    ordersLoading,
    ordersError,
    ordersErrorStatus,
    refreshOrders,
    saving,
  } = useAdmin();

  const router = useRouter();
  const id = useSearchParams().get("id");

  const [tab, setTab] = useState<
    "semua" | "perlu-dicek" | "revisi"
  >("semua");

  const [query, setQuery] = useState("");

  const busy = saving || ordersLoading;

  // ========================================
  // ANTREAN RESEP
  // ========================================

  const queue = orders.filter(
    (o) =>
      o.status === "perlu-dicek" ||
      o.status === "revisi"
  );

  const q = query.trim().toLowerCase();

  const list = queue.filter((o) => {
    const c = customers.find(
      (x) => x.id === o.customerId
    );

    return (
      (tab === "semua" || o.status === tab) &&
      `${o.id} ${c?.name ?? ""} ${
        c?.phone ?? ""
      } ${o.frame} ${o.lens}`
        .toLowerCase()
        .includes(q)
    );
  });

  const active =
    (q || tab !== "semua" ? list : orders).find(
      (o) => o.id === id
    ) ?? list[0];

  // ========================================
  // ERROR BACKEND
  // ========================================

  if (ordersError && !ordersLoading) {
    return (
      <>
        <PageHeader
          title="Cek Detail Resep"
          desc="Periksa ukuran lensa dan PD sebelum kacamata dibuat."
        />

        <section className={card}>
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <h3 className="font-bold text-red-700">
              Gagal memuat antrean resep
            </h3>

            <p className="mt-2 text-sm text-red-600">
              {ordersError}
            </p>

            {ordersErrorStatus && (
              <p className="mt-1 text-xs text-red-600">
                Status API: {ordersErrorStatus}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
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
        title="Cek Detail Resep"
        desc="Periksa ukuran lensa dan PD sebelum kacamata dibuat."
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
      </PageHeader>

      {ordersLoading && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600"
        >
          Memuat antrean resep dari backend...
        </div>
      )}

      {saving && (
        <div
          role="status"
          className="mb-4 rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-700"
        >
          Menyimpan perubahan resep...
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-5">
        {/* ANTREAN RESEP */}

        <section className={`${card} h-fit xl:col-span-2`}>
          <input
            type="search"
            aria-label="Cari antrean resep"
            className={`${input} mb-3`}
            placeholder="Cari nota, nama, WA, frame, lensa..."
            value={query}
            disabled={busy}
            onChange={(e) =>
              setQuery(e.target.value)
            }
          />

          <Tabs
            value={tab}
            onChange={(value) => {
              if (!busy) setTab(value);
            }}
            items={[
              [
                "semua",
                `Semua (${queue.length})`,
              ],
              [
                "perlu-dicek",
                `Perlu Dicek (${
                  queue.filter(
                    (o) => o.status === "perlu-dicek"
                  ).length
                })`,
              ],
              [
                "revisi",
                `Revisi (${
                  queue.filter(
                    (o) => o.status === "revisi"
                  ).length
                })`,
              ],
            ]}
          />

          <div className="mt-3 flex flex-col gap-2">
            {!ordersLoading &&
              list.length === 0 && (
                <p className="text-sm text-slate-500">
                  {q
                    ? "Tidak ada yang cocok."
                    : "Antrean kosong."}
                </p>
              )}

            {list.map((o) => (
              <button
                key={o.id}
                type="button"
                disabled={busy}
                onClick={() =>
                  router.replace(
                    `/admin/validasi?id=${encodeURIComponent(o.id)}`,
                    { scroll: false }
                  )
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

                  <Badge status={o.status} />
                </div>

                {customers.find(
                  (c) => c.id === o.customerId
                )?.name ??
                  "Pelanggan tidak ditemukan"}

                <br />

                <span className="text-slate-500">
                  {[o.frame, o.lens]
                    .filter(Boolean)
                    .join(" + ")}
                </span>

                {o.prescriptionSource === "OCR" && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-teal-700">
                    <Icon name="auto_awesome" />
                    Ekstraksi AI / OCR
                  </div>
                )}

                {o.source === "local" && (
                  <div className="mt-1 text-xs text-amber-600">
                    Data lokal
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>

        {/* DETAIL RESEP */}

        {active ? (
          <Detail
            key={`${active.id}-${active.status}-${JSON.stringify(active.rx)}`}
            order={active}
          />
        ) : (
          <p className={`${card} xl:col-span-3`}>
            {ordersLoading
              ? "Memuat detail resep..."
              : q
                ? "Tidak ada resep yang cocok."
                : "Tidak ada resep yang perlu dicek."}
          </p>
        )}
      </div>
    </>
  );
}

// ========================================
// DETAIL VALIDASI RESEP
// ========================================

function Detail({
  order,
}: {
  order: Order;
}) {
  const {
    customers,
    updateOrder,
    canChangeStatus,
    saving,
    savingError,
    ordersLoading,
    notify,
  } = useAdmin();

  const router = useRouter();

  const customer = customers.find(
    (c) => c.id === order.customerId
  );

  const [rx, setRx] = useState(order.rx);

  const [note, setNote] = useState(
    order.note ?? ""
  );

  const [checks, setChecks] = useState([
    false,
    false,
    false,
  ]);

  const [reason, setReason] =
    useState<string | null>(null);

  const [view, setView] = useState({
    zoom: false,
    turn: 0,
  });

  const [savedRevision, setSavedRevision] =
    useState("");

  const busy = saving || ordersLoading;

  const isBackend =
    order.source === "backend";

  const issues = rx
    ? validatePrescription(rx)
    : ["Data resep belum tersedia."];

  const pending =
    order.status === "perlu-dicek" ||
    order.status === "revisi";

  const canApprove =
    pending &&
    canChangeStatus(
      order,
      "sedang-dibuat"
    );

  const canRevise =
    pending &&
    order.status !== "revisi" &&
    canChangeStatus(order, "revisi");

  const canEditPrescription =
    pending && !isBackend && !busy;

  const CHECKS = [
    order.photo
      ? "Ukuran lensa sesuai foto resep"
      : "Ukuran lensa sesuai data resep pelanggan",

    "Jarak mata (PD) sudah benar",

    order.type === "lensa"
      ? "Jenis lensa sesuai pesanan"
      : "Jenis lensa dan frame sesuai pesanan",
  ];

  // ========================================
  // MENYETUJUI RESEP
  // ========================================

  const approve = async () => {
    if (!canApprove || busy) return;

    if (!customer) {
      notify(
        "Data pelanggan tidak ditemukan."
      );
      return;
    }

    if (!rx || issues.length > 0) {
      notify(
        "Periksa kembali ukuran resep sebelum menyetujui pesanan."
      );
      return;
    }

    if (!checks.every(Boolean)) {
      notify(
        "Lengkapi seluruh daftar periksa."
      );
      return;
    }

    // Backend hanya menerima perubahan stage.
    // Koreksi ukuran resep belum didukung.

    const patch: Partial<Order> =
      isBackend
        ? {
            status: "sedang-dibuat",
          }
        : {
            rx,
            note,
            status: "sedang-dibuat",
          };

    const success = await updateOrder(
      order.id,
      patch
    );

    if (!success) return;

    router.replace(
      `/admin/validasi?id=${encodeURIComponent(order.id)}`,
      { scroll: false }
    );

    notify(
      isBackend
        ? `${order.id} disetujui dan masuk antrean lab.`
        : `${order.id} disetujui secara lokal.`
    );
  };

  // ========================================
  // MENYIMPAN PERMINTAAN REVISI
  // ========================================

  const saveRevision = async () => {
    if (
      !canRevise ||
      busy ||
      !reason?.trim()
    ) {
      return;
    }

    const revisionNote = reason.trim();

    const patch: Partial<Order> =
      isBackend
        ? {
            status: "revisi",
            revisionNote,
          }
        : {
            rx,
            note: revisionNote,
            revisionNote,
            status: "revisi",
          };

    const success = await updateOrder(
      order.id,
      patch
    );

    if (!success) return;

    setSavedRevision(revisionNote);

    if (!isBackend) {
      setNote(revisionNote);
    }

    setReason(null);

    setChecks([
      false,
      false,
      false,
    ]);

    notify(
      isBackend
        ? "Permintaan revisi berhasil disimpan."
        : "Pesanan ditandai butuh revisi secara lokal."
    );
  };

  const revisionMessage =
    order.revisionNote ??
    (order.status === "revisi"
      ? savedRevision || (!isBackend ? order.note : "")
      : "");

  // ========================================
  // TAMPILAN DETAIL
  // ========================================

  return (
    <section
      className={`${card} flex flex-col gap-4 xl:col-span-3`}
    >
      {/* INFORMASI PESANAN */}

      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <b className="tabular-nums">
            {order.id}
          </b>

          {" • "}

          {customer?.name ??
            "Pelanggan tidak ditemukan"}

          <div className="text-sm text-slate-500">
            {[order.frame, order.lens]
              .filter(Boolean)
              .join(" + ")}
          </div>

          {customer?.phone && (
            <div className="mt-1 text-xs text-slate-500">
              {customer.phone}
            </div>
          )}
        </div>

        <Badge status={order.status} />
      </div>

      {/* INFORMASI DATA LOKAL */}

      {!isBackend && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
          Pesanan ini masih tersimpan secara
          lokal dan belum masuk database backend.
        </div>
      )}

      {/* ERROR PENYIMPANAN */}

      {savingError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {savingError}
        </div>
      )}

      {/* SUMBER RESEP */}

      {order.prescriptionSource && (
        <div className="flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
          <Icon
            name={
              order.prescriptionSource === "OCR"
                ? "auto_awesome"
                : "edit_note"
            }
          />

          <div>
            <b>Sumber Data Resep</b>

            <p className="mt-1 text-xs">
              {order.prescriptionSource === "OCR"
                ? "Hasil ekstraksi AI / OCR"
                : "Pengisian resep secara manual"}
            </p>
          </div>
        </div>
      )}

      {/* PERINGATAN AI / OCR */}

      {!!order.prescriptionWarnings?.length && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <div className="mb-2 flex items-center gap-2 font-semibold">
            <Icon name="warning" />
            Peringatan Hasil Ekstraksi AI
          </div>

          <ul className="list-disc space-y-1 pl-5">
            {order.prescriptionWarnings.map(
              (warning, index) => (
                <li key={index}>
                  {warning}
                </li>
              )
            )}
          </ul>

          <p className="mt-3 text-xs">
            Periksa kembali hasil ekstraksi
            dengan resep asli pelanggan.
          </p>
        </div>
      )}

      {/* CATATAN REVISI */}

      {revisionMessage && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <div className="flex items-center gap-2 font-semibold">
            <Icon name="report" />
            Catatan Revisi
          </div>

          <p className="mt-2 whitespace-pre-wrap">
            {revisionMessage}
          </p>

          {customer?.phone && (
            <a
              className={`${btn.ghost} mt-3`}
              target="_blank"
              rel="noreferrer"
              href={waLink(
                customer.phone,
                `Halo ${customer.name}, mohon konfirmasi kembali data resep untuk pesanan ${order.id}. ${revisionMessage}`
              )}
            >
              <Icon name="chat" />
              Hubungi Pelanggan
            </a>
          )}
        </div>
      )}

      {/* PARAMETER RESEP MATA */}

      <div className="rounded-xl border border-slate-200 p-4">
        <h3 className="mb-1 font-bold">
          Parameter Resep Mata
        </h3>

        <p className="mb-4 text-xs text-slate-500">
          Periksa ukuran lensa dan cocokkan
          dengan resep asli pelanggan.
        </p>

        {rx ? (
          <RxTable
            rx={rx}
            onChange={
              canEditPrescription
                ? (nextRx) => {
                    setRx(nextRx);

                    setChecks([
                      false,
                      false,
                      false,
                    ]);
                  }
                : undefined
            }
          />
        ) : (
          <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
            Data ukuran resep belum tersedia.
            Pesanan belum dapat disetujui.
          </div>
        )}

        {isBackend && pending && (
          <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            Parameter resep backend sementara
            hanya dapat dibaca. Jika ukuran
            tidak sesuai, tandai pesanan
            sebagai Butuh Revisi.
          </p>
        )}

        <div className="mt-3 text-sm text-slate-600">
          Dokter: {order.doctor || "-"}
        </div>
      </div>

      {/* HASIL VALIDASI FORMAT */}

      <div
        className={`rounded-xl p-3 text-sm ${
          issues.length
            ? "bg-amber-50 text-amber-800"
            : "bg-green-50 text-green-800"
        }`}
      >
        <div className="mb-1 flex items-center gap-2 font-semibold">
          <Icon
            name={
              issues.length
                ? "warning"
                : "check_circle"
            }
          />

          {issues.length
            ? "Resep Perlu Diperiksa"
            : "Pemeriksaan Format Resep"}
        </div>

        <ul className="space-y-1">
          {issues.length ? (
            issues.map((issue, index) => (
              <li key={index}>
                • {issue}
              </li>
            ))
          ) : (
            <li>
              Tidak ada peringatan format.
              Tetap cocokkan ukuran dengan
              resep asli pelanggan.
            </li>
          )}
        </ul>
      </div>

      {/* FOTO RESEP */}

      <div className="rounded-xl border border-slate-200 p-4">
        <h3 className="mb-1 font-bold">
          Foto Resep
        </h3>

        <p className="mb-3 text-xs text-slate-500">
          Gunakan foto resep asli untuk
          mencocokkan hasil ekstraksi atau
          pengisian manual.
        </p>

        {order.photo ? (
          <>
            <div className="max-h-80 overflow-auto rounded-xl bg-slate-100 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={order.photo}
                alt="Foto resep pelanggan"
                className="mx-auto transition"
                style={{
                  transform: `rotate(${view.turn}deg)`,
                  width: view.zoom
                    ? "160%"
                    : "60%",
                  maxWidth: "none",
                }}
              />
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={btn.ghost}
                onClick={() =>
                  setView((v) => ({
                    ...v,
                    zoom: !v.zoom,
                  }))
                }
              >
                <Icon
                  name={
                    view.zoom
                      ? "zoom_out"
                      : "zoom_in"
                  }
                />

                {view.zoom
                  ? "Perkecil"
                  : "Perbesar"}
              </button>

              <button
                type="button"
                className={btn.ghost}
                onClick={() =>
                  setView((v) => ({
                    ...v,
                    turn: v.turn + 90,
                  }))
                }
              >
                <Icon name="rotate_right" />
                Putar
              </button>

              <button
                type="button"
                className={btn.ghost}
                onClick={() =>
                  setView({
                    zoom: false,
                    turn: 0,
                  })
                }
              >
                <Icon name="restart_alt" />
                Reset Foto
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl bg-slate-100 p-6 text-center text-sm text-slate-500">
            <Icon name="image_not_supported" />

            <p>
              Belum ada foto resep untuk
              pesanan ini.
            </p>

            <p className="text-xs">
              Cocokkan ukuran dengan data
              resep yang diberikan pelanggan.
            </p>
          </div>
        )}
      </div>

      {/* PEMERIKSAAN DAN PERSETUJUAN */}

      {pending ? (
        <>
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="mb-2 font-bold">
              Daftar Periksa
            </h3>

            <p className="mb-3 text-xs text-slate-500">
              Pastikan seluruh data sudah
              sesuai sebelum pesanan
              diteruskan ke lab.
            </p>

            {CHECKS.map((check, i) => (
              <label
                key={check}
                className="flex cursor-pointer items-center gap-2 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--admin-dark,#072f2e)]"
                  checked={checks[i]}
                  disabled={busy || !rx}
                  onChange={() =>
                    setChecks((previous) =>
                      previous.map((v, j) =>
                        i === j ? !v : v
                      )
                    )
                  }
                />

                {check}
              </label>
            ))}
          </div>

          {/* CATATAN UNTUK LAB */}

          <Field label="Catatan untuk Lab">
            <textarea
              className={input}
              rows={3}
              value={
                isBackend
                  ? order.adminNote ??
                    order.note ??
                    ""
                  : note
              }
              readOnly={isBackend}
              disabled={busy}
              placeholder={
                isBackend
                  ? "Belum ada catatan."
                  : "Tambahkan catatan jika diperlukan..."
              }
              onChange={(e) =>
                setNote(e.target.value)
              }
            />

            {isBackend && (
              <p className="mt-1 text-xs text-slate-500">
                Penyimpanan catatan tambahan
                untuk lab belum didukung API.
              </p>
            )}
          </Field>

          {/* INFORMASI STATUS */}

          {isBackend &&
            !canApprove &&
            !canRevise && (
              <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                Belum ada perubahan status
                yang diizinkan backend
                untuk pesanan ini.
              </div>
            )}

          {/* TOMBOL AKSI */}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={`${btn.danger} disabled:cursor-not-allowed disabled:opacity-50`}
              disabled={busy || !canRevise}
              onClick={() => setReason("")}
            >
              <Icon name="report" />

              Butuh Revisi
            </button>

            <button
              type="button"
              className={`${btn.primary} disabled:cursor-not-allowed disabled:opacity-50`}
              disabled={
                busy ||
                !canApprove ||
                !checks.every(Boolean) ||
                issues.length > 0 ||
                !customer ||
                !rx
              }
              onClick={approve}
            >
              <Icon name="verified" />

              {saving
                ? "Menyimpan..."
                : "Setujui & Buat Kacamata"}
            </button>
          </div>
        </>
      ) : (
        <>
          {/* PESANAN DI LAB */}

          {order.status === "sedang-dibuat" ? (
            <>
              <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
                <Icon name="check_circle" />

                Pesanan sedang dalam proses
                pembuatan di laboratorium.
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  className={btn.primary}
                  disabled={
                    !customer ||
                    !rx ||
                    busy
                  }
                  onClick={() =>
                    printSPK(
                      [order],
                      customers
                    )
                  }
                >
                  <Icon name="print" />
                  Cetak SPK
                </button>

                <Link
                  className={btn.lime}
                  href={`/admin/lab?id=${encodeURIComponent(order.id)}`}
                >
                  <Icon name="arrow_forward" />
                  Buka di Lab
                </Link>
              </div>
            </>
          ) : (
            <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
              Pesanan ini tidak berada dalam
              antrean validasi resep.

              <div className="mt-3">
                <Link
                  className={btn.ghost}
                  href={`/admin/pesanan?open=${encodeURIComponent(order.id)}`}
                >
                  Lihat Detail Pesanan
                </Link>
              </div>
            </div>
          )}
        </>
      )}

      {/* MODAL PERMINTAAN REVISI */}

      {reason !== null && (
        <Modal
          title="Minta Revisi"
          onClose={() => {
            if (!busy) setReason(null);
          }}
        >
          <p className="text-sm text-slate-500">
            Tuliskan alasan mengapa resep
            pelanggan perlu diperbaiki atau
            diperiksa kembali.
          </p>

          <Field label="Alasan Revisi">
            <textarea
              className={input}
              rows={3}
              value={reason}
              disabled={busy}
              onChange={(e) =>
                setReason(e.target.value)
              }
              placeholder="Contoh: foto resep buram atau ukuran lensa belum lengkap."
            />
          </Field>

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
              onClick={() => setReason(null)}
            >
              Batal
            </button>

            <button
              type="button"
              className={`${btn.primary} disabled:cursor-not-allowed disabled:opacity-50`}
              disabled={
                !reason.trim() ||
                busy ||
                !canRevise
              }
              onClick={saveRevision}
            >
              <Icon name="save" />

              {saving
                ? "Menyimpan..."
                : "Simpan Revisi"}
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Setelah revisi berhasil disimpan,
            kamu dapat menghubungi pelanggan
            melalui tombol WhatsApp pada
            catatan revisi.
          </p>
        </Modal>
      )}
    </section>
  );
}