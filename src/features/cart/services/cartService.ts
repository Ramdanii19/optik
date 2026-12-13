import type { Frame } from "@/features/catalog/data/frames";
import {
  requestSavedFrames,
  type SavedFrameItem,
} from "@/lib/savedFramesApi";
import { getAuthToken, subscribeToAuthChanges } from "@/services/userService";

export type CartItem = SavedFrameItem;

const LEGACY_CART_KEY = "optik-cart-items";
const CART_CHANGE_EVENT = "optik:cart-change";
const EMPTY_CART: CartItem[] = [];

let currentItems: CartItem[] = EMPTY_CART;
let loadedToken: string | null = null;
let pendingFetch: Promise<CartItem[]> | null = null;
let authSubscribed = false;

function notifyCartChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
  }
}

function setCartItems(items: CartItem[]) {
  currentItems = items;
  notifyCartChange();
}

function consumeLegacyCartIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LEGACY_CART_KEY);
    if (!raw) return [];
    window.localStorage.removeItem(LEGACY_CART_KEY);
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as { id?: unknown }).id === "string"
          ? (item as { id: string }).id
          : null
      )
      .filter((id): id is string => Boolean(id));
  } catch {
    return [];
  }
}

export async function refreshCart(): Promise<CartItem[]> {
  const token = getAuthToken();
  if (!token) {
    loadedToken = null;
    if (currentItems.length > 0) {
      setCartItems(EMPTY_CART);
    }
    return EMPTY_CART;
  }

  if (pendingFetch) return pendingFetch;

  pendingFetch = (async () => {
    try {
      const legacyIds = consumeLegacyCartIds();
      const data =
        legacyIds.length > 0
          ? await requestSavedFrames("/api/cart", "/sync", {
              method: "POST",
              body: JSON.stringify({ frameIds: legacyIds }),
            })
          : await requestSavedFrames("/api/cart");

      loadedToken = token;
      setCartItems(data.items);
      return data.items;
    } catch {
      return currentItems;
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
      if (currentItems.length > 0) {
        setCartItems(EMPTY_CART);
      }
    } else if (token !== loadedToken) {
      void refreshCart();
    }
  });
}

export function getCartItems(): CartItem[] {
  return currentItems;
}

export function getEmptyCartItems(): CartItem[] {
  return EMPTY_CART;
}

export function subscribeToCart(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  ensureAuthListener();
  const token = getAuthToken();
  if (token && loadedToken !== token && !pendingFetch) {
    void refreshCart();
  }

  window.addEventListener(CART_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener(CART_CHANGE_EVENT, onChange);
  };
}

export async function addToCart(
  frame: Pick<Frame, "id">
): Promise<{ added: boolean; count: number }> {
  const data = await requestSavedFrames("/api/cart", "", {
    method: "POST",
    body: JSON.stringify({ frameId: frame.id }),
  });
  loadedToken = getAuthToken();
  setCartItems(data.items);
  return { added: Boolean(data.added), count: data.count };
}

export async function removeFromCart(frameId: string): Promise<void> {
  const data = await requestSavedFrames(
    "/api/cart",
    `/${encodeURIComponent(frameId)}`,
    { method: "DELETE" }
  );
  loadedToken = getAuthToken();
  setCartItems(data.items);
}

export async function clearCart(): Promise<void> {
  const data = await requestSavedFrames("/api/cart", "", {
    method: "DELETE",
  });
  loadedToken = getAuthToken();
  setCartItems(data.items);
}
