import { getAuthToken } from "@/services/userService";

export interface SavedFrameItem {
  id: string;
  name: string;
  description: string;
  material: string;
  size: string;
  price: number;
  image: string;
}

export interface SavedFramesResponse {
  items: SavedFrameItem[];
  count: number;
  totalPrice: number;
  added?: boolean;
}

function getApiBaseUrl(): string {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }
  return apiBaseUrl;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function getErrorMessage(payload: unknown, fallback: string): string {
  const body = asRecord(payload);
  const error = asRecord(body?.error);
  if (typeof error?.message === "string" && error.message) {
    return error.message;
  }
  return fallback;
}

function parseSavedFrameItems(value: unknown): SavedFrameItem[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is SavedFrameItem => {
    const r = asRecord(item);
    return Boolean(
      r &&
        typeof r.id === "string" &&
        typeof r.name === "string" &&
        typeof r.price === "number" &&
        typeof r.image === "string"
    );
  });
}

export async function requestSavedFrames(
  endpoint: "/api/cart" | "/api/favorites",
  pathSuffix = "",
  options: RequestInit = {}
): Promise<SavedFramesResponse> {
  const token = getAuthToken();
  if (!token) {
    throw new Error("Silakan masuk terlebih dahulu.");
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(`${getApiBaseUrl()}${endpoint}${pathSuffix}`, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("Tidak dapat terhubung ke server. Periksa koneksi Anda.");
    }
    throw error;
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {}

  if (!response.ok) {
    throw new Error(
      getErrorMessage(payload, "Gagal memproses data. Silakan coba lagi.")
    );
  }

  const body = asRecord(payload);
  const items = parseSavedFrameItems(body?.items);
  return {
    items,
    count: typeof body?.count === "number" ? body.count : items.length,
    totalPrice:
      typeof body?.totalPrice === "number"
        ? body.totalPrice
        : items.reduce((sum, item) => sum + item.price, 0),
    added: typeof body?.added === "boolean" ? body.added : undefined,
  };
}
