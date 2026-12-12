import {
  getAuthToken,
  getCurrentUser,
} from "@/services/userService";

import type {
  OrderStatus as BackendOrderStatus,
} from "@/features/orders/services/orderService";

import type {
  LabProgress,
  BackendAdminStage,
} from "../types/admin";

// STATUS KHUSUS ADMIN
export type AdminStage = BackendAdminStage;

// ERROR API
export class AdminApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = "AdminApiError";
  }
}

// REQUEST UTAMA ADMIN
async function adminRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<unknown> {
  const apiBaseUrl =
    process.env.NEXT_PUBLIC_API_URL
      ?.trim()
      .replace(/\/+$/, "");

  if (!apiBaseUrl) {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_API_URL belum diatur."
    );
  }

  const token = getAuthToken();
  const user = getCurrentUser();

  if (!token) {
    throw new AdminApiError(
      "Silakan login kembali.",
      401
    );
  }

  if (user?.role !== "admin") {
    throw new AdminApiError(
      "Anda tidak memiliki akses admin.",
      403
    );
  }

  const headers = new Headers(options.headers);

  headers.set(
    "Authorization",
    `Bearer ${token}`
  );

  headers.set("Accept", "application/json");

  if (
    options.body &&
    !(options.body instanceof FormData)
  ) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  let response: Response;

  try {
    response = await fetch(
      `${apiBaseUrl}${endpoint}`,
      {
        ...options,
        headers,
        cache: "no-store",
      }
    );
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke backend Optik ABC."
      );
    }

    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  const payload = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      throw new AdminApiError(
        "Sesi login berakhir. Silakan masuk kembali.",
        401
      );
    }

    if (response.status === 403) {
      throw new AdminApiError(
        "Anda tidak memiliki izin untuk mengakses data ini.",
        403
      );
    }

    const message =
      typeof payload?.error?.message === "string"
        ? payload.error.message
        : typeof payload?.message === "string"
          ? payload.message
          : "Permintaan ke backend gagal.";

    throw new AdminApiError(
      message,
      response.status
    );
  }

  if (payload === null) {
    throw new Error(
      "Respons backend tidak valid."
    );
  }

  return payload;
}

// ========================================
// DASHBOARD ADMIN
// ========================================

export function fetchAdminSummary(
  signal?: AbortSignal
) {
  return adminRequest(
    "/api/admin/summary?chart=7d",
    {
      method: "GET",
      signal,
    }
  );
}

// ========================================
// PESANAN ADMIN
// ========================================

export interface AdminOrderQuery {
  stage?: AdminStage;
  page?: number;
  limit?: number;
}

export function fetchAdminOrders(
  signal?: AbortSignal,
  query: AdminOrderQuery = {}
) {
  const params = new URLSearchParams();

  params.set(
    "page",
    String(query.page ?? 1)
  );

  params.set(
    "limit",
    String(query.limit ?? 20)
  );

  if (query.stage) {
    params.set("stage", query.stage);
  }

  return adminRequest(
    `/api/admin/orders?${params.toString()}`,
    {
      method: "GET",
      signal,
    }
  );
}

// DETAIL PESANAN ADMIN
export function fetchAdminOrderDetail(
  orderId: string,
  signal?: AbortSignal
) {
  return adminRequest(
    `/api/admin/orders/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      signal,
    }
  );
}

// ========================================
// CATAT PESANAN TOKO
// ========================================

export interface AdminPrescriptionEye {
  sph: string;
  cyl: string;
  axis: string;
  add: string;
}

export interface CreateAdminOrderPayload {
  type: "FRAME_LENS" | "LENS_ONLY";

  frameId?: string;
  lensId: string;

  customer: {
    name: string;
    phone: string;
  };

  prescription: {
    od: AdminPrescriptionEye;
    os: AdminPrescriptionEye;
  };

  pd: {
    right?: number;
    left?: number;
    total?: number;
  };

  doctor?: string;
  note?: string;
}

export function createAdminOrder(
  data: CreateAdminOrderPayload
) {
  return adminRequest(
    "/api/admin/orders",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

// ========================================
// VALIDASI DAN STATUS PENGERJAAN
// ========================================

export function updateAdminOrderStage(
  orderId: string,
  stage: AdminStage,
  note?: string
) {
  return adminRequest(
    `/api/admin/orders/${encodeURIComponent(orderId)}/stage`,
    {
      method: "PATCH",
      body: JSON.stringify({
        stage,
        ...(note !== undefined
          ? { note }
          : {}),
      }),
    }
  );
}

// STATUS PESANAN UMUM
// Dipertahankan untuk kompatibilitas.
export function updateAdminOrderStatus(
  orderId: string,
  status: BackendOrderStatus
) {
  return adminRequest(
    `/api/orders/${encodeURIComponent(orderId)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }
  );
}

// ========================================
// LABORATORIUM
// ========================================

export function updateAdminOrderLab(
  orderId: string,
  lab: LabProgress
) {
  return adminRequest(
    `/api/admin/orders/${encodeURIComponent(orderId)}/lab`,
    {
      method: "PATCH",
      body: JSON.stringify({
        table: lab.table,
        step: lab.step,
        qc: lab.qc,
      }),
    }
  );
}

// ========================================
// PELANGGAN
// ========================================

export function fetchAdminCustomers(
  signal?: AbortSignal,
  search = ""
) {
  const params = new URLSearchParams();

  if (search.trim()) {
    params.set("q", search.trim());
  }

  const query = params.toString();

  return adminRequest(
    `/api/admin/customers${query ? `?${query}` : ""}`,
    {
      method: "GET",
      signal,
    }
  );
}

export interface CreateAdminCustomerPayload {
  name: string;
  phone: string;
}

export function createAdminCustomer(
  data: CreateAdminCustomerPayload
) {
  return adminRequest(
    "/api/admin/customers",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}