import type { Frame } from "@/features/catalog/data/frames";

interface FramePage {
  items: Frame[];
  totalPages: number;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function parseGalleryImage(value: unknown) {
  const image = asRecord(value);
  if (
    !image ||
    typeof image.label !== "string" ||
    typeof image.src !== "string"
  ) {
    throw new Error("Format galeri frame dari server tidak sesuai.");
  }
  return { label: image.label, src: image.src };
}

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
    !frame.faceShapes.every((shape) => typeof shape === "string") ||
    typeof frame.size !== "string" ||
    typeof frame.price !== "number" ||
    typeof frame.image !== "string" ||
    typeof frame.style !== "string" ||
    typeof frame.inStock !== "boolean"
  ) {
    throw new Error("Format data frame dari server tidak sesuai.");
  }

  let gallery: Frame["gallery"];
  if (frame.gallery !== undefined) {
    if (!Array.isArray(frame.gallery)) {
      throw new Error("Format galeri frame dari server tidak sesuai.");
    }
    gallery = frame.gallery.map(parseGalleryImage);
  }

  if (
    (frame.weight !== undefined && typeof frame.weight !== "string") ||
    (frame.shape !== undefined && typeof frame.shape !== "string") ||
    (frame.color !== undefined && typeof frame.color !== "string")
  ) {
    throw new Error("Format spesifikasi frame dari server tidak sesuai.");
  }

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
    ...(typeof frame.weight === "string" && { weight: frame.weight }),
    ...(typeof frame.shape === "string" && { shape: frame.shape }),
    ...(typeof frame.color === "string" && { color: frame.color }),
    ...(gallery && { gallery }),
  };
}

async function fetchFramePage(
  apiBaseUrl: string,
  page: number,
  signal: AbortSignal
): Promise<FramePage> {
  let response: Response;
  try {
    response = await fetch(
      `${apiBaseUrl}/api/frames?page=${page}&limit=50`,
      { cache: "no-store", signal }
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
    if (!(error instanceof SyntaxError)) throw error;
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
    throw new Error("Format respons katalog dari server tidak sesuai.");
  }

  return {
    items: body.items.map(parseFrame),
    totalPages: pagination.totalPages,
  };
}

export interface FrameDetailResponse {
  frame: Frame;
  rating: {
    average: number | null;
    count: number;
  };
  similar: Frame[];
}

export async function fetchFrameDetail(
  id: string,
  signal?: AbortSignal
): Promise<FrameDetailResponse> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  let response: Response;
  try {
    response = await fetch(
      `${apiBaseUrl}/api/frames/${encodeURIComponent(id)}`,
      { cache: "no-store", signal }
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
    if (!(error instanceof SyntaxError)) throw error;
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
    (rating.average !== null && typeof rating.average !== "number") ||
    typeof rating.count !== "number" ||
    !Array.isArray(body.similar)
  ) {
    throw new Error("Format detail frame dari server tidak sesuai.");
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

export async function fetchFrames(signal: AbortSignal): Promise<Frame[]> {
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

  const firstPage = await fetchFramePage(apiBaseUrl, 1, signal);
  const frames = firstPage.items;

  for (let page = 2; page <= firstPage.totalPages; page += 1) {
    const nextPage = await fetchFramePage(apiBaseUrl, page, signal);
    frames.push(...nextPage.items);
  }

  return frames;
}
