"use client";

import {
  useMemo,
  useState,
  type FormEvent,
} from "react";

import { useAdmin } from "../context/AdminContext";

import type { Staff } from "../types/settings";

import {
  initials,
  waLink,
} from "../utils/customerUtils";

import {
  Field,
  Icon,
  Modal,
  PageHeader,
  Stat,
  Toggle,
  btn,
  card,
  input,
} from "./AdminUI";

// ========================================
// TYPES
// ========================================

type StaffForm = {
  name: string;
  role: string;
  phone: string;
  shift: Staff["shift"];
};

type StaffFilter =
  | "semua"
  | "aktif"
  | "nonaktif";

const EMPTY: StaffForm = {
  name: "",
  role: "",
  phone: "",
  shift: "Shift Pagi",
};

const SHIFTS: Staff["shift"][] = [
  "Shift Pagi",
  "Shift Siang",
  "Full Shift",
];

// ========================================
// VALIDASI NOMOR WHATSAPP
// ========================================

function normalizePhone(
  phone: string
): string | null {
  const raw = phone.trim();

  if (!raw) return null;

  if (!/^\+?[\d\s().-]+$/.test(raw)) {
    return null;
  }

  let number = raw.replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = `62${number.slice(1)}`;
  } else if (
    !raw.startsWith("+") &&
    number.startsWith("8")
  ) {
    number = `62${number}`;
  }

  if (!/^[1-9]\d{8,14}$/.test(number)) {
    return null;
  }

  return number;
}

// ========================================
// ADMIN STAFF
// ========================================

export default function AdminStaff() {
  const {
    staff,
    update,
    notify,
  } = useAdmin();

  const [query, setQuery] = useState("");

  const [filter, setFilter] =
    useState<StaffFilter>("semua");

  const [form, setForm] =
    useState<StaffForm | null>(null);

  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [formError, setFormError] =
    useState("");

  // ========================================
  // STATISTIK KARYAWAN
  // ========================================

  const activeCount = staff.filter(
    (item) => item.active
  ).length;

  const inactiveCount = staff.filter(
    (item) => !item.active
  ).length;

  // ========================================
  // PENCARIAN DAN FILTER
  // ========================================

  const list = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    return staff
      .filter((item) => {
        const searchable = [
          item.name,
          item.role,
          item.phone,
          item.shift,
        ]
          .join(" ")
          .toLowerCase();

        const matchQuery =
          searchable.includes(keyword);

        const matchFilter =
          filter === "semua" ||
          (filter === "aktif" && item.active) ||
          (filter === "nonaktif" && !item.active);

        return matchQuery && matchFilter;
      })
      .sort((a, b) =>
        a.name.localeCompare(b.name, "id")
      );
  }, [staff, query, filter]);

  // ========================================
  // TAMBAH KARYAWAN
  // ========================================

  const openAdd = () => {
    setEditingId(null);
    setFormError("");
    setForm({ ...EMPTY });
  };

  // ========================================
  // EDIT KARYAWAN
  // ========================================

  const openEdit = (item: Staff) => {
    setEditingId(item.id);
    setFormError("");

    setForm({
      name: item.name,
      role: item.role,
      phone: item.phone,
      shift: item.shift,
    });
  };

  // ========================================
  // TUTUP FORM
  // ========================================

  const closeForm = () => {
    setForm(null);
    setEditingId(null);
    setFormError("");
  };

  // ========================================
  // SIMPAN KARYAWAN
  // ========================================

  const saveStaff = (event: FormEvent) => {
    event.preventDefault();

    if (!form) return;

    const name = form.name.trim();
    const role = form.role.trim();
    const phone = normalizePhone(form.phone);

    setFormError("");

    if (!name || !role) {
      setFormError(
        "Nama dan peran karyawan wajib diisi."
      );
      return;
    }

    if (!phone) {
      setFormError(
        "Masukkan nomor WhatsApp dengan format yang valid."
      );
      return;
    }

    if (!SHIFTS.includes(form.shift)) {
      setFormError(
        "Silakan pilih shift yang tersedia."
      );
      return;
    }

    // Mencegah nomor WhatsApp duplikat.
    const duplicate = staff.some(
      (item) =>
        item.id !== editingId &&
        normalizePhone(item.phone) === phone
    );

    if (duplicate) {
      setFormError(
        "Nomor WhatsApp sudah digunakan oleh karyawan lain."
      );
      return;
    }

    const data: StaffForm = {
      name,
      role,
      phone,
      shift: form.shift,
    };

    // ========================================
    // UPDATE KARYAWAN
    // ========================================

    if (editingId) {
      update((state) => ({
        staff: state.staff.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...data,
              }
            : item
        ),
      }));

      notify(
        "Data karyawan diperbarui secara lokal."
      );
    } else {
      // ========================================
      // KARYAWAN BARU
      // ========================================

      const id =
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `s${Date.now()}-${Math.random()
              .toString(36)
              .slice(2, 9)}`;

      update((state) => ({
        staff: [
          ...state.staff,
          {
            ...data,
            id,
            active: true,
          },
        ],
      }));

      notify(
        "Karyawan baru ditambahkan secara lokal."
      );
    }

    closeForm();
  };

  // ========================================
  // STATUS KARYAWAN
  // ========================================

  const toggleStaff = (item: Staff) => {
    const nextActive = !item.active;

    update((state) => ({
      staff: state.staff.map((employee) =>
        employee.id === item.id
          ? {
              ...employee,
              active: nextActive,
            }
          : employee
      ),
    }));

    notify(
      nextActive
        ? `${item.name} diaktifkan secara lokal.`
        : `${item.name} dinonaktifkan secara lokal.`
    );
  };

  // ========================================
  // HAPUS KARYAWAN
  // ========================================

  const deleteStaff = (item: Staff) => {
    const confirmed = window.confirm(
      `Hapus ${item.name} dari daftar karyawan lokal?`
    );

    if (!confirmed) return;

    update((state) => ({
      staff: state.staff.filter(
        (employee) => employee.id !== item.id
      ),
    }));

    notify(
      "Karyawan dihapus dari daftar lokal."
    );
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <>
      <PageHeader
        title="Karyawan"
        desc="Kelola daftar karyawan toko, peran, shift, dan status aktif."
      >
        <button
          type="button"
          className={btn.lime}
          onClick={openAdd}
        >
          <Icon name="person_add" />

          Tambah Karyawan
        </button>
      </PageHeader>

      {/* INFORMASI PENYIMPANAN LOKAL */}

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">

        <Icon
          name="info"
          className="text-amber-600"
        />

        <div>
          <p className="text-sm font-semibold text-amber-800">
            Pengelolaan Karyawan Lokal
          </p>

          <p className="mt-1 text-xs leading-relaxed text-amber-700">
            Data karyawan saat ini dikelola secara
            lokal dan belum tersinkronisasi dengan
            database backend. Perubahan status
            karyawan tidak mengubah hak akses akun
            login.
          </p>
        </div>

      </div>

      {/* STATISTIK */}

      <div className="grid gap-4 sm:grid-cols-3">

        <Stat
          label="Total Karyawan"
          value={staff.length}
          icon="groups"
        />

        <Stat
          label="Aktif"
          value={activeCount}
          icon="how_to_reg"
        />

        <Stat
          label="Nonaktif"
          value={inactiveCount}
          icon="person_off"
        />

      </div>

      {/* DAFTAR KARYAWAN */}

      <section className={card}>

        <div className="mb-4 flex flex-wrap items-center gap-3">

          <div className="min-w-48 flex-1">

            <input
              type="search"
              className={`${input} w-full`}
              placeholder="Cari nama, peran, nomor, atau shift..."
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
            />

          </div>

          <select
            aria-label="Filter status karyawan"
            className={`${input} max-w-44`}
            value={filter}
            onChange={(event) =>
              setFilter(
                event.target.value as StaffFilter
              )
            }
          >
            <option value="semua">
              Semua Status
            </option>

            <option value="aktif">
              Aktif
            </option>

            <option value="nonaktif">
              Nonaktif
            </option>
          </select>

        </div>

        <div className="mb-3 flex items-center justify-between">

          <h3 className="font-bold text-[#072f2e]">
            Daftar Karyawan
          </h3>

          <span className="text-xs text-slate-500">
            {list.length} karyawan
          </span>

        </div>

        {/* DATA KOSONG */}

        {list.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">

            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">

              <Icon
                name="groups"
                className="text-3xl text-slate-400"
              />

            </div>

            <h3 className="font-semibold text-slate-600">
              Karyawan Tidak Ditemukan
            </h3>

            <p className="text-sm text-slate-400">
              {staff.length === 0
                ? "Belum ada karyawan dalam daftar."
                : "Tidak ada karyawan yang sesuai dengan pencarian."}
            </p>

            {staff.length === 0 ? (
              <button
                type="button"
                onClick={openAdd}
                className={btn.primary}
              >
                <Icon name="person_add" />

                Tambah Karyawan
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("semua");
                }}
                className={btn.ghost}
              >
                Reset Filter
              </button>
            )}

          </div>
        )}

        {/* BARIS KARYAWAN */}

        {list.map((item) => {
          const phone = normalizePhone(
            item.phone
          );

          return (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-4 text-sm"
            >

              {/* AVATAR */}

              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#186764]/10 font-bold text-[#186764]">
                {initials(item.name)}
              </span>

              {/* IDENTITAS */}

              <div className="min-w-40 flex-1">

                <b className="break-words text-[#072f2e]">
                  {item.name}
                </b>

                <div className="text-slate-500">
                  {item.role}
                </div>

              </div>

              {/* WHATSAPP */}

              {phone ? (
                <a
                  href={waLink(phone)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={btn.ghost}
                >
                  <Icon name="chat" />

                  {item.phone}
                </a>
              ) : (
                <span className="text-xs text-amber-600">
                  Nomor tidak valid
                </span>
              )}

              {/* SHIFT */}

              <div className="w-28">

                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                  {item.shift}
                </span>

              </div>

              {/* STATUS */}

              <div className="w-28">

                <Toggle
                  label={
                    item.active
                      ? "Aktif"
                      : "Nonaktif"
                  }
                  checked={item.active}
                  onChange={() =>
                    toggleStaff(item)
                  }
                />

              </div>

              {/* AKSI */}

              <div className="flex items-center gap-2">

                <button
                  type="button"
                  title="Edit karyawan"
                  aria-label={`Edit ${item.name}`}
                  className={btn.ghost}
                  onClick={() => openEdit(item)}
                >
                  <Icon name="edit" />
                </button>

                <button
                  type="button"
                  title="Hapus karyawan"
                  aria-label={`Hapus ${item.name}`}
                  className={btn.danger}
                  onClick={() => deleteStaff(item)}
                >
                  <Icon name="delete" />
                </button>

              </div>

            </div>
          );
        })}

      </section>

      {/* ========================================
          MODAL TAMBAH DAN EDIT
          ======================================== */}

      {form && (
        <Modal
          title={
            editingId
              ? "Edit Karyawan"
              : "Tambah Karyawan"
          }
          onClose={closeForm}
        >
          <form
            onSubmit={saveStaff}
            className="flex flex-col gap-4"
          >

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
              >
                {formError}
              </div>
            )}

            <Field label="Nama Karyawan">

              <input
                required
                maxLength={100}
                className={input}
                placeholder="Masukkan nama lengkap"
                value={form.name}
                onChange={(event) =>
                  setForm({
                    ...form,
                    name: event.target.value,
                  })
                }
              />

            </Field>

            <Field label="Peran">

              <input
                required
                maxLength={80}
                className={input}
                placeholder="Contoh: Admin Kasir"
                value={form.role}
                onChange={(event) =>
                  setForm({
                    ...form,
                    role: event.target.value,
                  })
                }
              />

            </Field>

            <Field label="Nomor WhatsApp">

              <input
                required
                type="tel"
                inputMode="tel"
                maxLength={25}
                className={input}
                placeholder="Contoh: 081234567890"
                value={form.phone}
                onChange={(event) =>
                  setForm({
                    ...form,
                    phone: event.target.value,
                  })
                }
              />

              <p className="mt-1 text-xs text-slate-400">
                Nomor akan disesuaikan ke format
                internasional.
              </p>

            </Field>

            <Field label="Shift">

              <select
                className={input}
                value={form.shift}
                onChange={(event) =>
                  setForm({
                    ...form,
                    shift: event.target
                      .value as Staff["shift"],
                  })
                }
              >
                {SHIFTS.map((shift) => (
                  <option
                    key={shift}
                    value={shift}
                  >
                    {shift}
                  </option>
                ))}
              </select>

            </Field>

            <div className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
              Penambahan karyawan pada daftar ini
              tidak membuat akun login baru dan
              tidak memberikan akses admin.
            </div>

            <div className="flex gap-3 pt-2">

              <button
                type="button"
                onClick={closeForm}
                className={`${btn.ghost} flex-1`}
              >
                Batal
              </button>

              <button
                type="submit"
                className={`${btn.primary} flex-1`}
              >
                <Icon name="save" />

                {editingId
                  ? "Simpan Perubahan"
                  : "Tambahkan"}
              </button>

            </div>

          </form>
        </Modal>
      )}

      <p className="text-center text-xs text-slate-400">
        Daftar karyawan lokal — belum terhubung
        dengan layanan pengelolaan karyawan backend.
      </p>
    </>
  );
}