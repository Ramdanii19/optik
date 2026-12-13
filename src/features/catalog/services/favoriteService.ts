import { requestSavedFrames } from "@/lib/savedFramesApi";
import { getAuthToken, subscribeToAuthChanges } from "@/services/userService";

const LEGACY_FAVORITES_KEY = "optik-favorite-frames";
const FAVORITES_CHANGE_EVENT = "optik:favorites-change";
const EMPTY_IDS: string[] = [];

let currentIds: string[] = EMPTY_IDS;
let loadedToken: string | null = null;
let pendingFetch: Promise<string[]> | null = null;
let authSubscribed = false;

function notifyFavoritesChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(FAVORITES_CHANGE_EVENT));
  }
}

function setFavoriteIds(ids: string[]) {
  currentIds = ids;
  notifyFavoritesChange();
}

function consumeLegacyFavoriteIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LEGACY_FAVORITES_KEY);
    if (!raw) return [];
    window.localStorage.removeItem(LEGACY_FAVORITES_KEY);
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === "string")) {
      return parsed;
    }
    return [];
  } catch {
    return [];
  }
}

export async function refreshFavorites(): Promise<string[]> {
  const token = getAuthToken();
  if (!token) {
    loadedToken = null;
    if (currentIds.length > 0) {
      setFavoriteIds(EMPTY_IDS);
    }
    return EMPTY_IDS;
  }

  if (pendingFetch) return pendingFetch;

  pendingFetch = (async () => {
    try {
      const legacyIds = consumeLegacyFavoriteIds();
      const data =
        legacyIds.length > 0
          ? await requestSavedFrames("/api/favorites", "/sync", {
              method: "POST",
              body: JSON.stringify({ frameIds: legacyIds }),
            })
          : await requestSavedFrames("/api/favorites");

      loadedToken = token;
      const ids = data.items.map((item) => item.id);
      setFavoriteIds(ids);
      return ids;
    } catch {
      return currentIds;
    } finally {
      pendingFetch = null;
    }
  })();

  return pendingFetch;
}

function ensureAuthListener() {
  if (typeof window === "undefined" || authSubscribed) return;
  authSubscribed = true;
  subscribeToAuthChanges(() => {
    const token = getAuthToken();
    if (!token) {
      loadedToken = null;
      pendingFetch = null;
      if (currentIds.length > 0) {
        setFavoriteIds(EMPTY_IDS);
      }
    } else if (token !== loadedToken) {
      void refreshFavorites();
    }
  });
}

export function getFavoriteFrameIds(): string[] {
  return currentIds;
}

export function getEmptyFavoriteFrameIds(): string[] {
  return EMPTY_IDS;
}

export function subscribeToFavorites(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  ensureAuthListener();
  const token = getAuthToken();
  if (token && loadedToken !== token && !pendingFetch) {
    void refreshFavorites();
  }

  window.addEventListener(FAVORITES_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener(FAVORITES_CHANGE_EVENT, onChange);
  };
}

export async function toggleFavoriteFrame(frameId: string): Promise<boolean> {
  const isCurrentlyFavorite = currentIds.includes(frameId);
  const data = isCurrentlyFavorite
    ? await requestSavedFrames(
        "/api/favorites",
        `/${encodeURIComponent(frameId)}`,
        { method: "DELETE" }
      )
    : await requestSavedFrames("/api/favorites", "", {
        method: "POST",
        body: JSON.stringify({ frameId }),
      });

  loadedToken = getAuthToken();
  const nextIds = data.items.map((item) => item.id);
  setFavoriteIds(nextIds);
  return nextIds.includes(frameId);
}
