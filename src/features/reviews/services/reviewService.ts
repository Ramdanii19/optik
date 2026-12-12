import { getAuthToken } from "@/services/userService";

export interface ApiReview {
  id: string;
  name: string;
  initials: string;
  city: string;
  product: string;
  frameId: string | null;
  rating: number;
  quote: string;
  createdAt: string;
}

export interface ReviewDistributionItem {
  star: number;
  percent: number;
}

export interface ReviewSummary {
  average: number | null;
  count: number;
  distribution: ReviewDistributionItem[];
}

export interface ReviewPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ReviewsResponse {
  items: ApiReview[];
  summary: ReviewSummary;
  pagination: ReviewPagination;
}

export interface CreateReviewPayload {
  frameId?: string;
  product?: string;
  rating: number;
  quote: string;
  city?: string;
}

export class ReviewApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {}
  ) {
    super(message);
    this.name = "ReviewApiError";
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

function parseReview(value: unknown): ApiReview {
  const review = asRecord(value);
  if (
    !review ||
    typeof review.id !== "string" ||
    typeof review.name !== "string" ||
    typeof review.initials !== "string" ||
    typeof review.city !== "string" ||
    typeof review.product !== "string" ||
    (review.frameId !== null && typeof review.frameId !== "string") ||
    typeof review.rating !== "number" ||
    !Number.isFinite(review.rating) ||
    typeof review.quote !== "string" ||
    typeof review.createdAt !== "string"
  ) {
    throw new Error("Format ulasan dari server tidak sesuai.");
  }

  return {
    id: review.id,
    name: review.name,
    initials: review.initials,
    city: review.city,
    product: review.product,
    frameId: review.frameId,
    rating: review.rating,
    quote: review.quote,
    createdAt: review.createdAt,
  };
}

function parseDistributionItem(value: unknown): ReviewDistributionItem {
  const item = asRecord(value);
  if (
    !item ||
    typeof item.star !== "number" ||
    typeof item.percent !== "number"
  ) {
    throw new Error("Format distribusi rating dari server tidak sesuai.");
  }

  return { star: item.star, percent: item.percent };
}

function parseSummary(value: unknown): ReviewSummary {
  const summary = asRecord(value);
  if (
    !summary ||
    (summary.average !== null && typeof summary.average !== "number") ||
    typeof summary.count !== "number" ||
    !Array.isArray(summary.distribution)
  ) {
    throw new Error("Format ringkasan ulasan dari server tidak sesuai.");
  }

  return {
    average: summary.average,
    count: summary.count,
    distribution: summary.distribution.map(parseDistributionItem),
  };
}

function parsePagination(value: unknown): ReviewPagination {
  const pagination = asRecord(value);
  if (
    !pagination ||
    typeof pagination.page !== "number" ||
    typeof pagination.limit !== "number" ||
    typeof pagination.total !== "number" ||
    typeof pagination.totalPages !== "number"
  ) {
    throw new Error("Format paginasi ulasan dari server tidak sesuai.");
  }

  return {
    page: pagination.page,
    limit: pagination.limit,
    total: pagination.total,
    totalPages: pagination.totalPages,
  };
}

function parseReviewError(response: Response, payload: unknown): ReviewApiError {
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
      ? "Silakan masuk terlebih dahulu untuk mengirim ulasan."
      : response.status === 429
        ? "Terlalu banyak permintaan. Coba lagi nanti."
        : response.status >= 500
          ? "Layanan ulasan sedang bermasalah. Coba beberapa saat lagi."
          : "Ulasan tidak dapat diproses. Periksa kembali data Anda.";

  return new ReviewApiError(
    typeof error?.message === "string" ? error.message : defaultMessage,
    response.status,
    fieldErrors
  );
}

export async function fetchReviews({
  frameId,
  page = 1,
  limit = 10,
  signal,
}: {
  frameId?: string;
  page?: number;
  limit?: number;
  signal?: AbortSignal;
} = {}): Promise<ReviewsResponse> {
  const apiBaseUrl = getApiBaseUrl();
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (frameId) {
    params.set("frameId", frameId);
  }

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/reviews?${params.toString()}`, {
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke layanan ulasan. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    if (!response.ok) throw parseReviewError(response, null);
    throw new Error("Respons ulasan dari server tidak valid.");
  }

  if (!response.ok) {
    throw parseReviewError(response, payload);
  }

  const body = asRecord(payload);
  if (!body || !Array.isArray(body.items)) {
    throw new Error("Format respons ulasan dari server tidak sesuai.");
  }

  return {
    items: body.items.map(parseReview),
    summary: parseSummary(body.summary),
    pagination: parsePagination(body.pagination),
  };
}

export async function fetchAllReviews({
  frameId,
  signal,
}: {
  frameId?: string;
  signal?: AbortSignal;
} = {}): Promise<ReviewsResponse> {
  const firstPage = await fetchReviews({ frameId, page: 1, limit: 50, signal });
  const items = [...firstPage.items];

  for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
    const nextPage = await fetchReviews({ frameId, page, limit: 50, signal });
    items.push(...nextPage.items);
  }

  return {
    items,
    summary: firstPage.summary,
    pagination: firstPage.pagination,
  };
}

export async function createReview(
  payload: CreateReviewPayload
): Promise<ApiReview> {
  const token = getAuthToken();
  if (!token) {
    throw new ReviewApiError(
      "Silakan masuk terlebih dahulu untuk mengirim ulasan.",
      401
    );
  }

  const apiBaseUrl = getApiBaseUrl();

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/reviews`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke layanan ulasan. Periksa koneksi internet Anda lalu coba lagi."
      );
    }
    throw error;
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    if (!response.ok) throw parseReviewError(response, null);
    throw new Error("Respons ulasan dari server tidak valid.");
  }

  if (!response.ok) {
    throw parseReviewError(response, body);
  }

  return parseReview(body);
}
