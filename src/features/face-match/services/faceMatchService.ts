import type { Frame } from "@/features/catalog/data/frames";

export interface FaceShapeScore {
  shape: string;
  label: string;
  confidence: number;
}

export interface FaceShapeChoice {
  shape: string;
  label: string;
}

export interface FaceShapeAnalysis {
  status: string;
  display: "single" | "top2" | "retake" | string;
  message: string;
  prediction: FaceShapeScore | null;
  top2: FaceShapeScore[];
  warnings: string[];
  choices: FaceShapeChoice[];
}

export interface FaceMatchStyle {
  style: string;
  name: string;
  score?: number | null;
}

export interface FaceMatchAvoidStyle {
  style: string;
  name: string;
}

export interface FaceMatchRecommendation {
  styles: FaceMatchStyle[];
  avoidStyles: FaceMatchAvoidStyle[];
  reason: string;
  explanation: string | null;
  explanationSource: "groq" | "template" | string | null;
}

export interface FaceMatchFrame extends Frame {
  match: {
    score: number;
    matchedStyle: boolean;
  };
}

export interface FaceMatchAnalyzeResponse {
  faceShape: FaceShapeAnalysis;
  recommendation: FaceMatchRecommendation | null;
  frames: FaceMatchFrame[];
}

export interface FaceMatchRecommendResponse {
  shape: FaceShapeChoice;
  recommendation: FaceMatchRecommendation;
  frames: FaceMatchFrame[];
}

export const DEFAULT_FACE_SHAPE_CHOICES: FaceShapeChoice[] = [
  { shape: "Heart", label: "Hati" },
  { shape: "Oblong", label: "Lonjong" },
  { shape: "Oval", label: "Oval" },
  { shape: "Round", label: "Bulat" },
  { shape: "Square", label: "Persegi" },
];

export class FaceMatchApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string
  ) {
    super(message);
    this.name = "FaceMatchApiError";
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

function parseShapeScore(value: unknown): FaceShapeScore {
  const item = asRecord(value);
  if (
    !item ||
    typeof item.shape !== "string" ||
    typeof item.label !== "string" ||
    typeof item.confidence !== "number"
  ) {
    throw new Error("Format skor bentuk wajah dari server tidak sesuai.");
  }
  return {
    shape: item.shape,
    label: item.label,
    confidence: item.confidence,
  };
}

function parseChoice(value: unknown): FaceShapeChoice {
  const item = asRecord(value);
  if (!item || typeof item.shape !== "string" || typeof item.label !== "string") {
    throw new Error("Format pilihan bentuk wajah dari server tidak sesuai.");
  }
  return { shape: item.shape, label: item.label };
}

function parseFaceShape(value: unknown): FaceShapeAnalysis {
  const faceShape = asRecord(value);
  if (
    !faceShape ||
    typeof faceShape.status !== "string" ||
    typeof faceShape.display !== "string" ||
    typeof faceShape.message !== "string" ||
    !Array.isArray(faceShape.top2) ||
    !Array.isArray(faceShape.warnings) ||
    !faceShape.warnings.every((w) => typeof w === "string") ||
    !Array.isArray(faceShape.choices)
  ) {
    throw new Error("Format analisis bentuk wajah dari server tidak sesuai.");
  }

  return {
    status: faceShape.status,
    display: faceShape.display,
    message: faceShape.message,
    prediction:
      faceShape.prediction === null
        ? null
        : parseShapeScore(faceShape.prediction),
    top2: faceShape.top2.map(parseShapeScore),
    warnings: faceShape.warnings,
    choices: faceShape.choices.map(parseChoice),
  };
}

function parseRecommendation(value: unknown): FaceMatchRecommendation {
  const rec = asRecord(value);
  if (
    !rec ||
    !Array.isArray(rec.styles) ||
    !Array.isArray(rec.avoidStyles) ||
    typeof rec.reason !== "string" ||
    (rec.explanation !== null && typeof rec.explanation !== "string") ||
    (rec.explanationSource !== null && typeof rec.explanationSource !== "string")
  ) {
    throw new Error("Format rekomendasi gaya frame dari server tidak sesuai.");
  }

  const styles: FaceMatchStyle[] = rec.styles.map((entry) => {
    const s = asRecord(entry);
    if (!s || typeof s.style !== "string" || typeof s.name !== "string") {
      throw new Error("Format gaya frame dari server tidak sesuai.");
    }
    return {
      style: s.style,
      name: s.name,
      score: typeof s.score === "number" ? s.score : null,
    };
  });

  const avoidStyles: FaceMatchAvoidStyle[] = rec.avoidStyles.map((entry) => {
    const s = asRecord(entry);
    if (!s || typeof s.style !== "string" || typeof s.name !== "string") {
      throw new Error("Format gaya yang dihindari dari server tidak sesuai.");
    }
    return { style: s.style, name: s.name };
  });

  return {
    styles,
    avoidStyles,
    reason: rec.reason,
    explanation: rec.explanation,
    explanationSource: rec.explanationSource,
  };
}

function parseFaceMatchFrame(value: unknown): FaceMatchFrame {
  const frame = asRecord(value);
  const match = asRecord(frame?.match);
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
    typeof frame.inStock !== "boolean" ||
    !match ||
    typeof match.score !== "number" ||
    typeof match.matchedStyle !== "boolean"
  ) {
    throw new Error("Format frame rekomendasi dari server tidak sesuai.");
  }

  let gallery: Frame["gallery"];
  if (frame.gallery !== undefined) {
    if (!Array.isArray(frame.gallery)) {
      throw new Error("Format galeri frame dari server tidak sesuai.");
    }
    gallery = frame.gallery.map((item) => {
      const img = asRecord(item);
      if (!img || typeof img.label !== "string" || typeof img.src !== "string") {
        throw new Error("Format galeri frame dari server tidak sesuai.");
      }
      return { label: img.label, src: img.src };
    });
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
    match: {
      score: match.score,
      matchedStyle: match.matchedStyle,
    },
  };
}

function parseApiError(response: Response, payload: unknown): FaceMatchApiError {
  const body = asRecord(payload);
  const error = asRecord(body?.error);
  const code = typeof error?.code === "string" ? error.code : undefined;

  const defaultMessage =
    response.status === 413
      ? "Ukuran foto melebihi batas 8 MB."
      : response.status === 415
        ? "Format gambar harus JPG, PNG, atau WEBP."
        : response.status === 429
          ? "Terlalu banyak percobaan Face Match. Coba lagi sebentar."
          : response.status === 503 || response.status === 504
            ? "Layanan AI Face Match sedang sibuk atau tidak tersedia. Coba lagi nanti."
            : "Analisis Face Match gagal diproses. Coba lagi.";

  return new FaceMatchApiError(
    typeof error?.message === "string" ? error.message : defaultMessage,
    response.status,
    code
  );
}

export async function analyzeFaceMatch(
  file: File,
  {
    explain = true,
    signal,
  }: {
    explain?: boolean;
    signal?: AbortSignal;
  } = {}
): Promise<FaceMatchAnalyzeResponse> {
  const apiBaseUrl = getApiBaseUrl();
  const formData = new FormData();
  formData.append("image", file);

  let response: Response;
  try {
    response = await fetch(
      `${apiBaseUrl}/api/face-match?explain=${explain ? "true" : "false"}`,
      {
        method: "POST",
        body: formData,
        cache: "no-store",
        signal,
      }
    );
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke layanan Face Match. Periksa koneksi internet Anda lalu coba lagi."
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
    throw new Error("Respons Face Match dari server tidak valid.");
  }

  if (!response.ok) {
    throw parseApiError(response, payload);
  }

  const body = asRecord(payload);
  if (!body || !Array.isArray(body.frames)) {
    throw new Error("Format respons Face Match dari server tidak sesuai.");
  }

  return {
    faceShape: parseFaceShape(body.faceShape),
    recommendation:
      body.recommendation === null
        ? null
        : parseRecommendation(body.recommendation),
    frames: body.frames.map(parseFaceMatchFrame),
  };
}

export async function recommendFaceShape(
  shape: string,
  {
    explain = true,
    signal,
  }: {
    explain?: boolean;
    signal?: AbortSignal;
  } = {}
): Promise<FaceMatchRecommendResponse> {
  const apiBaseUrl = getApiBaseUrl();

  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl}/api/face-match/recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shape, explain }),
      cache: "no-store",
      signal,
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke layanan rekomendasi Face Match. Periksa koneksi internet Anda lalu coba lagi."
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
    throw new Error("Respons rekomendasi Face Match dari server tidak valid.");
  }

  if (!response.ok) {
    throw parseApiError(response, payload);
  }

  const body = asRecord(payload);
  if (!body || !Array.isArray(body.frames)) {
    throw new Error("Format respons rekomendasi Face Match tidak sesuai.");
  }

  return {
    shape: parseChoice(body.shape),
    recommendation: parseRecommendation(body.recommendation),
    frames: body.frames.map(parseFaceMatchFrame),
  };
}
