import type { PrescriptionValues } from "@/features/lens/components/PrescriptionTable";

export interface PrescriptionOcrResult {
  isPrescription: boolean;
  form: PrescriptionValues;
  pd: {
    right: number | null;
    left: number | null;
    total: number | null;
  };
  warnings: Array<{
    code: string;
    field: string | null;
    message: string;
  }>;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function parseEyeForm(value: unknown): PrescriptionValues["od"] {
  const eye = asRecord(value);
  if (
    !eye ||
    typeof eye.sph !== "string" ||
    typeof eye.cyl !== "string" ||
    typeof eye.axis !== "string" ||
    typeof eye.add !== "string"
  ) {
    throw new Error("Format hasil resep OCR dari server tidak sesuai.");
  }
  return {
    sph: eye.sph,
    cyl: eye.cyl,
    axis: eye.axis,
    add: eye.add,
  };
}

function parseWarning(
  value: unknown
): PrescriptionOcrResult["warnings"][number] {
  const warning = asRecord(value);
  if (
    !warning ||
    typeof warning.code !== "string" ||
    (warning.field !== null && typeof warning.field !== "string") ||
    typeof warning.message !== "string"
  ) {
    throw new Error("Format peringatan OCR dari server tidak sesuai.");
  }
  return {
    code: warning.code,
    field: warning.field,
    message: warning.message,
  };
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

export async function readPrescription(
  file: File,
  signal?: AbortSignal
): Promise<PrescriptionOcrResult> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  try {
    const baseUrl = new URL(apiBaseUrl);
    if (baseUrl.protocol !== "https:" && baseUrl.protocol !== "http:") {
      throw new Error("Invalid API protocol");
    }
  } catch {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL tidak valid.");
  }

  const formData = new FormData();
  formData.append("image", file);

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/prescriptions/ocr`, {
      method: "POST",
      body: formData,
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke layanan OCR. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new Error(
      response.ok
        ? "Respons OCR dari server tidak valid."
        : "Foto resep tidak dapat diproses. Coba unggah gambar lain."
    );
  }

  const body = asRecord(payload);
  if (!response.ok) {
    const apiError = asRecord(body?.error);
    throw new Error(
      typeof apiError?.message === "string"
        ? apiError.message
        : "Foto resep tidak dapat diproses. Coba lagi."
    );
  }

  const form = asRecord(body?.form);
  const od = parseEyeForm(form?.od);
  const os = parseEyeForm(form?.os);
  const pd = asRecord(body?.pd);
  if (
    typeof body?.isPrescription !== "boolean" ||
    !pd ||
    !isNullableNumber(pd.right) ||
    !isNullableNumber(pd.left) ||
    !isNullableNumber(pd.total) ||
    !Array.isArray(body.warnings)
  ) {
    throw new Error("Format hasil OCR dari server tidak sesuai.");
  }

  const warnings = body.warnings.map(parseWarning);

  return {
    isPrescription: body.isPrescription,
    form: { od, os },
    pd: {
      right: pd.right,
      left: pd.left,
      total: pd.total,
    },
    warnings,
  };
}
