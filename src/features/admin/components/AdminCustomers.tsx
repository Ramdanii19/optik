"use client";

import Link from "next/link";

import {
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useAdmin } from "../context/AdminContext";

import { useAdminCustomers } from "../hooks/useAdminCustomers";

import { createAdminCustomer } from "../services/adminService";

import type { Customer } from "../types/admin";

import {
  formatDate,
  initials,
  rupiah,
  waLink,
} from "../utils/customerUtils";

import {
  Badge,
  Field,
  Icon,
  Modal,
  PageHeader,
  Stat,
  btn,
  card,
  input,
} from "./AdminUI";

const PER_PAGE = 5;

// ========================================
// NORMALISASI NOMOR TELEPON
// ========================================

function normalizePhone(value: string) {
  const digits = value.replace(/\D/g, "");

  if (digits.startsWith("62")) {
    return digits;
  }

  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }

  return digits;
}

// ========================================
// ADMIN CUSTOMERS
// ========================================

export default function AdminCustomers() {
  const {
    orders,
    customers: contextCustomers,

    ordersLoading,
    ordersError,

    customersStats,
    customersLoading,
    customersError,

    refreshOrders,
    refreshAdminData,

    notify,
  } = useAdmin();

  // ========================================
  // STATE HALAMAN
  // ========================================

  const [query, setQuery] = useState("");

  const [page, setPage] = useState(1);

  const [adding, setAdding] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
  });

  const [detail, setDetail] =
    useState<Customer | null>(null);

  const [saving, setSaving] =
    useState(false);

  const [saveError, setSaveError] =
    useState("");

  const savingRef = useRef(false);

  // ========================================
  // DATA PELANGGAN BACKEND
  // ========================================

  const {
    customers,
    pagination,
    loading,
    error,
    errorStatus,
    refresh,
  } = useAdminCustomers(query);

  // Statistik keseluruhan menggunakan
  // data dari AdminContext.

  const displayedStats = customersStats;

  const statsUnavailable =
    customersLoading ||
    !!customersError ||
    !displayedStats;

  // ========================================
  // RIWAYAT PESANAN
  // ========================================

  const ordersOf = (id: string) =>
    orders
      .filter(
        (order) =>
          order.customerId === id &&
          order.source === "backend"
      )
      .sort(
        (a, b) =>
          b.createdAt.localeCompare(
            a.createdAt
          )
      );

  // Gunakan data terbaru jika modal
  // sedang terbuka saat refresh.

  const activeDetail = detail
    ? customers.find(
        (customer) => customer.id === detail.id
      ) ??
      contextCustomers.find(
        (customer) => customer.id === detail.id
      ) ??
      detail
    : null;

  const detailHistory = activeDetail
    ? ordersOf(activeDetail.id)
    : [];

  // ========================================
  // PAGINATION
  // ========================================

  const list = customers;

  const pages = Math.max(
    1,
    Math.ceil(list.length / PER_PAGE)
  );

  const current = Math.min(
    page,
    pages
  );

  const visibleCustomers = list.slice(
    (current - 1) * PER_PAGE,
    current * PER_PAGE
  );

  // ========================================
  // REFRESH DATA
  // ========================================

  const refreshData = () => {
    // Refresh daftar pelanggan halaman ini.
    refresh();

    // Refresh pelanggan dan pesanan
    // pada seluruh halaman admin.
    refreshAdminData();
  };

  // ========================================
  // MODAL TAMBAH PELANGGAN
  // ========================================

  const openAddCustomer = () => {
    if (savingRef.current) return;

    setForm({
      name: "",
      phone: "",
    });

    setSaveError("");
    setAdding(true);
  };

  const closeAddCustomer = () => {
    if (savingRef.current) return;

    setAdding(false);
    setSaveError("");
  };

  // ========================================
  // SIMPAN PELANGGAN KE BACKEND
  // ========================================

  const save = async (e: FormEvent) => {
    e.preventDefault();

    if (savingRef.current) {
      return;
    }

    setSaveError("");

    const name = form.name.trim();
    const phone = form.phone.trim();

    const phoneDigits =
      phone.replace(/\D/g, "");

    // Validasi nama dan nomor WhatsApp.

    if (
      !name ||
      phoneDigits.length < 9 ||
      phoneDigits.length > 15 ||
      !/^\+?[\d\s()-]+$/.test(phone)
    ) {
      const message =
        "Isi nama dan nomor WhatsApp yang benar.";

      setSaveError(message);
      notify(message);

      return;
    }

    // ========================================
    // CEK DUPLIKAT PELANGGAN
    // ========================================

    const allKnownCustomers = [
      ...contextCustomers,
      ...customers,
    ];

    const duplicate = allKnownCustomers.some(
      (customer) =>
        !!customer.phone &&
        normalizePhone(customer.phone) ===
          normalizePhone(phone)
    );

    if (duplicate) {
      const message =
        "Nomor WhatsApp ini sudah terdaftar.";

      setSaveError(message);
      notify(message);

      return;
    }

    // ========================================
    // PROSES PENYIMPANAN
    // ========================================

    savingRef.current = true;
    setSaving(true);

    try {
      await createAdminCustomer({
        name,
        phone,
      });

      setForm({
        name: "",
        phone: "",
      });

      setAdding(false);
      setQuery("");
      setPage(1);

      // Sinkronkan seluruh data admin.

      refreshData();

      notify(
        "Pelanggan berhasil ditambahkan ke database."
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal menambahkan pelanggan.";

      setSaveError(message);
      notify(message);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <>
      <PageHeader
        title="Daftar Pelanggan"
        desc="Kontak, riwayat belanja, dan resep pelanggan."
      >
        <button
          type="button"
          className={btn.ghost}
          disabled={
            loading ||
            customersLoading ||
            saving
          }
          onClick={refreshData}
        >
          <Icon name="refresh" />
          Muat Ulang
        </button>

        <button
          type="button"
          className={btn.lime}
          disabled={saving}
          onClick={openAddCustomer}
        >
          <Icon name="person_add" />
          Tambah Pelanggan
        </button>
      </PageHeader>

      {/* ========================================
          STATISTIK PELANGGAN
          ======================================== */}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          label="Total Pelanggan"
          value={
            statsUnavailable
              ? "—"
              : displayedStats?.total ?? 0
          }
          icon="groups"
        />

        <Stat
          label="Belanja Bulan Ini"
          value={
            statsUnavailable
              ? "—"
              : displayedStats?.activeThisMonth ?? 0
          }
          icon="calendar_month"
        />

        <Stat
          label="Pelanggan Baru"
          value={
            statsUnavailable
              ? "—"
              : displayedStats?.newCustomers ?? 0
          }
          icon="person_check"
        />
      </div>

      {/* ERROR STATISTIK */}

      {!customersLoading && customersError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
        >
          <span>
            Statistik pelanggan gagal dimuat:
            {" "}
            {customersError}
          </span>

          <button
            type="button"
            className={btn.ghost}
            onClick={refreshData}
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* ========================================
          DAFTAR PELANGGAN
          ======================================== */}

      <section className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <input
            type="search"
            aria-label="Cari pelanggan"
            className={`${input} max-w-sm`}
            placeholder="Cari nama atau nomor HP..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />

          {!loading && !error && (
            <span className="text-sm text-slate-500">
              {pagination?.total ?? list.length} pelanggan
            </span>
          )}
        </div>

        {/* ========================================
            LOADING
            ======================================== */}

        {loading && (
          <div className="flex items-center justify-center gap-3 py-10 text-sm text-slate-500">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-200 border-t-[#072f2e]" />

            Memuat data pelanggan...
          </div>
        )}

        {/* ========================================
            ERROR
            ======================================== */}

        {!loading && error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <div className="flex items-center gap-2 font-semibold">
              <Icon name="error" />

              Gagal Memuat Pelanggan
            </div>

            <p className="mt-2">
              {error}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={btn.ghost}
                onClick={refreshData}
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
        )}

        {/* ========================================
            DATA KOSONG
            ======================================== */}

        {!loading &&
          !error &&
          list.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-500">
              <Icon name="groups" />

              <p className="mt-2">
                {query.trim()
                  ? "Pelanggan tidak ditemukan."
                  : "Belum ada pelanggan terdaftar."}
              </p>
            </div>
          )}

        {/* ========================================
            LIST PELANGGAN
            ======================================== */}

        {!loading &&
          !error &&
          visibleCustomers.map((customer) => {
            const history =
              ordersOf(customer.id);

            const orderCount =
              customer.orderCount ??
              history.length;

            const lastOrder =
              customer.lastOrderAt ??
              history[0]?.createdAt;

            const hasPrescription =
              history.some(
                (order) =>
                  !!order.rx &&
                  (
                    !!order.rx.od.sph.trim() ||
                    !!order.rx.os.sph.trim()
                  )
              );

            return (
              <div
                key={customer.id}
                className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-3 text-sm"
              >
                {/* AVATAR */}

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--admin-accent,#c99738)] font-bold">
                  {initials(customer.name)}
                </span>

                {/* INFORMASI PELANGGAN */}

                <button
                  type="button"
                  onClick={() =>
                    setDetail(customer)
                  }
                  className="min-w-40 flex-1 cursor-pointer text-left"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="underline-offset-2 hover:underline">
                      {customer.name}
                    </b>

                    {customer.hasAccount && (
                      <span className="rounded-full bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700">
                        Akun Website
                      </span>
                    )}
                  </div>

                  {customer.email && (
                    <div className="mt-0.5 break-all text-xs text-slate-500">
                      {customer.email}
                    </div>
                  )}

                  <span className="text-slate-500">
                    {orderCount} pesanan

                    {lastOrder &&
                      ` • terakhir ${formatDate(lastOrder)}`}
                  </span>
                </button>

                {/* WHATSAPP */}

                {customer.phone ? (
                  <a
                    href={waLink(customer.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className={btn.ghost}
                  >
                    <Icon name="chat" />

                    {customer.phone}
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">
                    Nomor HP belum tersedia
                  </span>
                )}

                {/* LIHAT RESEP */}

                {hasPrescription &&
                !ordersLoading &&
                !ordersError ? (
                  <Link
                    href={`/admin/resep?c=${encodeURIComponent(customer.id)}`}
                    className={btn.ghost}
                  >
                    Lihat Resep
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={`${btn.ghost} opacity-40`}
                    disabled
                  >
                    Lihat Resep
                  </button>
                )}

                {/* CATAT PESANAN */}

                <Link
                  href={`/admin/catat?c=${encodeURIComponent(customer.id)}`}
                  className={btn.primary}
                >
                  Catat Pesanan
                </Link>
              </div>
            );
          })}

        {/* ========================================
            INFORMASI PAGINATION BACKEND
            ======================================== */}

        {!loading &&
          !error &&
          pagination &&
          pagination.total > list.length && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
              Menampilkan {list.length} dari{" "}
              {pagination.total} pelanggan yang
              tersedia. Gunakan pencarian untuk
              menemukan pelanggan lainnya.
            </p>
          )}

        {/* ========================================
            PAGINATION TAMPILAN
            ======================================== */}

        {!loading &&
          !error &&
          list.length > 0 && (
            <div className="mt-3 flex items-center justify-end gap-2 text-sm">
              <button
                type="button"
                className={btn.ghost}
                disabled={current === 1}
                onClick={() =>
                  setPage(current - 1)
                }
              >
                Sebelumnya
              </button>

              <span>
                Halaman {current} / {pages}
              </span>

              <button
                type="button"
                className={btn.ghost}
                disabled={current === pages}
                onClick={() =>
                  setPage(current + 1)
                }
              >
                Selanjutnya
              </button>
            </div>
          )}
      </section>

      {/* ========================================
          MODAL TAMBAH PELANGGAN
          ======================================== */}

      {adding && (
        <Modal
          title="Tambah Pelanggan"
          onClose={closeAddCustomer}
        >
          <form
            onSubmit={save}
            className="flex flex-col gap-3"
          >
            <Field label="Nama Lengkap">
              <input
                className={input}
                value={form.name}
                placeholder="Masukkan nama pelanggan"
                disabled={saving}
                required
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    name: e.target.value,
                  }))
                }
              />
            </Field>

            <Field label="Nomor WhatsApp">
              <input
                type="tel"
                className={input}
                inputMode="tel"
                value={form.phone}
                placeholder="08xxxxxxxxxx"
                disabled={saving}
                required
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    phone: e.target.value,
                  }))
                }
              />
            </Field>

            {/* ERROR PENYIMPANAN */}

            {saveError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {saveError}
              </div>
            )}

            <div className="rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
              Data pelanggan akan disimpan
              langsung ke database Optik ABC.
            </div>

            {/* TOMBOL SIMPAN */}

            <button
              type="submit"
              className={`${btn.primary} disabled:cursor-not-allowed disabled:opacity-50`}
              disabled={saving}
            >
              {saving ? (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
              ) : (
                <Icon name="save" />
              )}

              {saving
                ? "Menyimpan..."
                : "Simpan Pelanggan"}
            </button>
          </form>
        </Modal>
      )}

      {/* ========================================
          MODAL RIWAYAT PELANGGAN
          ======================================== */}

      {activeDetail && (
        <Modal
          title={`Riwayat ${activeDetail.name}`}
          onClose={() => setDetail(null)}
        >
          {/* PROFIL PELANGGAN */}

          <div className="mb-4 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--admin-accent,#c99738)] font-bold">
                {initials(activeDetail.name)}
              </span>

              <div className="min-w-0">
                <b>{activeDetail.name}</b>

                <p className="text-slate-500">
                  {activeDetail.phone || "-"}
                </p>

                {activeDetail.email && (
                  <p className="break-all text-xs text-slate-500">
                    {activeDetail.email}
                  </p>
                )}
              </div>
            </div>

            {/* INFORMASI TAMBAHAN */}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-slate-500">
                  Total Pesanan
                </p>

                <b>
                  {activeDetail.orderCount ??
                    detailHistory.length}
                </b>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Jenis Pelanggan
                </p>

                <b>
                  {activeDetail.hasAccount === true
                    ? "Akun Website"
                    : activeDetail.hasAccount === false
                      ? "Tanpa Akun Website"
                      : "Belum diketahui"}
                </b>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Terdaftar Sejak
                </p>

                <b>
                  {activeDetail.createdAt
                    ? formatDate(activeDetail.createdAt)
                    : "-"}
                </b>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Pesanan Terakhir
                </p>

                <b>
                  {activeDetail.lastOrderAt
                    ? formatDate(activeDetail.lastOrderAt)
                    : detailHistory[0]
                      ? formatDate(detailHistory[0].createdAt)
                      : "-"}
                </b>
              </div>
            </div>
          </div>

          {/* RIWAYAT PESANAN */}

          <h3 className="mb-2 text-sm font-bold">
            Riwayat Pesanan
          </h3>

          {/* LOADING RIWAYAT */}

          {ordersLoading && (
            <p className="py-4 text-sm text-slate-500">
              Memuat riwayat pesanan...
            </p>
          )}

          {/* ERROR RIWAYAT */}

          {!ordersLoading && ordersError && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              <p>{ordersError}</p>

              <button
                type="button"
                className={`${btn.ghost} mt-2`}
                onClick={refreshOrders}
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* RIWAYAT KOSONG */}

          {!ordersLoading &&
            !ordersError &&
            detailHistory.length === 0 && (
              <p className="py-4 text-sm text-slate-500">
                Belum ada transaksi yang ditemukan.
              </p>
            )}

          {/* DAFTAR RIWAYAT */}

          {!ordersLoading &&
            !ordersError &&
            detailHistory.map((order) => (
              <Link
                key={order.id}
                href={`/admin/pesanan?open=${encodeURIComponent(order.id)}`}
                className="flex items-center justify-between gap-3 rounded-xl border-b border-slate-100 p-3 text-sm hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <b className="tabular-nums">
                    {order.id}
                  </b>

                  <p className="truncate text-xs text-slate-500">
                    {[order.frame, order.lens]
                      .filter(Boolean)
                      .join(" + ")}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(order.createdAt)}
                    {" • "}
                    {rupiah(order.total)}
                  </p>
                </div>

                <Badge status={order.status} />
              </Link>
            ))}

          {/* INFORMASI RIWAYAT */}

          {!ordersLoading &&
            !ordersError &&
            typeof activeDetail.orderCount === "number" &&
            activeDetail.orderCount > detailHistory.length && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                Menampilkan {detailHistory.length} dari{" "}
                {activeDetail.orderCount} pesanan pelanggan.
                Sebagian riwayat belum tersedia.
              </p>
            )}

          {/* TOMBOL AKSI */}

          <div className="mt-4 flex flex-wrap justify-end gap-2">
            {activeDetail.phone && (
              <a
                href={waLink(activeDetail.phone)}
                target="_blank"
                rel="noreferrer"
                className={btn.ghost}
              >
                <Icon name="chat" />
                WhatsApp
              </a>
            )}

            {!ordersLoading &&
              !ordersError &&
              detailHistory.some(
                (order) =>
                  !!order.rx &&
                  (
                    !!order.rx.od.sph.trim() ||
                    !!order.rx.os.sph.trim()
                  )
              ) && (
                <Link
                  href={`/admin/resep?c=${encodeURIComponent(activeDetail.id)}`}
                  className={btn.ghost}
                >
                  Lihat Resep
                </Link>
              )}

            <Link
              href={`/admin/catat?c=${encodeURIComponent(activeDetail.id)}`}
              className={btn.primary}
            >
              Catat Pesanan
            </Link>
          </div>
        </Modal>
      )}
    </>
  );
}