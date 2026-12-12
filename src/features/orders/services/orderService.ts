import { getAuthToken } from "@/services/userService";
import type { PrescriptionValues } from "@/features/lens/components/PrescriptionTable";

export interface PrescriptionPayload {
  sph: number | null;
  cyl: number | null;
  axis: number | null;
  add: number | null;
}

export interface CreateOrderPayload {
  type: "LENS_ONLY" | "FRAME_LENS";
  frameId?: string;
  lensId: string;
  prescription: {
    od: PrescriptionPayload;
    os: PrescriptionPayload;
  };
  prescriptionSource: "MANUAL" | "OCR";
  prescriptionWarnings: string[];
  pd: {
    right: number | null;
    left: number | null;
    total: number | null;
  };
  frameWidth?: number | null;
  bridgeWidth?: number | null;
  frameHeight?: number | null;
  frameType?: "full_rim" | "semi_rimless" | "rimless" | null;
  notes?: string;
  consent: true;
}

export interface CreatedOrder {
  id: string;
  code: string;
  status: string;
  price: {
    frame: number;
    lens: number;
    shipping: number;
    total: number;
  };
}

export class OrderApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = "OrderApiError";
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function toPower(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!normalized || normalized === "—" || normalized === "-") return null;
  if (/^(pl|plano)$/i.test(normalized)) return 0;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    throw new Error("Periksa kembali nilai resep. Semua angka harus valid.");
  }
  return parsed;
}

export function toOptionalNumber(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!normalized) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) {
    throw new Error("Periksa kembali semua angka yang dimasukkan.");
  }
  return parsed;
}

export function toFrameType(
  value: string
): CreateOrderPayload["frameType"] {
  switch (value) {
    case "Full Rim":
      return "full_rim";
    case "Semi-Rimless":
      return "semi_rimless";
    case "Rimless":
      return "rimless";
    default:
      return null;
  }
}

export function toPrescriptionPayload(
  prescription: PrescriptionValues
): CreateOrderPayload["prescription"] {
  return {
    od: {
      sph: toPower(prescription.od.sph),
      cyl: toPower(prescription.od.cyl),
      axis: toPower(prescription.od.axis),
      add: toPower(prescription.od.add),
    },
    os: {
      sph: toPower(prescription.os.sph),
      cyl: toPower(prescription.os.cyl),
      axis: toPower(prescription.os.axis),
      add: toPower(prescription.os.add),
    },
  };
}

function parseApiError(response: Response, payload: unknown): OrderApiError {
  const body = asRecord(payload);
  const error = asRecord(body?.error);
  const details = asRecord(error?.details);
  const fieldErrors: Record<string, string> = {};

  if (Array.isArray(details?.fields)) {
    for (const value of details.fields) {
      const field = asRecord(value);
      if (
        field &&
        typeof field.field === "string" &&
        typeof field.message === "string"
      ) {
        fieldErrors[field.field] = field.message;
      }
    }
  }

  const defaultMessage =
    response.status === 401
      ? "Silakan masuk untuk membuat pesanan."
      : response.status === 429
        ? "Terlalu banyak permintaan. Coba lagi nanti."
        : response.status >= 500
          ? "Layanan pesanan sedang bermasalah. Coba beberapa saat lagi."
          : "Pesanan tidak dapat dibuat. Periksa kembali data Anda.";

  return new OrderApiError(
    typeof error?.message === "string" ? error.message : defaultMessage,
    response.status,
    fieldErrors
  );
}

export async function createOrder(
  order: CreateOrderPayload
): Promise<CreatedOrder> {
  const token = getAuthToken();
  if (!token) {
    throw new OrderApiError("Silakan masuk untuk membuat pesanan.", 401);
  }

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

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/orders`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(order),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server pesanan. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    if (!response.ok) throw parseApiError(response, null);
    throw new Error("Respons pesanan dari server tidak valid.");
  }

  if (!response.ok) throw parseApiError(response, payload);

  const body = asRecord(payload);
  const price = asRecord(body?.price);
  if (
    typeof body?.id !== "string" ||
    typeof body.code !== "string" ||
    typeof body.status !== "string" ||
    !price ||
    typeof price.frame !== "number" ||
    typeof price.lens !== "number" ||
    typeof price.shipping !== "number" ||
    typeof price.total !== "number"
  ) {
    throw new Error("Format pesanan dari server tidak sesuai.");
  }

  return {
    id: body.id,
    code: body.code,
    status: body.status,
    price: {
      frame: price.frame,
      lens: price.lens,
      shipping: price.shipping,
      total: price.total,
    },
  };
}
