import { getAuthToken } from "@/services/userService";
import type { PrescriptionValues } from "@/features/lens/components/PrescriptionTable";

export const ORDER_STATUS_VALUES = [
  "PENDING_PAYMENT",
  "PRESCRIPTION_REVIEW",
  "PROCESSING",
  "SHIPPED",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUS_VALUES)[number];

export interface OrderStatusMeta {
  value: OrderStatus;
  label: string;
  description: string;
  badgeClass: string;
  dotClass: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  PENDING_PAYMENT: {
    value: "PENDING_PAYMENT",
    label: "Menunggu Pembayaran",
    description: "Selesaikan pembayaran QRIS simulasi agar pesanan segera diproses.",
    badgeClass: "border-amber-200 bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  PRESCRIPTION_REVIEW: {
    value: "PRESCRIPTION_REVIEW",
    label: "Verifikasi Resep",
    description: "Pesanan sudah dibayar dan sedang ditinjau oleh optisien kami.",
    badgeClass: "border-sky-200 bg-sky-50 text-sky-800",
    dotClass: "bg-sky-500",
  },
  PROCESSING: {
    value: "PROCESSING",
    label: "Diproses Optik",
    description: "Lensa dan frame sedang dirakit serta dikalibrasi di lab optik.",
    badgeClass: "border-teal-200 bg-teal-50 text-teal-800",
    dotClass: "bg-teal-600",
  },
  SHIPPED: {
    value: "SHIPPED",
    label: "Dikirim",
    description: "Pesanan Anda sedang dalam perjalanan menuju alamat tujuan.",
    badgeClass: "border-indigo-200 bg-indigo-50 text-indigo-800",
    dotClass: "bg-indigo-500",
  },
  COMPLETED: {
    value: "COMPLETED",
    label: "Selesai",
    description: "Pesanan telah selesai diterima oleh pelanggan.",
    badgeClass: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClass: "bg-emerald-500",
  },
  CANCELLED: {
    value: "CANCELLED",
    label: "Dibatalkan",
    description: "Pesanan telah dibatalkan.",
    badgeClass: "border-rose-200 bg-rose-50 text-rose-800",
    dotClass: "bg-rose-500",
  },
};

export interface PrescriptionPayload {
  sph: number | null;
  cyl: number | null;
  axis: number | null;
  add: number | null;
}

export type CreateOrderPayload =
  | {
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
  | {
      type: "FRAME_ONLY";
      frameId: string;
      notes?: string;
    };

export interface CreatedOrder {
  id: string;
  code: string;
  status: OrderStatus;
  price: {
    frame: number;
    lens: number;
    shipping: number;
    total: number;
  };
}

export interface OrderRecord extends CreatedOrder {
  type: "LENS_ONLY" | "FRAME_LENS" | "FRAME_ONLY";
  createdAt: string;
  frame: {
    id: string;
    name: string;
    image: string;
    size: string;
  } | null;
  lens: {
    id: string;
    name: string;
  } | null;
  prescription: {
    od: PrescriptionPayload;
    os: PrescriptionPayload;
  } | null;
  prescriptionSource: "MANUAL" | "OCR";
  prescriptionWarnings: string[];
  pd: {
    right: number | null;
    left: number | null;
    total: number | null;
  };
  frameSize: {
    width: number | null;
    bridge: number | null;
    height: number | null;
    type: "full_rim" | "semi_rimless" | "rimless" | null;
    lensDiameter: number | null;
  };
  notes: string | null;
  paidAt: string | null;
}

export interface OrderPaymentInfo {
  orderId: string;
  code: string;
  method: "QRIS" | string;
  simulated: boolean;
  amount: number;
  status: "UNPAID" | "PAID" | "CANCELLED" | string;
  qrString: string;
  paidAt: string | null;
}

export class OrderApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {},
    readonly code?: string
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

function getApiBaseUrl(): string {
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

  return apiBaseUrl;
}

function requireToken(message = "Silakan masuk terlebih dahulu."): string {
  const token = getAuthToken();
  if (!token) {
    throw new OrderApiError(message, 401);
  }
  return token;
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    typeof value === "string" &&
    (ORDER_STATUS_VALUES as readonly string[]).includes(value)
  );
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

function parseEye(value: unknown): PrescriptionPayload {
  const eye = asRecord(value);
  if (
    !eye ||
    !isNullableNumber(eye.sph) ||
    !isNullableNumber(eye.cyl) ||
    !isNullableNumber(eye.axis) ||
    !isNullableNumber(eye.add)
  ) {
    throw new Error("Format resep pesanan dari server tidak sesuai.");
  }
  return {
    sph: eye.sph,
    cyl: eye.cyl,
    axis: eye.axis,
    add: eye.add,
  };
}

export function parseOrder(value: unknown): OrderRecord {
  const body = asRecord(value);
  const price = asRecord(body?.price);
  const lens = asRecord(body?.lens);
  const prescription = asRecord(body?.prescription);
  const pd = asRecord(body?.pd);
  const frameSize = asRecord(body?.frameSize);

  if (
    !body ||
    typeof body.id !== "string" ||
    typeof body.code !== "string" ||
    (body.type !== "LENS_ONLY" &&
      body.type !== "FRAME_LENS" &&
      body.type !== "FRAME_ONLY") ||
    !isOrderStatus(body.status) ||
    typeof body.createdAt !== "string" ||
    (body.prescriptionSource !== "MANUAL" && body.prescriptionSource !== "OCR") ||
    !Array.isArray(body.prescriptionWarnings) ||
    !body.prescriptionWarnings.every((item) => typeof item === "string") ||
    !pd ||
    !isNullableNumber(pd.right) ||
    !isNullableNumber(pd.left) ||
    !isNullableNumber(pd.total) ||
    !frameSize ||
    !isNullableNumber(frameSize.width) ||
    !isNullableNumber(frameSize.bridge) ||
    !isNullableNumber(frameSize.height) ||
    !isNullableNumber(frameSize.lensDiameter) ||
    (body.notes !== null && typeof body.notes !== "string") ||
    !price ||
    typeof price.frame !== "number" ||
    typeof price.lens !== "number" ||
    typeof price.shipping !== "number" ||
    typeof price.total !== "number" ||
    (body.paidAt !== null && typeof body.paidAt !== "string")
  ) {
    throw new Error("Format pesanan dari server tidak sesuai.");
  }

  let parsedLens: OrderRecord["lens"] = null;
  if (body.lens !== null) {
    if (
      !lens ||
      typeof lens.id !== "string" ||
      typeof lens.name !== "string"
    ) {
      throw new Error("Format lensa pesanan dari server tidak sesuai.");
    }
    parsedLens = { id: lens.id, name: lens.name };
  } else if (body.type !== "FRAME_ONLY") {
    throw new Error("Format pesanan dari server tidak sesuai.");
  }

  let parsedPrescription: OrderRecord["prescription"] = null;
  if (body.prescription !== null) {
    if (!prescription) {
      throw new Error("Format resep pesanan dari server tidak sesuai.");
    }
    parsedPrescription = {
      od: parseEye(prescription.od),
      os: parseEye(prescription.os),
    };
  } else if (body.type !== "FRAME_ONLY") {
    throw new Error("Format pesanan dari server tidak sesuai.");
  }

  let frame: OrderRecord["frame"] = null;
  if (body.frame !== null) {
    const f = asRecord(body.frame);
    if (
      !f ||
      typeof f.id !== "string" ||
      typeof f.name !== "string" ||
      typeof f.image !== "string" ||
      typeof f.size !== "string"
    ) {
      throw new Error("Format frame pesanan dari server tidak sesuai.");
    }
    frame = { id: f.id, name: f.name, image: f.image, size: f.size };
  }

  const frameType =
    frameSize.type === "full_rim" ||
    frameSize.type === "semi_rimless" ||
    frameSize.type === "rimless"
      ? frameSize.type
      : null;

  return {
    id: body.id,
    code: body.code,
    type: body.type,
    status: body.status,
    createdAt: body.createdAt,
    frame,
    lens: parsedLens,
    prescription: parsedPrescription,
    prescriptionSource: body.prescriptionSource,
    prescriptionWarnings: body.prescriptionWarnings,
    pd: {
      right: pd.right,
      left: pd.left,
      total: pd.total,
    },
    frameSize: {
      width: frameSize.width,
      bridge: frameSize.bridge,
      height: frameSize.height,
      type: frameType,
      lensDiameter: frameSize.lensDiameter,
    },
    notes: body.notes,
    price: {
      frame: price.frame,
      lens: price.lens,
      shipping: price.shipping,
      total: price.total,
    },
    paidAt: body.paidAt,
  };
}

function parsePaymentInfo(value: unknown): OrderPaymentInfo {
  const payment = asRecord(value);
  if (
    !payment ||
    typeof payment.orderId !== "string" ||
    typeof payment.code !== "string" ||
    typeof payment.method !== "string" ||
    typeof payment.simulated !== "boolean" ||
    typeof payment.amount !== "number" ||
    typeof payment.status !== "string" ||
    typeof payment.qrString !== "string" ||
    (payment.paidAt !== null && typeof payment.paidAt !== "string")
  ) {
    throw new Error("Format info pembayaran dari server tidak sesuai.");
  }

  return {
    orderId: payment.orderId,
    code: payment.code,
    method: payment.method,
    simulated: payment.simulated,
    amount: payment.amount,
    status: payment.status,
    qrString: payment.qrString,
    paidAt: payment.paidAt,
  };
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
): OrderRecord["frameSize"]["type"] {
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
): { od: PrescriptionPayload; os: PrescriptionPayload } {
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
  const code = typeof error?.code === "string" ? error.code : undefined;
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
      ? "Sesi login telah berakhir. Silakan masuk kembali."
      : response.status === 404
        ? "Pesanan tidak ditemukan."
        : response.status === 409
          ? "Status pesanan tidak memungkinkan aksi ini."
          : response.status === 429
            ? "Terlalu banyak permintaan. Coba lagi nanti."
            : response.status >= 500
              ? "Layanan pesanan sedang bermasalah. Coba beberapa saat lagi."
              : "Permintaan pesanan tidak dapat diproses. Periksa kembali data Anda.";

  return new OrderApiError(
    typeof error?.message === "string" ? error.message : defaultMessage,
    response.status,
    fieldErrors,
    code
  );
}

async function requestOrderApi(
  path: string,
  init: RequestInit = {},
  authPrompt?: string
): Promise<unknown> {
  const token = requireToken(authPrompt);
  const apiBaseUrl = getApiBaseUrl();

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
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
  return payload;
}

export async function createOrder(
  order: CreateOrderPayload
): Promise<CreatedOrder> {
  const payload = await requestOrderApi(
    "/api/orders",
    {
      method: "POST",
      body: JSON.stringify(order),
    },
    "Silakan masuk untuk membuat pesanan."
  );

  const parsed = parseOrder(payload);
  return {
    id: parsed.id,
    code: parsed.code,
    status: parsed.status,
    price: parsed.price,
  };
}

export async function fetchOrders(signal?: AbortSignal): Promise<OrderRecord[]> {
  const payload = await requestOrderApi(
    "/api/orders",
    { method: "GET", signal },
    "Silakan masuk untuk melihat riwayat pesanan."
  );

  const body = asRecord(payload);
  if (!body || !Array.isArray(body.items)) {
    throw new Error("Format daftar pesanan dari server tidak sesuai.");
  }

  return body.items.map(parseOrder);
}

export async function fetchOrderDetail(
  idOrCode: string,
  signal?: AbortSignal
): Promise<OrderRecord> {
  const payload = await requestOrderApi(
    `/api/orders/${encodeURIComponent(idOrCode)}`,
    { method: "GET", signal },
    "Silakan masuk untuk melihat detail pesanan."
  );
  return parseOrder(payload);
}

export async function fetchOrderPayment(
  idOrCode: string,
  signal?: AbortSignal
): Promise<OrderPaymentInfo> {
  const payload = await requestOrderApi(
    `/api/orders/${encodeURIComponent(idOrCode)}/payment`,
    { method: "GET", signal },
    "Silakan masuk untuk melihat info pembayaran."
  );
  return parsePaymentInfo(payload);
}

export async function payOrder(idOrCode: string): Promise<OrderRecord> {
  const payload = await requestOrderApi(
    `/api/orders/${encodeURIComponent(idOrCode)}/pay`,
    { method: "POST" },
    "Silakan masuk untuk menyelesaikan pembayaran."
  );
  return parseOrder(payload);
}

export async function cancelOrder(idOrCode: string): Promise<OrderRecord> {
  const payload = await requestOrderApi(
    `/api/orders/${encodeURIComponent(idOrCode)}/cancel`,
    { method: "POST" },
    "Silakan masuk untuk membatalkan pesanan."
  );
  return parseOrder(payload);
}
