
import type { Frame } from "@/features/catalog/data/frames";

// ========================================
// TIPE DATA
// ========================================

interface FramePage {
  items: Frame[];
  totalPages: number;
}

export interface AdminFrame extends Frame {
  stock?: number;
  isActive?: boolean;
}

export interface FrameDetailResponse {
  frame: Frame;
  rating: {
    average: number | null;
    count: number;
  };
  similar: Frame[];
}

export interface CreateFramePayload {
  id?: string;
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
  weight?: string;
  shape?: string;
  color?: string;
  tryOnAsset?: string | null;
  isActive?: boolean;
}

export type UpdateFramePayload = Partial<
  Omit<CreateFramePayload, "id">
>;

export interface UploadedFrameImage {
  id: string;
  mimeType: string;
  size: number;
  url: string;
}

// ========================================
// HELPER
// ========================================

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

function getApiBaseUrl(): string {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL
    ?.trim()
    .replace(/\/+$/, "");

  if (!apiBaseUrl) {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_API_URL belum diatur."
    );
  }

  try {
    const url = new URL(apiBaseUrl);

    if (
      url.protocol !== "http:" &&
      url.protocol !== "https:"
    ) {
      throw new Error("Invalid protocol");
    }

    return apiBaseUrl;
  } catch {
    throw new Error(
      "Konfigurasi NEXT_PUBLIC_API_URL tidak valid."
    );
  }
}

// ========================================
// PARSE URL ASSET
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

  try {
    const url = new URL(
      asset,
      `${getApiBaseUrl()}/`
    );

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
// PARSE FRAME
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
    typeof frame.style !== "string"
  ) {
    throw new Error(
      "Format data frame dari server tidak sesuai."
    );
  }

  const inStock =
    typeof frame.inStock === "boolean"
      ? frame.inStock
      : typeof frame.stock === "number"
        ? frame.stock > 0
        : undefined;

  if (inStock === undefined) {
    throw new Error(
      "Informasi stok frame tidak tersedia."
    );
  }

  let gallery: Frame["gallery"];

  if (
    frame.gallery !== undefined &&
    frame.gallery !== null
  ) {
    if (!Array.isArray(frame.gallery)) {
      throw new Error(
        "Format galeri frame dari server tidak sesuai."
      );
    }

    gallery = frame.gallery.map(parseGalleryImage);
  }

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
    inStock,

    ...(tryOnAsset && {
      tryOnAsset,
    }),

    ...(typeof frame.weight === "string" && {
      weight: frame.weight,
    }),

    ...(typeof frame.shape === "string" && {
      shape: frame.shape,
    }),

    ...(typeof frame.color === "string" && {
      color: frame.color,
    }),

    ...(gallery && {
      gallery,
    }),
  };
}

// ========================================
// PARSE FRAME ADMIN
// ========================================

function parseAdminFrame(
  value: unknown
): AdminFrame {
  const frame = parseFrame(value);
  const raw = asRecord(value);

  return {
    ...frame,

    ...(typeof raw?.stock === "number" && {
      stock: raw.stock,
    }),

    ...(typeof raw?.isActive === "boolean" && {
      isActive: raw.isActive,
    }),
  };
}

// ========================================
// ERROR HANDLER
// ========================================

function getErrorMessage(
  payload: unknown,
  status: number,
  fallback: string
): string {
  const body = asRecord(payload);
  const apiError = asRecord(body?.error);

  if (status === 401) {
    return "Sesi login berakhir. Silakan login kembali.";
  }

  if (status === 403) {
    return "Anda tidak memiliki akses untuk melakukan tindakan ini.";
  }

  if (typeof apiError?.message === "string") {
    return apiError.message;
  }

  if (typeof body?.message === "string") {
    return body.message;
  }

  if (status === 404) {
    return "Data atau endpoint API tidak ditemukan.";
  }

  if (status === 413) {
    return "Ukuran file terlalu besar.";
  }

  if (status === 415) {
    return "Format file tidak didukung.";
  }

  return `${fallback} (${status}).`;
}

// ========================================
// REQUEST API
// ========================================

async function requestApi(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<unknown> {
  const apiBaseUrl = getApiBaseUrl();

  const headers = new Headers(options.headers);

  if (token !== undefined) {
    if (!token.trim()) {
      throw new Error(
        "Sesi login berakhir. Silakan login kembali."
      );
    }

    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  // FormData tidak boleh menggunakan
  // Content-Type application/json.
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
      `${apiBaseUrl}${path}`,
      {
        ...options,
        headers,
        cache: "no-store",
      }
    );
  } catch (error) {
    if (
      options.signal?.aborted ||
      (
        error instanceof Error &&
        error.name === "AbortError"
      )
    ) {
      throw error;
    }

    throw new Error(
      "Tidak dapat terhubung ke server. Periksa koneksi internet Anda."
    );
  }

  const text = await response.text();

  let payload: unknown = null;
  let invalidJson = false;

  if (text.trim()) {
    try {
      payload = JSON.parse(text);
    } catch {
      invalidJson = true;
    }
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(
        payload,
        response.status,
        "Permintaan ke server gagal"
      )
    );
  }

  if (invalidJson) {
    throw new Error(
      "Respons dari server tidak valid."
    );
  }

  return payload;
}

// ========================================
// PARSE PAGINATION
// ========================================

function parseFramePage(
  payload: unknown
): FramePage {
  const body = asRecord(payload);
  const pagination = asRecord(
    body?.pagination
  );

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
// FETCH KATALOG PELANGGAN
// ========================================

async function fetchFramePage(
  page: number,
  signal: AbortSignal
): Promise<FramePage> {
  const payload = await requestApi(
    `/api/frames?page=${page}&limit=50`,
    {
      method: "GET",
      signal,
    }
  );

  return parseFramePage(payload);
}

export async function fetchFrames(
  signal: AbortSignal
): Promise<Frame[]> {
  const firstPage = await fetchFramePage(
    1,
    signal
  );

  const frames = [...firstPage.items];

  for (
    let page = 2;
    page <= firstPage.totalPages;
    page += 1
  ) {
    const nextPage = await fetchFramePage(
      page,
      signal
    );

    frames.push(...nextPage.items);
  }

  return frames;
}

// ========================================
// FETCH DETAIL FRAME PELANGGAN
// ========================================

export async function fetchFrameDetail(
  id: string,
  signal?: AbortSignal
): Promise<FrameDetailResponse> {
  const payload = await requestApi(
    `/api/frames/${encodeURIComponent(id)}`,
    {
      method: "GET",
      signal,
    }
  );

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
// FETCH KATALOG ADMIN
// ========================================

export async function fetchAdminFrames(
  token: string,
  signal?: AbortSignal
): Promise<AdminFrame[]> {
  const frames: AdminFrame[] = [];

  let page = 1;
  let totalPages = 1;

  do {
    const payload = await requestApi(
      `/api/admin/frames?status=all&sort=newest&page=${page}&limit=20`,
      {
        method: "GET",
        signal,
      },
      token
    );

    const body = asRecord(payload);
    const pagination = asRecord(
      body?.pagination
    );

    if (
      !body ||
      !Array.isArray(body.items) ||
      !pagination ||
      typeof pagination.totalPages !== "number" ||
      !Number.isInteger(pagination.totalPages) ||
      pagination.totalPages < 0
    ) {
      throw new Error(
        "Format respons katalog admin tidak sesuai."
      );
    }

    frames.push(
      ...body.items.map(parseAdminFrame)
    );

    totalPages = pagination.totalPages;

    page += 1;
  } while (page <= totalPages);

  return frames;
}

// ========================================
// DETAIL FRAME ADMIN
// ========================================

export async function fetchAdminFrameDetail(
  id: string,
  token: string,
  signal?: AbortSignal
): Promise<AdminFrame> {
  const payload = await requestApi(
    `/api/admin/frames/${encodeURIComponent(id)}`,
    {
      method: "GET",
      signal,
    },
    token
  );

  return parseAdminFrame(payload);
}

// ========================================
// PILIHAN FORM KATALOG ADMIN
// ========================================

export async function fetchAdminFrameOptions(
  token: string,
  signal?: AbortSignal
): Promise<Record<string, unknown>> {
  const payload = await requestApi(
    "/api/admin/frames/options",
    {
      method: "GET",
      signal,
    },
    token
  );

  const options = asRecord(payload);

  if (!options) {
    throw new Error(
      "Format pilihan form tidak sesuai."
    );
  }

  return options;
}

// ========================================
// VALIDASI FILE FOTO
// ========================================

function validateImageFile(file: File): void {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error(
      "Gunakan foto dengan format JPG, PNG, atau WEBP."
    );
  }

  if (file.size <= 0) {
    throw new Error(
      "File foto kosong atau tidak valid."
    );
  }

  const maxSize = 5 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error(
      "Ukuran foto maksimal 5 MB."
    );
  }
}

// ========================================
// REQUEST UPLOAD FOTO
// ========================================

async function uploadImage(
  path: string,
  file: File,
  token: string,
  signal?: AbortSignal
): Promise<UploadedFrameImage> {
  validateImageFile(file);

  const formData = new FormData();

  formData.append(
    "image",
    file,
    file.name
  );

  const payload = await requestApi(
    path,
    {
      method: "POST",
      body: formData,
      signal,
    },
    token
  );

  const body = asRecord(payload);

  if (
    !body ||
    typeof body.id !== "string" ||
    typeof body.mimeType !== "string" ||
    typeof body.size !== "number" ||
    typeof body.url !== "string" ||
    !parseTryOnAsset(body.url)
  ) {
    throw new Error(
      "Format hasil upload foto dari server tidak sesuai."
    );
  }

  return {
    id: body.id,
    mimeType: body.mimeType,
    size: body.size,
    url: body.url,
  };
}

// ========================================
// UPLOAD FOTO PRODUK
// ========================================

export async function uploadFrameImage(
  file: File,
  token: string,
  signal?: AbortSignal
): Promise<UploadedFrameImage> {
  return uploadImage(
    "/api/admin/images",
    file,
    token,
    signal
  );
}

// ========================================
// GENERATE ASSET VIRTUAL TRY-ON
// ========================================

export async function generateTryOnAsset(
  file: File,
  token: string,
  signal?: AbortSignal
): Promise<UploadedFrameImage> {
  return uploadImage(
    "/api/admin/images/try-on",
    file,
    token,
    signal
  );
}

// ========================================
// TAMBAH FRAME
// ========================================

export async function createFrame(
  payload: CreateFramePayload,
  token: string
): Promise<void> {
  // Endpoint admin terbaru tidak membutuhkan
  // ID buatan frontend.
  const body = {
    ...payload,
  };

  delete body.id;

  await requestApi(
    "/api/admin/frames",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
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
  await requestApi(
    `/api/admin/frames/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    token
  );
}

// ========================================
// SIMPAN ASSET VIRTUAL TRY-ON
// ========================================

export async function saveTryOnAsset(
  id: string,
  assetUrl: string,
  token: string
): Promise<void> {
  if (!parseTryOnAsset(assetUrl)) {
    throw new Error(
      "URL asset Virtual Try-On tidak valid."
    );
  }

  await updateFrame(
    id,
    {
      tryOnAsset: assetUrl,
    },
    token
  );
}

// ========================================
// LEPAS ASSET VIRTUAL TRY-ON
// ========================================

export async function removeTryOnAsset(
  id: string,
  token: string
): Promise<void> {
  await updateFrame(
    id,
    {
      tryOnAsset: null,
    },
    token
  );
}

// ========================================
// TAMPILKAN / SEMBUNYIKAN FRAME
// ========================================

export async function updateFrameVisibility(
  id: string,
  isActive: boolean,
  token: string
): Promise<void> {
  await updateFrame(
    id,
    {
      isActive,
    },
    token
  );
}

// ========================================
// HAPUS FRAME
// ========================================

export async function deleteFrame(
  id: string,
  token: string
): Promise<void> {
  await requestApi(
    `/api/admin/frames/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    },
    token
  );
}
