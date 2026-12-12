const FAVORITES_KEY = "optik-favorite-frames";
const FAVORITES_CHANGE_EVENT = "optik:favorites-change";

let cachedRaw: string | null | undefined;
let cachedIds: string[] = [];
const EMPTY_IDS: string[] = [];

function readFavoriteIds(): string[] {
  if (typeof window === "undefined") return EMPTY_IDS;

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(FAVORITES_KEY);
  } catch {
    cachedRaw = null;
    cachedIds = EMPTY_IDS;
    return EMPTY_IDS;
  }

  if (raw === cachedRaw) return cachedIds;
  cachedRaw = raw;

  if (!raw) {
    cachedIds = EMPTY_IDS;
    return EMPTY_IDS;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      cachedIds = parsed;
      return cachedIds;
    }
  } catch {}

  cachedIds = EMPTY_IDS;
  return EMPTY_IDS;
}

export function getFavoriteFrameIds(): string[] {
  return readFavoriteIds();
}

export function getEmptyFavoriteFrameIds(): string[] {
  return EMPTY_IDS;
}

export function subscribeToFavorites(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === FAVORITES_KEY) {
      cachedRaw = undefined;
      onChange();
    }
  };

  window.addEventListener(FAVORITES_CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(FAVORITES_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function toggleFavoriteFrame(frameId: string): boolean {
  if (typeof window === "undefined") return false;

  const current = readFavoriteIds();
  const exists = current.includes(frameId);
  const next = exists
    ? current.filter((id) => id !== frameId)
    : [...current, frameId];

  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(FAVORITES_KEY, serialized);
    cachedRaw = serialized;
    cachedIds = next;
    window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT));
  } catch {}

  return !exists;
}
