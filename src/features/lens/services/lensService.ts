export interface ApiLensOption {
  id: string;
  name: string;
  badge: string;
  description: string;
  suitable: string | null;
  icon: "eye" | "devices" | "sun";
  tone: "mint" | "amber";
  price: number;
  startingPrice: number | null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  return value as Record<string, unknown>;
}

function parseLens(value: unknown): ApiLensOption {
  const lens = asRecord(value);
  if (
    !lens ||
    typeof lens.id !== "string" ||
    typeof lens.name !== "string" ||
    typeof lens.badge !== "string" ||
    typeof lens.description !== "string" ||
    typeof lens.price !== "number"
  ) {
    throw new Error("Format data lensa dari server tidak sesuai.");
  }

  const icon =
    lens.icon === "devices" || lens.icon === "sun" || lens.icon === "eye"
      ? lens.icon
      : "eye";
  const tone = lens.tone === "amber" ? "amber" : "mint";

  return {
    id: lens.id,
    name: lens.name,
    badge: lens.badge,
    description: lens.description,
    suitable: typeof lens.suitable === "string" ? lens.suitable : null,
    icon,
    tone,
    price: lens.price,
    startingPrice:
      typeof lens.startingPrice === "number" ? lens.startingPrice : null,
  };
}

export async function fetchLenses(
  signal?: AbortSignal
): Promise<ApiLensOption[]> {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
  if (!apiBaseUrl) {
    throw new Error("Konfigurasi NEXT_PUBLIC_API_URL belum diatur.");
  }

  const response = await fetch(`${apiBaseUrl}/api/lenses`, {
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error("Daftar lensa tidak dapat dimuat.");
  }

  const payload: unknown = await response.json();
  const body = asRecord(payload);
  if (!body || !Array.isArray(body.items)) {
    throw new Error("Format daftar lensa dari server tidak sesuai.");
  }

  return body.items.map(parseLens);
}
