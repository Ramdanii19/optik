"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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

export default function AdminValidation() {
  const { orders, customers } = useAdmin();
  const router = useRouter();
  const id = useSearchParams().get("id");

  const [tab, setTab] = useState<
    "semua" | "perlu-dicek" | "revisi"
  >("semua");

  const [query, setQuery] = useState("");

  const queue = orders.filter(
    (o) =>
      o.rx &&
      (o.status === "perlu-dicek" ||
        o.status === "revisi")
  );

  const q = query.trim().toLowerCase();

  const list = queue.filter((o) => {
    const c = customers.find(
      (x) => x.id === o.customerId
    );

    return (
      (tab === "semua" || o.status === tab) &&
      `${o.id} ${c?.name ?? ""} ${c?.phone ?? ""} ${o.frame} ${o.lens}`
        .toLowerCase()
        .includes(q)
    );
  });

  const active =
    (q || tab !== "semua" ? list : orders).find(
      (o) => o.id === id && o.rx
    ) ?? list[0];

  return (
    <>
      <PageHeader
        title="Cek Detail Resep"
        desc="Periksa ukuran lensa dan PD sebelum kacamata dibuat."
      />

      <div className="grid gap-4 xl:grid-cols-5">
        {/* ANTREAN RESEP */}
        <section className={`${card} h-fit xl:col-span-2`}>
          <input
            type="search"
            aria-label="Cari antrean resep"
            className={`${input} mb-3`}
            placeholder="Cari nota, nama, WA, frame, lensa..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              ["semua", `Semua (${queue.length})`],
              ["perlu-dicek", "Perlu Dicek"],
              ["revisi", "Revisi"],
            ]}
          />

          <div className="mt-3 flex flex-col gap-2">
            {list.length === 0 && (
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
                onClick={() =>
                  router.replace(
                    `/admin/validasi?id=${encodeURIComponent(o.id)}`,
                    { scroll: false }
                  )
                }
                className={`cursor-pointer rounded-xl border p-3 text-left text-sm ${
                  active?.id === o.id
                    ? "border-[var(--admin-dark,#072f2e)] bg-[var(--admin-accent,#c99738)]/20"
                    : "border-slate-100 hover:bg-slate-50"
                }`}
              >
                <div className="flex justify-between">
                  <b className="tabular-nums">
                    {o.id}
                  </b>

                  <Badge status={o.status} />
                </div>

                {customers.find(
                  (c) => c.id === o.customerId
                )?.name ?? "Pelanggan tidak ditemukan"}

                <br />

                <span className="text-slate-500">
                  {[o.frame, o.lens]
                    .filter(Boolean)
                    .join(" + ")}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* DETAIL RESEP */}
        {active && active.rx ? (
          <Detail key={active.id} order={active} />
        ) : (
          <p className={`${card} xl:col-span-3`}>
            {q
              ? "Tidak ada resep yang cocok."
              : "Tidak ada resep yang perlu dicek."}
          </p>
        )}
      </div>
    </>
  );
}

function Detail({ order }: { order: Order }) {
  const { customers, updateOrder, notify } = useAdmin();

  const router = useRouter();

  const customer = customers.find(
    (c) => c.id === order.customerId
  );

  const [rx, setRx] = useState(order.rx!);

  const [note, setNote] = useState(
    order.note ?? ""
  );

  const [checks, setChecks] = useState([
    false,
    false,
    false,
  ]);

  const [reason, setReason] = useState<string | null>(
    null
  );

  const [view, setView] = useState({
    zoom: false,
    turn: 0,
  });

  const issues = validatePrescription(rx);

  const pending =
    order.status === "perlu-dicek" ||
    order.status === "revisi";

  const CHECKS = [
    order.photo
      ? "Ukuran lensa sesuai foto resep"
      : "Ukuran lensa sesuai data resep pelanggan",

    "Jarak mata (PD) sudah benar",

    order.type === "lensa"
      ? "Jenis lensa sesuai pesanan"
      : "Jenis lensa dan frame sesuai pesanan",
  ];

  // MENYETUJUI RESEP
  const approve = () => {
    if (!pending) return;

    if (!customer) {
      notify("Data pelanggan tidak ditemukan.");
      return;
    }

    if (issues.length > 0) {
      notify(
        "Periksa kembali ukuran resep sebelum menyetujui pesanan."
      );
      return;
    }

    if (!checks.every(Boolean)) {
      notify("Lengkapi seluruh daftar periksa.");
      return;
    }

    updateOrder(order.id, {
      rx,
      note,
      status: "sedang-dibuat",
    });

    router.replace(
      `/admin/validasi?id=${encodeURIComponent(order.id)}`,
      { scroll: false }
    );

    notify(
      `${order.id} disetujui dan masuk antrean lab.`
    );
  };

  // MENYIMPAN PERMINTAAN REVISI
  const saveRevision = () => {
    if (!pending || !reason?.trim()) return;

    updateOrder(order.id, {
      rx,
      note: reason.trim(),
      status: "revisi",
    });

    setNote(reason.trim());
    setReason(null);
    setChecks([false, false, false]);

    notify("Pesanan ditandai butuh revisi.");
  };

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

          {customer?.name ?? "Pelanggan tidak ditemukan"}

          <div className="text-sm text-slate-500">
            {[order.frame, order.lens]
              .filter(Boolean)
              .join(" + ")}
          </div>
        </div>

        <Badge status={order.status} />
      </div>

      {/* FORM UKURAN LENSA */}
      <div className="rounded-xl border border-slate-200 p-4">
        <h3 className="mb-1 font-bold">
          Parameter Resep Mata
        </h3>

        <p className="mb-4 text-xs text-slate-500">
          Periksa dan sesuaikan ukuran lensa dengan
          resep asli pelanggan.
        </p>

        <RxTable
          rx={rx}
          onChange={
            pending
              ? (nextRx) => {
                  setRx(nextRx);

                  // Resep harus diperiksa ulang
                  // setelah ukurannya diubah.
                  setChecks([false, false, false]);
                }
              : undefined
          }
        />
      </div>

      {/* HASIL VALIDASI */}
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
            issues.map((i) => (
              <li key={i}>• {i}</li>
            ))
          ) : (
            <li>
              Tidak ada peringatan format. Tetap cocokkan
              ukuran dengan resep asli pelanggan.
            </li>
          )}
        </ul>
      </div>

      {/* FOTO RESEP - TETAP DIPERTAHANKAN */}
      <div className="rounded-xl border border-slate-200 p-4">
        <h3 className="mb-1 font-bold">
          Foto Resep
        </h3>

        <p className="mb-3 text-xs text-slate-500">
          Gunakan foto resep asli untuk mencocokkan
          hasil ekstraksi atau pengisian manual.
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
                  width: view.zoom ? "160%" : "60%",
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

                {view.zoom ? "Perkecil" : "Perbesar"}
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
              Belum ada foto resep untuk pesanan ini.
            </p>

            <p className="text-xs">
              Cocokkan ukuran dengan data resep yang
              diberikan pelanggan.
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
              Pastikan seluruh data sudah sesuai sebelum
              pesanan diteruskan ke lab.
            </p>

            {CHECKS.map((c, i) => (
              <label
                key={c}
                className="flex cursor-pointer items-center gap-2 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--admin-dark,#072f2e)]"
                  checked={checks[i]}
                  onChange={() =>
                    setChecks((previous) =>
                      previous.map((v, j) =>
                        i === j ? !v : v
                      )
                    )
                  }
                />

                {c}
              </label>
            ))}
          </div>

          <Field label="Catatan untuk Lab">
            <textarea
              className={input}
              rows={3}
              value={note}
              placeholder="Tambahkan catatan jika diperlukan..."
              onChange={(e) =>
                setNote(e.target.value)
              }
            />
          </Field>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={btn.danger}
              onClick={() => setReason("")}
            >
              <Icon name="report" />
              Butuh Revisi
            </button>

            <button
              type="button"
              className={btn.primary}
              disabled={
                !checks.every(Boolean) ||
                issues.length > 0 ||
                !customer
              }
              onClick={approve}
            >
              <Icon name="verified" />
              Setujui & Buat Kacamata
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
            <Icon name="check_circle" />

            Resep sudah disetujui dan tidak dapat
            diedit melalui halaman ini.
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className={btn.primary}
              disabled={!customer}
              onClick={() =>
                printSPK([order], customers)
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
      )}

      {/* MODAL PERMINTAAN REVISI */}
      {reason !== null && (
        <Modal
          title="Minta Revisi"
          onClose={() => setReason(null)}
        >
          <p className="text-sm text-slate-500">
            Tuliskan alasan mengapa resep pelanggan
            perlu diperbaiki atau diperiksa kembali.
          </p>

          <Field label="Alasan Revisi">
            <textarea
              className={input}
              rows={3}
              value={reason}
              onChange={(e) =>
                setReason(e.target.value)
              }
              placeholder="Contoh: foto resep buram atau ukuran lensa belum lengkap."
            />
          </Field>

          <button
            type="button"
            className={btn.primary}
            disabled={!reason.trim()}
            onClick={saveRevision}
          >
            <Icon name="save" />
            Simpan Revisi
          </button>

          {customer?.phone && reason.trim() && (
            <a
              className={btn.ghost}
              target="_blank"
              rel="noreferrer"
              href={waLink(
                customer.phone,
                `Halo ${customer.name}, mohon konfirmasi kembali data resep untuk pesanan ${order.id}. ${reason}`
              )}
            >
              <Icon name="chat" />
              Hubungi Pelanggan via WhatsApp
            </a>
          )}
        </Modal>
      )}
    </section>
  );
}