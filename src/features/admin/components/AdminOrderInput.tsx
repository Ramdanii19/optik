"use client";

import {
  useRouter,
  useSearchParams,
} from "next/navigation";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { useAdmin } from "../context/AdminContext";

import { ORDER_TYPE } from "../data/adminData";

import type {
  OrderType,
  Rx,
} from "../types/admin";

import {
  createAdminOrder,
  type CreateAdminOrderPayload,
} from "../services/adminService";

import { rupiah } from "../utils/customerUtils";

import {
  extractPrescription,
} from "../utils/extractPrescription";

import {
  totalPD,
  validatePrescription,
} from "../utils/validatePrescription";

import {
  EMPTY_RX,
  Field,
  Icon,
  PageHeader,
  RxTable,
  Tabs,
  btn,
  card,
  input,
} from "./AdminUI";

// ========================================
// TIPE DATA PRODUK
// ========================================

interface ProductOption {
  id: string;
  name: string;
  price: number;
}

function isRecord(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// ========================================
// FETCH PRODUK BACKEND
// ========================================

async function fetchProducts(
  endpoint: string,
  signal?: AbortSignal
): Promise<ProductOption[]> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_URL
      ?.trim()
      .replace(/\/+$/, "");

  if (!baseUrl) {
    throw new Error(
      "NEXT_PUBLIC_API_URL belum diatur."
    );
  }

  const response = await fetch(
    `${baseUrl}${endpoint}`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
      signal,
    }
  );

  if (!response.ok) {
    throw new Error(
      `Gagal mengambil produk (${response.status}).`
    );
  }

  const data: unknown =
    await response.json();

  if (
    !isRecord(data) ||
    !Array.isArray(data.items)
  ) {
    throw new Error(
      "Format data produk tidak valid."
    );
  }

  return data.items.map(
    (item: unknown) => {
      if (
        !isRecord(item) ||
        typeof item.id !== "string" ||
        typeof item.name !== "string" ||
        typeof item.price !== "number" ||
        !Number.isFinite(item.price) ||
        item.price < 0
      ) {
        throw new Error(
          "Format detail produk tidak valid."
        );
      }

      return {
        id: item.id,
        name: item.name,
        price: item.price,
      };
    }
  );
}

// ========================================
// HALAMAN CATAT PESANAN
// ========================================

export default function AdminOrderInput() {
  const params = useSearchParams();
  return <OrderInputForm key={JSON.stringify([params.get("repeat"), params.get("c")])} />;
}

function OrderInputForm() {
  const {
    orders,
    customers,
    notify,
    settings,
    refreshAdminData,
    ordersLoading,
    ordersError,
    customersLoading,
    customersError,
  } = useAdmin();

  const router = useRouter();
  const params = useSearchParams();

  const repeatId = params.get("repeat");
  const customerId = params.get("c");

  const repeat = orders.find(
    (o) => o.id === repeatId
  );

  const preset = customers.find(
    (c) =>
      c.id ===
      (repeat?.customerId ?? customerId)
  );

  const initial = {
    name: preset?.name ?? "",
    phone: preset?.phone ?? "",
    doctor: repeat?.doctor ?? "",

    type: (
      repeat?.type ?? "frame-lensa"
    ) as OrderType,

    frameId: repeat?.frameId ?? "",
    lensId: repeat?.lensId ?? "",

    rx: repeat?.rx ?? EMPTY_RX,

    photo: "",
    note: "",
  };

  const [form, setForm] =
    useState(initial);

  // ========================================
  // STATE PRODUK
  // ========================================

  const [frames, setFrames] =
    useState<ProductOption[]>([]);

  const [lenses, setLenses] =
    useState<ProductOption[]>([]);

  const [productsLoading, setProductsLoading] =
    useState(true);

  const [productsError, setProductsError] =
    useState("");

  const [productsRevision, setProductsRevision] =
    useState(0);

  // ========================================
  // STATE OCR
  // ========================================

  const [photoFile, setPhotoFile] =
    useState<File | null>(null);

  const [scanning, setScanning] =
    useState(false);

  const [uploading, setUploading] =
    useState(false);

  const [ocrError, setOcrError] =
    useState("");

  const [ocrSuccess, setOcrSuccess] =
    useState(false);

  const [ocrWarnings, setOcrWarnings] =
    useState<string[]>([]);

  const [reviewed, setReviewed] =
    useState(false);

  // ========================================
  // STATE PENYIMPANAN
  // ========================================

  const [submitting, setSubmitting] =
    useState(false);

  const [submitError, setSubmitError] =
    useState("");

  const [submitted, setSubmitted] =
    useState(false);

  const fileInputRef =
    useRef<HTMLInputElement>(null);

  const busyRef = useRef(false);

  const submittedRef = useRef(false);

  const presetApplied = useRef(false);
  const editedRef = useRef(false);
  const [presetReady, setPresetReady] = useState(!repeatId && !customerId);
  const presetError = !presetReady && !ordersLoading && !customersLoading && !productsLoading
    ? ordersError || customersError || (!repeat && repeatId ? "Pesanan sebelumnya tidak ditemukan." : !preset ? "Pelanggan tidak ditemukan." : "")
    : "";

  const busy =
    scanning ||
    uploading ||
    submitting ||
    submitted || !presetReady;

  // ========================================
  // FETCH FRAME DAN LENSA
  // ========================================

  useEffect(() => {
    const controller =
      new AbortController();

    const loadProducts = async () => {
      setProductsLoading(true);
      setProductsError("");

      try {
        const [frameData, lensData] =
          await Promise.all([
            fetchProducts(
              "/api/frames",
              controller.signal
            ),

            fetchProducts(
              "/api/lenses",
              controller.signal
            ),
          ]);

        if (controller.signal.aborted) {
          return;
        }

        setFrames(frameData);
        setLenses(lensData);

        setForm((previous) => ({
          ...previous,

          frameId: frameData.some(
            (f) => f.id === previous.frameId
          )
            ? previous.frameId
            : "",

          lensId: lensData.some(
            (l) => l.id === previous.lensId
          )
            ? previous.lensId
            : "",
        }));
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setFrames([]);
        setLenses([]);

        setProductsError(
          error instanceof Error
            ? error.message
            : "Gagal memuat daftar produk."
        );
      } finally {
        if (!controller.signal.aborted) {
          setProductsLoading(false);
        }
      }
    };

    void loadProducts();

    return () => controller.abort();
  }, [productsRevision]);

  // ========================================
  // ISI DATA PESANAN ULANG / PELANGGAN
  // ========================================

  useEffect(() => {
    if (
      presetApplied.current ||
      ordersLoading ||
      customersLoading ||
      productsLoading ||
      !!productsError ||
      !!customersError ||
      !!ordersError
    ) {
      return;
    }

    if ((!repeatId && !customerId) || (repeatId && !repeat) || !preset) {
      return;
    }

    presetApplied.current = true;
    setPresetReady(true);
    if (editedRef.current) return;

    setForm((previous) => ({
      ...previous,

      name: previous.name || preset?.name || "",

      phone:
        previous.phone || preset?.phone || "",

      doctor:
        previous.doctor || repeat?.doctor || "",

      type:
        repeat?.type ?? previous.type,

      frameId:
        frames.find(
          (f) =>
            f.id === repeat?.frameId ||
            f.name === repeat?.frame
        )?.id ?? previous.frameId,

      lensId:
        lenses.find(
          (l) =>
            l.id === repeat?.lensId ||
            l.name === repeat?.lens
        )?.id ?? previous.lensId,

      rx:
        repeat?.rx ?? previous.rx,
    }));

    setReviewed(false);
  }, [
    repeat,
    preset,
    ordersLoading,
    customersLoading,
    customersError,
    ordersError,
    productsError,
    repeatId,
    customerId,
    productsLoading,
    frames,
    lenses,
  ]);

  // ========================================
  // UPDATE FORM
  // ========================================

  const set = <K extends keyof typeof form>(
    key: K,
    value: (typeof form)[K]
  ) => {
    if (
      busyRef.current ||
      submittedRef.current
    ) {
      return;
    }

    editedRef.current = true;
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));

    setSubmitError("");

    if (key === "rx") {
      setReviewed(false);
    }
  };

  const issues =
    validatePrescription(form.rx);

  const touched =
    JSON.stringify(form.rx) !==
    JSON.stringify(EMPTY_RX);

  const selectedFrame = frames.find(
    (f) => f.id === form.frameId
  );

  const selectedLens = lenses.find(
    (l) => l.id === form.lensId
  );

  const total =
    (
      form.type === "frame-lensa"
        ? selectedFrame?.price ?? 0
        : 0
    ) +
    (selectedLens?.price ?? 0);

  // ========================================
  // RESET FORM
  // ========================================

  const resetForm = () => {
    if (
      busyRef.current ||
      submittedRef.current
    ) {
      return;
    }

    setForm({
      ...initial,

      frameId:
        frames.find(
          (f) => f.id === initial.frameId
        )?.id ?? "",

      lensId:
        lenses.find(
          (l) => l.id === initial.lensId
        )?.id ?? "",
    });

    setPhotoFile(null);

    setOcrError("");
    setOcrSuccess(false);
    setOcrWarnings([]);

    setSubmitError("");
    setReviewed(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ========================================
  // UPLOAD FOTO RESEP
  // ========================================

  const upload = (file?: File) => {
    if (
      !file ||
      busyRef.current ||
      submittedRef.current
    ) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
    ];

    if (!allowedTypes.includes(file.type)) {
      notify(
        "Unggah file gambar JPG atau PNG."
      );
      return;
    }

    if (file.size > 1_500_000) {
      notify(
        "Ukuran foto maksimal 1,5 MB."
      );
      return;
    }

    busyRef.current = true;

    setUploading(true);

    setOcrError("");
    setOcrSuccess(false);
    setOcrWarnings([]);
    setReviewed(false);
    setSubmitError("");

    // Hindari penggunaan data resep dari
    // foto sebelumnya secara tidak sengaja.

    setPhotoFile(null);

    setForm((previous) => ({
      ...previous,
      photo: "",
      rx: EMPTY_RX,
    }));

    const reader = new FileReader();

    reader.onload = () => {
      if (
        typeof reader.result === "string"
      ) {
        const photo = reader.result;

        setPhotoFile(file);

        setForm((previous) => ({
          ...previous,
          photo,
        }));
      }

      setUploading(false);
      busyRef.current = false;
    };

    reader.onerror = () => {
      setOcrError(
        "Foto gagal dibaca."
      );

      setUploading(false);
      busyRef.current = false;

      notify("Foto gagal dibaca.");
    };

    reader.onabort = () => {
      setUploading(false);
      busyRef.current = false;
    };

    reader.readAsDataURL(file);
  };

  // ========================================
  // HAPUS FOTO
  // ========================================

  const removePhoto = () => {
    if (
      busyRef.current ||
      submittedRef.current
    ) {
      return;
    }

    setPhotoFile(null);

    setForm((previous) => ({
      ...previous,
      photo: "",
      rx: EMPTY_RX,
    }));

    setOcrError("");
    setOcrSuccess(false);
    setOcrWarnings([]);

    setReviewed(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ========================================
  // GEN AI OCR
  // ========================================

  const scan = async () => {
    if (
      busyRef.current ||
      submittedRef.current
    ) {
      return;
    }

    if (!photoFile) {
      notify(
        "Unggah foto resep terlebih dahulu."
      );
      return;
    }

    busyRef.current = true;

    setScanning(true);

    setOcrError("");
    setOcrSuccess(false);
    setOcrWarnings([]);
    setReviewed(false);

    try {
      const result =
        await extractPrescription(
          photoFile
        );

      setForm((previous) => ({
        ...previous,
        rx: result.rx,
      }));

      setOcrWarnings(
        result.warnings.map(
          (warning) => warning.message
        )
      );

      setOcrSuccess(true);

      notify(
        "Resep berhasil dibaca. Cocokkan kembali dengan foto asli."
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal membaca foto resep.";

      setOcrError(message);
      notify(message);
    } finally {
      setScanning(false);
      busyRef.current = false;
    }
  };

  // ========================================
  // SIMPAN PESANAN KE DATABASE
  // ========================================

  const submit = async (e: FormEvent) => {
    e.preventDefault();

    if (
      busyRef.current ||
      submittedRef.current
    ) {
      return;
    }

    setSubmitError("");

    const fail = (message: string) => {
      setSubmitError(message);
      notify(message);
    };

    if (!presetReady) return fail("Tunggu data pelanggan atau pesanan sebelumnya.");

    if (
      productsLoading ||
      productsError
    ) {
      return fail(
        "Daftar produk belum berhasil dimuat."
      );
    }

    if (
      !form.name.trim() ||
      form.phone.replace(/\D/g, "").length < 9 ||
      form.phone.replace(/\D/g, "").length > 15 ||
      !/^\+?[\d\s()-]+$/.test(form.phone.trim())
    ) {
      return fail(
        "Isi nama dan nomor WhatsApp yang benar."
      );
    }

    if (
      !form.rx.od.sph.trim() ||
      !form.rx.os.sph.trim()
    ) {
      return fail(
        "Isi SPH mata kanan dan kiri."
      );
    }

    if (!settings.lensService) {
      return fail(
        "Layanan pemasangan lensa sedang nonaktif."
      );
    }

    if (!selectedLens) {
      return fail(
        "Pilih jenis lensa terlebih dahulu."
      );
    }

    if (
      form.type === "frame-lensa" &&
      !selectedFrame
    ) {
      return fail(
        "Pilih model frame terlebih dahulu."
      );
    }

    if (!reviewed) {
      return fail(
        "Konfirmasi bahwa data resep sudah diperiksa."
      );
    }

    // Validasi nilai numerik resep.

    const eyes = [
      form.rx.od,
      form.rx.os,
    ];

    for (const eye of eyes) {
      const values = [
        eye.sph,
        eye.cyl,
        eye.axis,
        eye.add,
      ];

      if (
        values.some(
          (value) =>
            value.trim() !== "" &&
            !Number.isFinite(
              Number(value)
            )
        )
      ) {
        return fail(
          "Ukuran resep harus berupa angka yang valid."
        );
      }

      if (
        eye.cyl.trim() !== "" &&
        Number(eye.cyl) !== 0
      ) {
        const axis = Number(eye.axis);

        if (
          !eye.axis.trim() ||
          !Number.isInteger(axis) ||
          axis < 1 ||
          axis > 180
        ) {
          return fail(
            "Isi AXIS 1–180 apabila CYL tidak nol."
          );
        }
      }
    }

    // ========================================
    // KONVERSI PD
    // ========================================

    let pd: CreateAdminOrderPayload["pd"];

    if (form.rx.pdMode === "total") {
      const value =
        form.rx.pdTotal?.trim() ?? "";

      const pdTotal = Number(value);

      if (
        !value ||
        !Number.isFinite(pdTotal) ||
        pdTotal <= 0
      ) {
        return fail(
          "Isi Total PD yang benar."
        );
      }

      pd = {
        total: pdTotal,
      };
    } else {
      const right =
        Number(form.rx.od.pd);

      const left =
        Number(form.rx.os.pd);

      if (
        !form.rx.od.pd.trim() ||
        !form.rx.os.pd.trim() ||
        !Number.isFinite(right) ||
        !Number.isFinite(left) ||
        right <= 0 ||
        left <= 0
      ) {
        return fail(
          "Isi PD mata kanan dan kiri."
        );
      }

      pd = {
        right,
        left,
      };
    }

    // ========================================
    // PAYLOAD BACKEND
    // ========================================

    const payload: CreateAdminOrderPayload = {
      type:
        form.type === "lensa"
          ? "LENS_ONLY"
          : "FRAME_LENS",

      ...(form.type === "frame-lensa"
        ? {
            frameId: form.frameId,
          }
        : {}),

      lensId: form.lensId,

      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
      },

      prescription: {
        od: {
          sph: form.rx.od.sph.trim(),
          cyl: form.rx.od.cyl.trim(),
          axis: form.rx.od.axis.trim(),
          add: form.rx.od.add.trim(),
        },

        os: {
          sph: form.rx.os.sph.trim(),
          cyl: form.rx.os.cyl.trim(),
          axis: form.rx.os.axis.trim(),
          add: form.rx.os.add.trim(),
        },
      },

      pd,

      doctor: form.doctor.trim(),

      note: form.note.trim(),
    };

    // ========================================
    // POST API ADMIN ORDERS
    // ========================================

    busyRef.current = true;
    setSubmitting(true);

    try {
      const result =
        await createAdminOrder(payload);

      // Request telah berhasil.
      // Cegah pengiriman pesanan yang sama.

      submittedRef.current = true;
      setSubmitted(true);

      const code =
        isRecord(result) &&
        typeof result.code === "string"
          ? result.code
          : "";

      const backendId =
        isRecord(result) &&
        typeof result.id === "string"
          ? result.id
          : "";

      refreshAdminData();

      notify(
        code
          ? `Pesanan ${code} berhasil disimpan.`
          : "Pesanan berhasil disimpan ke backend."
      );

      if (code) {
        router.push(
          `/admin/validasi?id=${encodeURIComponent(code)}`
        );
      } else {
        // Jika backend hanya mengembalikan ID,
        // buka antrean validasi tanpa menebak kode.

        router.push("/admin/validasi");
      }

      if (!backendId) {
        setSubmitError(
          "Pesanan berhasil dikirim, tetapi ID tidak ditemukan pada respons. Periksa daftar pesanan sebelum membuat ulang."
        );
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Gagal menyimpan pesanan.";

      setSubmitError(
        `${message} Periksa daftar pesanan sebelum mencoba kembali untuk menghindari pesanan ganda.`
      );

      notify(message);
    } finally {
      setSubmitting(false);
      busyRef.current = false;
    }
  };

  // ========================================
  // TAMPILAN
  // ========================================

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-5"
    >
      <PageHeader
        title="Catat Pesanan & Resep"
        desc="Unggah foto resep atau isi ukuran lensa secara manual."
      >
        <button
          type="button"
          className={btn.ghost}
          onClick={resetForm}
          disabled={busy}
        >
          <Icon name="restart_alt" />
          Reset
        </button>

        <button
          type="submit"
          className={`${btn.primary} disabled:cursor-not-allowed disabled:opacity-50`}
          disabled={
            busy ||
            productsLoading ||
            !!productsError ||
            !reviewed
          }
        >
          <Icon name="save" />

          {submitted
            ? "Tersimpan"
            : submitting
              ? "Menyimpan..."
              : "Simpan Pesanan"}
        </button>
      </PageHeader>

      {!presetReady && (
        <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          {presetError || "Memuat data pelanggan dan pesanan sebelumnya..."}
          {presetError && <div className="mt-2 flex gap-2">
            <button type="button" className={btn.ghost} onClick={() => refreshAdminData()}>Coba Lagi</button>
            <button type="button" className={btn.ghost} onClick={() => router.replace("/admin/catat")}>Catat Pesanan Baru</button>
          </div>}
        </div>
      )}

      {/* ERROR PENYIMPANAN */}

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <b>Informasi Penyimpanan</b>

          <p className="mt-1">
            {submitError}
          </p>
        </div>
      )}

      {/* LOADING PENYIMPANAN */}

      {submitting && (
        <div
          role="status"
          className="rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-700"
        >
          Menyimpan pesanan ke database backend...
        </div>
      )}

      {/* LOADING PRODUK */}

      {productsLoading && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
          Memuat daftar frame dan lensa dari backend...
        </div>
      )}

      {/* ERROR PRODUK */}

      {productsError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <b>Gagal Memuat Produk</b>

          <p className="mt-1">
            {productsError}
          </p>

          <button
            type="button"
            className={`${btn.ghost} mt-3`}
            disabled={scanning || uploading || submitting || submitted}
            onClick={() =>
              setProductsRevision(
                (value) => value + 1
              )
            }
          >
            <Icon name="refresh" />
            Coba Lagi
          </button>
        </div>
      )}

      {/* JENIS PESANAN */}

      <Tabs
        value={form.type}
        onChange={(value) => {
          if (!busy) {
            set("type", value);
          }
        }}
        items={
          Object.entries(ORDER_TYPE) as [
            OrderType,
            string
          ][]
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-5">

        {/* ========================================
            FOTO RESEP
            ======================================== */}

        <section
          className={`${card} flex flex-col gap-3 xl:col-span-2`}
        >
          <h2 className="font-bold">
            Foto Resep
          </h2>

          <label
            className={`flex min-h-48 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 p-4 text-center text-sm ${
              busy
                ? "cursor-not-allowed opacity-70"
                : "cursor-pointer hover:bg-slate-50"
            }`}
            onDragOver={(e) =>
              e.preventDefault()
            }
            onDrop={(e) => {
              e.preventDefault();

              if (!busy) {
                upload(
                  e.dataTransfer.files[0]
                );
              }
            }}
          >
            {form.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.photo}
                alt="Foto resep"
                className="max-h-64 rounded-lg object-contain"
              />
            ) : (
              <>
                <Icon name="cloud_upload" />

                <span>
                  Tarik foto ke sini atau klik
                  untuk memilih
                </span>

                <span className="text-xs text-slate-400">
                  JPG atau PNG, maksimal 1,5 MB
                </span>
              </>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              hidden
              disabled={busy}
              onChange={(e) => {
                upload(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>

          {photoFile && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 p-2 text-xs">
              <span className="min-w-0 truncate text-slate-600">
                {photoFile.name}
              </span>

              <button
                type="button"
                onClick={removePhoto}
                disabled={busy}
                className="shrink-0 font-semibold text-red-600 hover:underline"
              >
                Hapus Foto
              </button>
            </div>
          )}

          <p className="text-xs leading-relaxed text-slate-500">
            Unggah foto resep pelanggan untuk
            membaca ukuran lensa secara otomatis
            menggunakan AI.
          </p>

          <button
            type="button"
            className={`${btn.lime} disabled:cursor-not-allowed disabled:opacity-50`}
            onClick={scan}
            disabled={busy || !photoFile}
          >
            <Icon name="auto_awesome" />

            {scanning
              ? "Membaca resep..."
              : uploading
                ? "Memuat foto..."
                : "Isi Data dari Foto"}
          </button>

          {/* LOADING OCR */}

          {scanning && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-[#072f2e]" />

                AI sedang membaca foto resep...
              </div>

              <p className="mt-1 text-xs">
                Mohon tunggu hingga proses
                pembacaan selesai.
              </p>
            </div>
          )}

          {/* ERROR OCR */}

          {ocrError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              <div className="flex items-center gap-2 font-semibold">
                <Icon name="error" />
                Pembacaan Gagal
              </div>

              <p className="mt-1">
                {ocrError}
              </p>

              <p className="mt-1 text-xs">
                Gunakan foto yang lebih jelas
                atau isi resep secara manual.
              </p>
            </div>
          )}

          {/* OCR BERHASIL */}

          {ocrSuccess && (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800"
            >
              <div className="flex items-center gap-2 font-semibold">
                <Icon name="check_circle" />
                Resep Berhasil Dibaca
              </div>

              <p className="mt-1 text-xs">
                Data ukuran lensa telah terisi
                otomatis. Cocokkan kembali
                dengan foto resep asli.
              </p>
            </div>
          )}

          {/* PERINGATAN OCR */}

          {ocrWarnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              <div className="flex items-center gap-2 font-semibold">
                <Icon name="warning" />
                Catatan Pembacaan AI
              </div>

              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                {ocrWarnings.map(
                  (warning, index) => (
                    <li key={index}>
                      {warning}
                    </li>
                  )
                )}
              </ul>
            </div>
          )}

          {/* INFORMASI FOTO */}

          <div className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
            Foto digunakan untuk pembacaan OCR
            dan pemeriksaan resep pada halaman ini.
            Penyimpanan foto ke riwayat pesanan
            belum didukung oleh API admin
            yang tersedia.
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-4 xl:col-span-3">

          {/* ========================================
              DATA PEMBELI
              ======================================== */}

          <section
            className={`${card} grid gap-3 sm:grid-cols-2`}
          >
            <h2 className="font-bold sm:col-span-2">
              Data Pembeli
            </h2>

            <Field label="Nama Pembeli">
              <input
                className={input}
                value={form.name}
                disabled={busy}
                required
                onChange={(e) =>
                  set("name", e.target.value)
                }
              />
            </Field>

            <Field label="No. WhatsApp">
              <input
                className={input}
                inputMode="tel"
                value={form.phone}
                disabled={busy}
                required
                onChange={(e) =>
                  set("phone", e.target.value)
                }
              />
            </Field>

            <Field label="Dokter / Klinik">
              <input
                className={input}
                value={form.doctor}
                disabled={busy}
                onChange={(e) =>
                  set("doctor", e.target.value)
                }
              />
            </Field>
          </section>

          {/* ========================================
              UKURAN LENSA
              ======================================== */}

          <section className={card}>
            <div className="mb-2 flex justify-between">
              <h2 className="font-bold">
                Ukuran Lensa
              </h2>

              <span className="text-sm">
                Total PD:{" "}

                <b>
                  {totalPD(form.rx)} mm
                </b>
              </span>
            </div>

            <fieldset
              disabled={busy}
              className="min-w-0"
            >
              <RxTable
                rx={form.rx}
                onChange={(rx: Rx) =>
                  set("rx", rx)
                }
              />
            </fieldset>

            {/* HASIL PEMERIKSAAN FORMAT */}

            {touched && (
              <ul
                className={`mt-3 rounded-xl p-3 text-sm ${
                  issues.length
                    ? "bg-amber-50 text-amber-800"
                    : "bg-green-50 text-green-800"
                }`}
              >
                {issues.length ? (
                  issues.map((issue, index) => (
                    <li key={index}>
                      • {issue}
                    </li>
                  ))
                ) : (
                  <li>
                    Tidak ada peringatan format.
                    Tetap periksa kesesuaian
                    dengan resep asli.
                  </li>
                )}
              </ul>
            )}

            {/* KONFIRMASI HASIL RESEP */}

            <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 p-3 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 size-4 accent-[var(--admin-dark,#072f2e)]"
                checked={reviewed}
                disabled={busy || !touched}
                onChange={(e) =>
                  setReviewed(
                    e.target.checked
                  )
                }
              />

              <span>
                Saya telah memeriksa ukuran
                lensa dan PD serta mencocokkannya
                dengan resep asli pelanggan.
              </span>
            </label>
          </section>

          {/* ========================================
              PRODUK
              ======================================== */}

          <section
            className={`${card} grid gap-3 sm:grid-cols-2`}
          >
            <h2 className="font-bold sm:col-span-2">
              Produk
            </h2>

            {form.type !== "lensa" && (
              <Field label="Model Frame">
                <select
                  className={input}
                  value={form.frameId}
                  required
                  disabled={
                    busy ||
                    productsLoading ||
                    !!productsError
                  }
                  onChange={(e) =>
                    set(
                      "frameId",
                      e.target.value
                    )
                  }
                >
                  <option value="">
                    Pilih Model Frame
                  </option>

                  {frames.map((frame) => (
                    <option
                      key={frame.id}
                      value={frame.id}
                    >
                      {frame.name} —{" "}
                      {rupiah(frame.price)}
                    </option>
                  ))}
                </select>
              </Field>
            )}

            <Field label="Jenis Lensa">
              <select
                className={input}
                value={form.lensId}
                required
                disabled={
                  busy ||
                  productsLoading ||
                  !!productsError
                }
                onChange={(e) =>
                  set(
                    "lensId",
                    e.target.value
                  )
                }
              >
                <option value="">
                  Pilih Jenis Lensa
                </option>

                {lenses.map((lens) => (
                  <option
                    key={lens.id}
                    value={lens.id}
                  >
                    {lens.name} —{" "}
                    {rupiah(lens.price)}
                  </option>
                ))}
              </select>
            </Field>

            {/* CATATAN */}

            <div className="sm:col-span-2">
              <Field label="Catatan">
                <textarea
                  className={input}
                  rows={2}
                  value={form.note}
                  disabled={busy}
                  onChange={(e) =>
                    set("note", e.target.value)
                  }
                />
              </Field>
            </div>

            {/* RINCIAN TAGIHAN */}

            <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
              <h3 className="mb-3 font-semibold">
                Rincian Tagihan
              </h3>

              {form.type === "frame-lensa" && (
                <div className="mb-2 flex justify-between text-sm">
                  <span>Harga Frame</span>

                  <span>
                    {rupiah(
                      selectedFrame?.price ?? 0
                    )}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-sm">
                <span>Harga Lensa</span>

                <span>
                  {rupiah(
                    selectedLens?.price ?? 0
                  )}
                </span>
              </div>

              <div className="my-3 border-t border-slate-200" />

              <div className="flex items-center justify-between text-lg">
                <span>
                  Estimasi Total Tagihan
                </span>

                <b className="tabular-nums text-[var(--admin-primary,#186764)]">
                  {rupiah(total)}
                </b>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Harga akhir pesanan ditentukan
                oleh backend saat penyimpanan.
              </p>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}