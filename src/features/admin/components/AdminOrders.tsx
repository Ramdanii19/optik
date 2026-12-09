"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useAdmin } from "../context/AdminContext";
import { ORDER_TYPE, STATUS } from "../data/adminData";
import type { OrderStatus, OrderType } from "../types/admin";
import { formatDate, rupiah, waLink } from "../utils/customerUtils";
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

export default function AdminOrders() {
  const { orders, customers, setStatus, updateOrder, notify } =
    useAdmin();

  const router = useRouter();
  const params = useSearchParams();

  const tab = (params.get("status") ?? "semua") as
    | "semua"
    | OrderStatus;

  const [query, setQuery] = useState("");
  const [type, setType] = useState<"" | OrderType>("");

  const [period, setPeriod] = useState<PeriodValue>({
    period: "semua",
    from: "",
    to: "",
  });

  const [picked, setPicked] = useState<string[]>([]);

  const [edit, setEdit] = useState<{
    id: string;
    status: OrderStatus;
    note: string;
  } | null>(null);

  const customer = (id: string) =>
    customers.find((c) => c.id === id)!;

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

  const go = (status: string) =>
    router.replace(
      status === "semua"
        ? "/admin/pesanan"
        : `/admin/pesanan?status=${status}`
    );

  const count = (s: OrderStatus) =>
    dated.filter((o) => o.status === s).length;

  const exportExcel = async () => {
    const status =
      tab === "semua" ? "" : STATUS[tab].label;

    const title =
      (status ? `Pesanan ${status}` : "Semua Pesanan") +
      (type ? ` (${ORDER_TYPE[type]})` : "");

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
          o.lens || "-",
          STATUS[o.status].label,
          o.total,
        ]),
      });
    } catch {
      notify("Gagal membuat file Excel. Coba lagi.");
    }
  };

  // Hanya pesanan yang sudah di lab
  // yang boleh ditandai siap secara massal.
  const markReady = () => {
    const ids = selected
      .filter((o) => o.status === "sedang-dibuat")
      .map((o) => o.id);

    if (!ids.length) {
      return notify(
        "Pilih pesanan berstatus Sedang Dibuat."
      );
    }

    setStatus(ids, "siap");
    setPicked([]);
    notify(`${ids.length} pesanan ditandai siap.`);
  };

  return (
    <>
      <PageHeader
        title="Pesanan Masuk"
        desc="Cari, saring, dan ubah status pesanan."
      >
        <button
          type="button"
          onClick={exportExcel}
          disabled={!list.length}
          className={btn.ghost}
        >
          <Icon name="download" />
          Ekspor Excel
        </button>

        <Link href="/admin/catat" className={btn.lime}>
          <Icon name="add" />
          Tambah Pesanan
        </Link>
      </PageHeader>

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
        {/* Filter status pesanan */}
        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            value={tab}
            onChange={go}
            items={[
              ["semua", "Semua"],
              ...(Object.keys(STATUS) as OrderStatus[]).map(
                (s): [OrderStatus, string] => [
                  s,
                  STATUS[s].label,
                ]
              ),
            ]}
          />
        </div>

        {/* Pencarian, tipe, dan waktu dalam satu baris */}
        <div className="my-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <input
            className={`${input} min-w-0 sm:max-w-sm`}
            placeholder="Cari nota, nama, WA, frame..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <select
            className={`${input} sm:!w-auto sm:min-w-[180px]`}
            value={type}
            onChange={(e) =>
              setType(e.target.value as OrderType | "")
            }
          >
            <option value="">Semua Tipe</option>

            {Object.entries(ORDER_TYPE).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-2">
            <PeriodFilter
              value={period}
              onChange={setPeriod}
            />
          </div>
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
              onClick={() => {
                const lab = selected.filter(
                  (o) => o.status === "sedang-dibuat"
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
              onClick={markReady}
            >
              Tandai Siap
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
                      checked={picked.includes(o.id)}
                      onChange={() =>
                        setPicked((p) =>
                          p.includes(o.id)
                            ? p.filter((x) => x !== o.id)
                            : [...p, o.id]
                        )
                      }
                    />
                  </td>

                  <td className="p-2 tabular-nums">
                    <b>{o.id}</b>
                    <br />

                    <span className="text-slate-500">
                      {formatDate(o.createdAt)}
                    </span>
                  </td>

                  <td className="p-2">
                    {customer(o.customerId).name}
                    <br />

                    <span className="text-slate-500">
                      {customer(o.customerId).phone}
                    </span>
                  </td>

                  <td className="p-2">
                    {[o.frame, o.lens]
                      .filter(Boolean)
                      .join(" + ")}

                    <br />

                    <span className="text-slate-500">
                      {ORDER_TYPE[o.type]}
                    </span>
                  </td>

                  <td className="p-2">
                    <Badge status={o.status} />
                  </td>

                  <td className="whitespace-nowrap p-2 tabular-nums">
                    {rupiah(o.total)}
                  </td>

                  <td className="whitespace-nowrap p-2">
                    <Link
                      href={`/admin/pesanan?open=${o.id}`}
                      className={btn.ghost}
                    >
                      Lihat
                    </Link>{" "}

                    <button
                      type="button"
                      className={btn.ghost}
                      onClick={() =>
                        setEdit({
                          id: o.id,
                          status: o.status,
                          note: o.note ?? "",
                        })
                      }
                    >
                      Ubah
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {list.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">
            Tidak ada pesanan yang cocok.
          </p>
        )}
      </section>

      {/* Modal detail pesanan */}
      {detail && (
        <Modal
          title={`Detail ${detail.id}`}
          onClose={() => router.replace("/admin/pesanan")}
        >
          <div className="flex items-center justify-between">
            <div>
              <b>{customer(detail.customerId).name}</b>
              <br />
              {customer(detail.customerId).phone}
            </div>

            <Badge status={detail.status} />
          </div>

          <p className="text-sm">
            {[detail.frame, detail.lens]
              .filter(Boolean)
              .join(" + ")}

            <br />

            {ORDER_TYPE[detail.type]} •{" "}
            {rupiah(detail.total)}
          </p>

          {detail.rx ? (
            <RxTable rx={detail.rx} />
          ) : (
            <p className="text-sm text-slate-500">
              Tanpa resep.
            </p>
          )}

          <p className="text-sm">
            Catatan: {detail.note || "-"}
          </p>

          <div className="flex flex-wrap justify-end gap-2">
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

            {(detail.status === "perlu-dicek" ||
              detail.status === "revisi") && (
              <Link
                className={btn.primary}
                href={`/admin/validasi?id=${detail.id}`}
              >
                Cek Resep
              </Link>
            )}

            {detail.status === "sedang-dibuat" && (
              <Link
                className={btn.primary}
                href={`/admin/lab?id=${detail.id}`}
              >
                Buka di Lab
              </Link>
            )}

            {detail.status === "siap" && (
              <button
                type="button"
                className={btn.lime}
                onClick={() => {
                  setStatus([detail.id], "selesai");
                  notify("Pesanan selesai.");
                }}
              >
                Sudah Diterima
              </button>
            )}
          </div>
        </Modal>
      )}

      {/* Modal ubah status */}
      {edit && (
        <Modal
          title={`Ubah Status ${edit.id}`}
          onClose={() => setEdit(null)}
        >
          <Field label="Status Baru">
            <select
              className={input}
              value={edit.status}
              onChange={(e) =>
                setEdit({
                  ...edit,
                  status: e.target.value as OrderStatus,
                })
              }
            >
              {Object.entries(STATUS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Catatan">
            <textarea
              className={input}
              rows={3}
              value={edit.note}
              onChange={(e) =>
                setEdit({
                  ...edit,
                  note: e.target.value,
                })
              }
            />
          </Field>

          <button
            type="button"
            className={btn.primary}
            onClick={() => {
              updateOrder(edit.id, {
                status: edit.status,
                note: edit.note,
              });

              setEdit(null);
              notify("Status pesanan diperbarui.");
            }}
          >
            Simpan Perubahan
          </button>
        </Modal>
      )}
    </>
  );
}