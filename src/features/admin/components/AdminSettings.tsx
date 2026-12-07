
"use client";

import {
  useState,
  type ReactNode,
  type FormEvent,
} from "react";

import {
  Store,
  UserRound,
  Clock,
  Bell,
  Settings,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  ShieldCheck,
  Info,
  X,
  Glasses,
} from "lucide-react";

import { useAdminSettings } from "../hooks/useAdminSettings";

import {
  defaultAdminSettings,
  type AdminSettingsData,
} from "../types/settings";

type SettingsTab =
  | "store"
  | "profile"
  | "operatingHours"
  | "notifications"
  | "system";

const tabs = [
  {
    id: "store",
    label: "Informasi Toko",
    description: "Identitas dan kontak toko",
    icon: Store,
  },
  {
    id: "profile",
    label: "Profil Admin",
    description: "Informasi profil admin",
    icon: UserRound,
  },
  {
    id: "operatingHours",
    label: "Jam Operasional",
    description: "Waktu pelayanan toko",
    icon: Clock,
  },
  {
    id: "notifications",
    label: "Notifikasi",
    description: "Preferensi pemberitahuan",
    icon: Bell,
  },
  {
    id: "system",
    label: "Preferensi Sistem",
    description: "Konfigurasi dashboard",
    icon: Settings,
  },
] as const;

const weekdays = [
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
  "Minggu",
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#0F4C4A] focus:ring-2 focus:ring-[#0F4C4A]/10";

export default function AdminSettings() {
  const {
    settings,
    saveSettings,
    resetSettings,
  } = useAdminSettings();

  return (
    <SettingsContent
      key={JSON.stringify(settings)}
      initialSettings={settings}
      onSave={saveSettings}
      onReset={resetSettings}
    />
  );
}

function SettingsContent({
  initialSettings,
  onSave,
  onReset,
}: {
  initialSettings: AdminSettingsData;
  onSave: (
    data: AdminSettingsData
  ) => boolean;
  onReset: () => boolean;
}) {
  const [activeTab, setActiveTab] =
    useState<SettingsTab>("store");

  const [form, setForm] =
    useState<AdminSettingsData>(
      initialSettings
    );

  const [message, setMessage] =
    useState("");

  const [messageType, setMessageType] =
    useState<"success" | "error">(
      "success"
    );

  const [showResetModal, setShowResetModal] =
    useState(false);

  const hasChanges =
    JSON.stringify(form) !==
    JSON.stringify(initialSettings);

  function updateSection<
    K extends keyof AdminSettingsData
  >(
    section: K,
    changes: Partial<AdminSettingsData[K]>
  ) {
    setForm((previous) => ({
      ...previous,

      [section]: {
        ...previous[section],
        ...changes,
      },
    }));

    setMessage("");
  }

  const showError = (text: string) => {
    setMessageType("error");
    setMessage(text);
  };

  const handleSave = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!form.store.name.trim()) {
      setActiveTab("store");

      showError(
        "Nama toko wajib diisi."
      );

      return;
    }

    if (!form.profile.name.trim()) {
      setActiveTab("profile");

      showError(
        "Nama admin wajib diisi."
      );

      return;
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      form.store.email &&
      !emailPattern.test(form.store.email)
    ) {
      setActiveTab("store");

      showError(
        "Format email toko tidak valid."
      );

      return;
    }

    if (
      form.profile.email &&
      !emailPattern.test(form.profile.email)
    ) {
      setActiveTab("profile");

      showError(
        "Format email admin tidak valid."
      );

      return;
    }

    if (
      !form.operatingHours.open ||
      !form.operatingHours.close ||
      form.operatingHours.open >=
        form.operatingHours.close
    ) {
      setActiveTab("operatingHours");

      showError(
        "Jam tutup harus lebih besar dari jam buka."
      );

      return;
    }

    if (
      form.operatingHours.days.length === 0
    ) {
      setActiveTab("operatingHours");

      showError(
        "Pilih minimal satu hari operasional."
      );

      return;
    }

    const saved = onSave(form);

    if (saved) {
      setMessageType("success");

      setMessage(
        "Pengaturan berhasil disimpan."
      );
    } else {
      showError(
        "Pengaturan gagal disimpan. Periksa penyimpanan browser."
      );
    }
  };

  const handleReset = () => {
    const reset = onReset();

    if (reset) {
      setForm(defaultAdminSettings);

      setMessageType("success");

      setMessage(
        "Pengaturan dikembalikan ke kondisi awal."
      );
    } else {
      showError(
        "Pengaturan gagal direset."
      );
    }

    setShowResetModal(false);
  };

  const toggleDay = (day: string) => {
    const selectedDays =
      form.operatingHours.days;

    updateSection("operatingHours", {
      days: selectedDays.includes(day)
        ? selectedDays.filter(
            (item) => item !== day
          )
        : [...selectedDays, day],
    });
  };

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <section>
        <h1 className="text-2xl font-bold text-slate-900">
          Pengaturan Toko
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Kelola informasi toko, profil admin,
          dan preferensi sistem.
        </p>
      </section>

      {/* BANNER */}

      <section className="relative overflow-hidden rounded-2xl bg-[#0F4C4A] p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />

        <div className="relative flex flex-wrap items-center gap-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#C7F464] text-[#0F4C4A]">
            <Glasses size={34} />
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-white/60">
              Store Management
            </p>

            <h2 className="mt-1 text-2xl font-bold">
              {initialSettings.store.name}
            </h2>

            <p className="mt-2 text-sm text-white/70">
              Sistem pengelolaan pesanan
              dan resep kacamata.
            </p>
          </div>
        </div>
      </section>

      {/* NOTIFIKASI */}

      {message && (
        <div
          role="status"
          className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${
            messageType === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {messageType === "success" ? (
            <CheckCircle2
              size={20}
              className="shrink-0"
            />
          ) : (
            <AlertCircle
              size={20}
              className="shrink-0"
            />
          )}

          <p className="flex-1">
            {message}
          </p>

          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">

        {/* MENU PENGATURAN */}

        <aside className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <p className="px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pengaturan
          </p>

          <div className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;

              const active =
                activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setActiveTab(tab.id)
                  }
                  className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition ${
                    active
                      ? "bg-[#EAF3F1] text-[#0F4C4A]"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon
                    size={20}
                    className="shrink-0"
                  />

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">
                      {tab.label}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500">
                      {tab.description}
                    </p>
                  </div>

                  <ChevronRight
                    size={16}
                    className="shrink-0"
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* KONTEN PENGATURAN */}

        <form
          onSubmit={handleSave}
          noValidate
          className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
        >

          {/* INFORMASI TOKO */}

          {activeTab === "store" && (
            <div className="space-y-6">
              <SectionHeader
                icon={<Store size={24} />}
                title="Informasi Toko"
                description="Kelola identitas dan informasi kontak toko."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Nama Toko" required>
                  <input
                    value={form.store.name}
                    onChange={(event) =>
                      updateSection("store", {
                        name: event.target.value,
                      })
                    }
                    placeholder="Nama toko"
                    className={inputClass}
                  />
                </Field>

                <Field label="Email Toko">
                  <input
                    type="email"
                    value={form.store.email}
                    onChange={(event) =>
                      updateSection("store", {
                        email: event.target.value,
                      })
                    }
                    placeholder="Email toko"
                    className={inputClass}
                  />
                </Field>

                <Field label="Nomor WhatsApp">
                  <input
                    type="tel"
                    value={form.store.phone}
                    onChange={(event) =>
                      updateSection("store", {
                        phone: event.target.value,
                      })
                    }
                    placeholder="08xxxxxxxxxx"
                    className={inputClass}
                  />
                </Field>
              </div>

              <Field label="Alamat Toko">
                <textarea
                  rows={3}
                  value={form.store.address}
                  onChange={(event) =>
                    updateSection("store", {
                      address: event.target.value,
                    })
                  }
                  placeholder="Masukkan alamat lengkap toko"
                  className={inputClass}
                />
              </Field>

              <Field label="Deskripsi Toko">
                <textarea
                  rows={4}
                  value={form.store.description}
                  onChange={(event) =>
                    updateSection("store", {
                      description: event.target.value,
                    })
                  }
                  placeholder="Deskripsi singkat toko"
                  className={inputClass}
                />
              </Field>
            </div>
          )}

          {/* PROFIL ADMIN */}

          {activeTab === "profile" && (
            <div className="space-y-6">
              <SectionHeader
                icon={<UserRound size={24} />}
                title="Profil Admin"
                description="Kelola informasi profil administrator."
              />

              <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#EAF3F1] p-5">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#0F4C4A] text-2xl font-bold text-white">
                  {form.profile.name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) =>
                      word.charAt(0)
                    )
                    .join("")
                    .toUpperCase() || "A"}
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#0F4C4A]">
                    {form.profile.name ||
                      "Admin Toko"}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Administrator
                  </p>

                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#0F4C4A]">
                    <ShieldCheck size={14} />
                    Admin
                  </span>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Nama Admin" required>
                  <input
                    value={form.profile.name}
                    onChange={(event) =>
                      updateSection("profile", {
                        name: event.target.value,
                      })
                    }
                    className={inputClass}
                  />
                </Field>

                <Field label="Email Admin">
                  <input
                    type="email"
                    value={form.profile.email}
                    onChange={(event) =>
                      updateSection("profile", {
                        email: event.target.value,
                      })
                    }
                    placeholder="Email admin"
                    className={inputClass}
                  />
                </Field>

                <Field label="Role">
                  <input
                    value="Administrator"
                    disabled
                    className={`${inputClass} cursor-not-allowed bg-slate-100 text-slate-500`}
                  />
                </Field>
              </div>

              <InfoBox>
                Informasi profil ini hanya
                digunakan sebagai preferensi
                tampilan frontend. Perubahan
                akun login, password, dan hak
                akses akan dikelola melalui
                sistem autentikasi backend.
              </InfoBox>
            </div>
          )}

          {/* JAM OPERASIONAL */}

          {activeTab === "operatingHours" && (
            <div className="space-y-6">
              <SectionHeader
                icon={<Clock size={24} />}
                title="Jam Operasional"
                description="Atur hari dan waktu pelayanan toko."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Jam Buka" required>
                  <input
                    type="time"
                    value={form.operatingHours.open}
                    onChange={(event) =>
                      updateSection(
                        "operatingHours",
                        {
                          open: event.target.value,
                        }
                      )
                    }
                    className={inputClass}
                  />
                </Field>

                <Field label="Jam Tutup" required>
                  <input
                    type="time"
                    value={form.operatingHours.close}
                    onChange={(event) =>
                      updateSection(
                        "operatingHours",
                        {
                          close: event.target.value,
                        }
                      )
                    }
                    className={inputClass}
                  />
                </Field>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Hari Operasional
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Pilih hari ketika toko beroperasi.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {weekdays.map((day) => {
                    const selected =
                      form.operatingHours.days
                        .includes(day);

                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={selected}
                        onClick={() =>
                          toggleDay(day)
                        }
                        className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                          selected
                            ? "border-[#0F4C4A] bg-[#EAF3F1] text-[#0F4C4A]"
                            : "border-slate-200 text-slate-500 hover:bg-slate-50"
                        }`}
                      >
                        {day}

                        {selected && (
                          <CheckCircle2
                            size={17}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl bg-[#EAF3F1] p-5">
                <p className="text-xs font-medium text-slate-500">
                  Ringkasan Jam Operasional
                </p>

                <p className="mt-2 text-xl font-bold text-[#0F4C4A]">
                  {form.operatingHours.open}
                  {" — "}
                  {form.operatingHours.close}
                  {" WIB"}
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  {weekdays
                    .filter((day) =>
                      form.operatingHours.days
                        .includes(day)
                    )
                    .join(", ") ||
                    "Belum ada hari yang dipilih"}
                </p>
              </div>
            </div>
          )}

          {/* NOTIFIKASI */}

          {activeTab === "notifications" && (
            <div className="space-y-6">
              <SectionHeader
                icon={<Bell size={24} />}
                title="Notifikasi"
                description="Atur preferensi pemberitahuan admin."
              />

              <div className="space-y-3">
                <ToggleSetting
                  title="Pesanan Baru"
                  description="Pemberitahuan ketika pesanan baru masuk."
                  checked={
                    form.notifications.newOrder
                  }
                  onChange={(value) =>
                    updateSection(
                      "notifications",
                      {
                        newOrder: value,
                      }
                    )
                  }
                />

                <ToggleSetting
                  title="Validasi Resep"
                  description="Pemberitahuan resep yang perlu diperiksa."
                  checked={
                    form.notifications
                      .prescriptionValidation
                  }
                  onChange={(value) =>
                    updateSection(
                      "notifications",
                      {
                        prescriptionValidation:
                          value,
                      }
                    )
                  }
                />

                <ToggleSetting
                  title="Proses Laboratorium"
                  description="Pemberitahuan perubahan tahap pengerjaan kacamata."
                  checked={
                    form.notifications
                      .laboratoryUpdate
                  }
                  onChange={(value) =>
                    updateSection(
                      "notifications",
                      {
                        laboratoryUpdate: value,
                      }
                    )
                  }
                />

                <ToggleSetting
                  title="Pesanan Selesai"
                  description="Pemberitahuan ketika pesanan telah selesai."
                  checked={
                    form.notifications
                      .completedOrder
                  }
                  onChange={(value) =>
                    updateSection(
                      "notifications",
                      {
                        completedOrder: value,
                      }
                    )
                  }
                />
              </div>

              <InfoBox>
                Preferensi notifikasi dapat
                disimpan. Pengiriman notifikasi
                otomatis akan dihubungkan
                setelah integrasi backend.
              </InfoBox>
            </div>
          )}

          {/* PREFERENSI SISTEM */}

          {activeTab === "system" && (
            <div className="space-y-6">
              <SectionHeader
                icon={<Settings size={24} />}
                title="Preferensi Sistem"
                description="Atur preferensi tampilan dashboard admin."
              />

              <div className="space-y-3">
                <ToggleSetting
                  title="Ringkasan Pesanan"
                  description="Preferensi menampilkan ringkasan pesanan pada dashboard."
                  checked={
                    form.system.showOrderSummary
                  }
                  onChange={(value) =>
                    updateSection("system", {
                      showOrderSummary: value,
                    })
                  }
                />

                <ToggleSetting
                  title="Pengingat Validasi"
                  description="Preferensi menampilkan pengingat resep yang belum diperiksa."
                  checked={
                    form.system
                      .showValidationReminder
                  }
                  onChange={(value) =>
                    updateSection("system", {
                      showValidationReminder:
                        value,
                    })
                  }
                />

                <ToggleSetting
                  title="Pengingat Proses Lab"
                  description="Preferensi menampilkan pengingat pengerjaan kacamata."
                  checked={
                    form.system.showLabReminder
                  }
                  onChange={(value) =>
                    updateSection("system", {
                      showLabReminder: value,
                    })
                  }
                />
              </div>

              <InfoBox>
                Preferensi ini disimpan untuk
                integrasi dashboard berikutnya.
                Pengaturan tidak mengubah
                proses validasi resep atau
                tahapan pengerjaan laboratorium.
              </InfoBox>

              <div className="rounded-xl border border-slate-200 p-5">
                <h3 className="font-semibold text-slate-800">
                  Informasi Sistem
                </h3>

                <div className="mt-4 space-y-3 text-sm">
                  {[
                    ["Nama Sistem", "Optik ABC"],
                    ["Versi", "1.0.0"],
                    ["Mode", "Frontend Development"],
                    ["Framework", "Next.js"],
                    ["Penyimpanan", "React Context & Local Storage"],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 last:border-0"
                    >
                      <span className="text-slate-500">
                        {label}
                      </span>

                      <span className="font-medium text-slate-800">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* FOOTER FORM */}

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div>
              <button
                type="button"
                onClick={() =>
                  setShowResetModal(true)
                }
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                <RotateCcw size={17} />
                Reset Pengaturan
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {hasChanges && (
                <button
                  type="button"
                  onClick={() => {
                    setForm(initialSettings);
                    setMessage("");
                  }}
                  className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50"
                >
                  Batal
                </button>
              )}

              <button
                type="submit"
                disabled={!hasChanges}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F4C4A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#17615E] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={18} />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* INFORMASI PENYIMPANAN */}

      <InfoBox>
        Pengaturan disimpan sementara pada
        browser perangkat ini. Data pesanan
        dan resep pelanggan tidak disimpan
        melalui fitur pengaturan ini.
      </InfoBox>

      {/* MODAL KONFIRMASI RESET */}

      {showResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
          onClick={() =>
            setShowResetModal(false)
          }
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-title"
            onClick={(event) =>
              event.stopPropagation()
            }
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <RotateCcw size={27} />
            </div>

            <h2
              id="reset-title"
              className="mt-4 text-lg font-bold text-slate-900"
            >
              Reset Pengaturan?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Seluruh pengaturan toko akan
              dikembalikan ke nilai awal.
              Tindakan ini tidak menghapus
              data pesanan, pelanggan,
              atau resep kacamata.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() =>
                  setShowResetModal(false)
                }
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-[#0F4C4A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#17615E]"
              >
                Ya, Reset
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

/* ==================================== */
/* KOMPONEN HEADER SECTION */
/* ==================================== */

function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-4 border-b border-slate-100 pb-5">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#EAF3F1] text-[#0F4C4A]">
        {icon}
      </div>

      <div>
        <h2 className="text-lg font-bold text-slate-900">
          {title}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );
}

/* ==================================== */
/* KOMPONEN FORM FIELD */
/* ==================================== */

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </span>

      {children}
    </label>
  );
}

/* ==================================== */
/* KOMPONEN TOGGLE */
/* ==================================== */

function ToggleSetting({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4">
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-semibold text-slate-800">
          {title}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-label={title}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
          checked
            ? "bg-[#0F4C4A]"
            : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            checked
              ? "translate-x-5"
              : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}

/* ==================================== */
/* KOMPONEN INFORMASI */
/* ==================================== */

function InfoBox({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-[#0F4C4A]/10 bg-[#EAF3F1] p-4">
      <Info
        size={20}
        className="shrink-0 text-[#0F4C4A]"
      />

      <div className="text-xs leading-relaxed text-slate-600">
        {children}
      </div>
    </div>
  );
}
