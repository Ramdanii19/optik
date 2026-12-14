import type { Frame } from "@/features/catalog/data/frames";

interface FramePage {
  items: Frame[];
  totalPages: number;
}

function asRecord(
  value: unknown
): Record<string, unknown> | null {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value)
  ) {
    return null;
  }

  return value as Record<string, unknown>;
}

// ========================================
// PARSE ASSET VIRTUAL TRY-ON
// ========================================

function parseTryOnAsset(
  value: unknown
): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const asset = value.trim();

  if (!asset) {
    return undefined;
  }

  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL
    ?.trim()
    .replace(/\/+$/, "");

  try {
    const url = apiBaseUrl
      ? new URL(asset, `${apiBaseUrl}/`)
      : new URL(asset);

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return undefined;
    }

    return url.href;
  } catch {
    return undefined;
  }
}

// ========================================
// PARSE GALERI
// ========================================

function parseGalleryImage(value: unknown) {
  const image = asRecord(value);

  if (
    !image ||
    typeof image.label !== "string" ||
    typeof image.src !== "string"
  ) {
    throw new Error(
      "Format galeri frame dari server tidak sesuai."
    );
  }

  return {
    label: image.label,
    src: image.src,
  };
}

// ========================================
// PARSE DATA FRAME
// ========================================

function parseFrame(value: unknown): Frame {
  const frame = asRecord(value);

  if (
    !frame ||
    typeof frame.id !== "string" ||
    typeof frame.name !== "string" ||
    typeof frame.description !== "string" ||
    typeof frame.category !== "string" ||
    typeof frame.material !== "string" ||
    !Array.isArray(frame.faceShapes) ||
    !frame.faceShapes.every(
      (shape) => typeof shape === "string"
    ) ||
    typeof frame.size !== "string" ||
    typeof frame.price !== "number" ||
    typeof frame.image !== "string" ||
    typeof frame.style !== "string" ||
    typeof frame.inStock !== "boolean"
  ) {
    throw new Error(
      "Format data frame dari server tidak sesuai."
    );
  }

  let gallery: Frame["gallery"];

  if (frame.gallery !== undefined) {
    if (!Array.isArray(frame.gallery)) {
      throw new Error(
        "Format galeri frame dari server tidak sesuai."
      );
    }

    gallery = frame.gallery.map(parseGalleryImage);
  }

  if (
    (frame.weight !== undefined &&
      typeof frame.weight !== "string") ||
    (frame.shape !== undefined &&
      typeof frame.shape !== "string") ||
    (frame.color !== undefined &&
      typeof frame.color !== "string")
  ) {
    throw new Error(
      "Format spesifikasi frame dari server tidak sesuai."
    );
  }

  // Asset Virtual Try-On bersifat opsional.
  // Katalog tetap berjalan jika asset belum tersedia.
  const tryOnAsset = parseTryOnAsset(
    frame.tryOnAsset
  );

  return {
    id: frame.id,
    name: frame.name,
    description: frame.description,
    category: frame.category,
    material: frame.material,
    faceShapes: frame.faceShapes,
    size: frame.size,
    price: frame.price,
    image: frame.image,
    style: frame.style,
    inStock: frame.inStock,

    ...(tryOnAsset && { tryOnAsset }),

    ...(typeof frame.weight === "string" && {
      weight: frame.weight,
    }),

    ...(typeof frame.shape === "string" && {
      shape: frame.shape,
    }),

    ...(typeof frame.color === "string" && {
      color: frame.color,
    }),

    ...(gallery && { gallery }),
  };
}

// ========================================
// FETCH KATALOG PER HALAMAN
// ========================================

async function fetchFramePage(
  apiBaseUrl: string,
  page: number,
  signal: AbortSignal
): Promise<FramePage> {
  let response: Response;

  try {
    response = await fetch(
      `${apiBaseUrl}/api/frames?page=${page}&limit=50`,
      {
        cache: "no-store",
        signal,
      }
    );
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke katalog. Periksa koneksi internet Anda lalu coba lagi."
      );
    }

    throw error;
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    throw new Error(
      response.ok
        ? "Respons katalog dari server tidak valid."
        : "Katalog sedang bermasalah. Coba beberapa saat lagi."
    );
  }

  if (!response.ok) {
    const body = asRecord(payload);
    const apiError = asRecord(body?.error);

    throw new Error(
      typeof apiError?.message === "string"
        ? apiError.message
        : "Katalog sedang bermasalah. Coba beberapa saat lagi."
    );
  }

  const body = asRecord(payload);
  const pagination = asRecord(body?.pagination);

  if (
    !body ||
    !Array.isArray(body.items) ||
    !pagination ||
    typeof pagination.totalPages !== "number" ||
    !Number.isInteger(pagination.totalPages) ||
    pagination.totalPages < 0
  ) {
    throw new Error(
      "Format respons katalog dari server tidak sesuai."
    );
  }

  return {
    items: body.items.map(parseFrame),
    totalPages: pagination.totalPages,
  };
}

// ========================================
// TIPE RESPONSE DETAIL FRAME
// ========================================

export interface FrameDetailResponse {
  frame: Frame;

  rating: {
    average: number | null;
    count: number;
  };

  similar: Frame[];
}

// ========================================
// FETCH DETAIL FRAME
// ========================================

export async function fetchFrameDetail(
  id: string,
  signal?: AbortSignal
): Promise<FrameDetailResponse> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL
    ?.trim()
    .replace(/\/+$/, "");

  if (!apiBaseUrl) {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_API_URL belum diatur."
    );
  }

  let response: Response;

  try {
    response = await fetch(
      `${apiBaseUrl}/api/frames/${encodeURIComponent(id)}`,
      {
        cache: "no-store",
        signal,
      }
    );
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke katalog. Periksa koneksi internet Anda lalu coba lagi."
      );
    }

    throw error;
  }

  let payload: unknown;

  try {
    payload = await response.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      throw error;
    }

    throw new Error(
      response.ok
        ? "Respons detail frame dari server tidak valid."
        : "Detail frame tidak dapat dimuat."
    );
  }

  if (!response.ok) {
    const body = asRecord(payload);
    const apiError = asRecord(body?.error);

    throw new Error(
      typeof apiError?.message === "string"
        ? apiError.message
        : response.status === 404
          ? "Frame tidak ditemukan."
          : "Detail frame tidak dapat dimuat."
    );
  }

  const body = asRecord(payload);
  const rating = asRecord(body?.rating);

  if (
    !body ||
    !rating ||
    (
      rating.average !== null &&
      typeof rating.average !== "number"
    ) ||
    typeof rating.count !== "number" ||
    !Array.isArray(body.similar)
  ) {
    throw new Error(
      "Format detail frame dari server tidak sesuai."
    );
  }

  return {
    frame: parseFrame(body),

    rating: {
      average: rating.average,
      count: rating.count,
    },

    similar: body.similar.map(parseFrame),
  };
}

// ========================================
// FETCH SELURUH KATALOG
// ========================================

export async function fetchFrames(
  signal: AbortSignal
): Promise<Frame[]> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL
    ?.trim()
    .replace(/\/+$/, "");

  if (!apiBaseUrl) {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_API_URL belum diatur."
    );
  }

  try {
    const baseUrl = new URL(apiBaseUrl);

    if (
      baseUrl.protocol !== "https:" &&
      baseUrl.protocol !== "http:"
    ) {
      throw new Error("Invalid API protocol");
    }
  } catch {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_API_URL tidak valid."
    );
  }

  const firstPage = await fetchFramePage(
    apiBaseUrl,
    1,
    signal
  );

  const frames = firstPage.items;

  for (
    let page = 2;
    page <= firstPage.totalPages;
    page += 1
  ) {
    const nextPage = await fetchFramePage(
      apiBaseUrl,
      page,
      signal
    );

    frames.push(...nextPage.items);
  }

  return frames;
}

// ========================================
// TIPE DATA TAMBAH DAN EDIT FRAME
// ========================================

export interface CreateFramePayload {
  id: string;
  name: string;
  description: string;
  category: string;
  material: string;
  faceShapes: string[];
  size: string;
  price: number;
  image: string;
  style: string;
  stock: number;
}

export type UpdateFramePayload = Partial<
  Omit<CreateFramePayload, "id">
>;

// ========================================
// REQUEST API KATALOG ADMIN
// ========================================

async function requestFrameMutation(
  path: string,
  method: "POST" | "PATCH",
  payload: CreateFramePayload | UpdateFramePayload,
  token: string
): Promise<void> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL
    ?.trim()
    .replace(/\/+$/, "");

  if (!apiBaseUrl) {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_API_URL belum diatur."
    );
  }

  if (!token.trim()) {
    throw new Error(
      "Sesi login berakhir. Silakan login kembali."
    );
  }

  let response: Response;

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Tidak dapat terhubung ke server."
    );
  }

  if (!response.ok) {
    const result: unknown = await response
      .json()
      .catch(() => null);

    const body = asRecord(result);
    const apiError = asRecord(body?.error);

    if (response.status === 401) {
      throw new Error(
        "Sesi login berakhir. Silakan login kembali."
      );
    }

    if (response.status === 403) {
      throw new Error(
        "Anda tidak memiliki akses untuk mengelola katalog."
      );
    }

    throw new Error(
      typeof apiError?.message === "string"
        ? apiError.message
        : typeof body?.message === "string"
          ? body.message
          : `Gagal menyimpan frame (${response.status}).`
    );
  }
}

// ========================================
// TAMBAH FRAME
// ========================================

export async function createFrame(
  payload: CreateFramePayload,
  token: string
): Promise<void> {
  await requestFrameMutation(
    "/api/frames",
    "POST",
    payload,
    token
  );
}

// ========================================
// EDIT FRAME
// ========================================

export async function updateFrame(
  id: string,
  payload: UpdateFramePayload,
  token: string
): Promise<void> {
  await requestFrameMutation(
    `/api/frames/${encodeURIComponent(id)}`,
    "PATCH",
    payload,
    token
  );
}