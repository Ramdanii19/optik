import type { Frame } from "@/features/catalog/data/frames";

export interface CartItem {
  id: string;
  name: string;
  description: string;
  material: string;
  size: string;
  price: number;
  image: string;
}

const CART_KEY = "optik-cart-items";
const CART_CHANGE_EVENT = "optik:cart-change";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null | undefined;
let cachedItems: CartItem[] = EMPTY_CART;

function readCartItems(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;

  let raw: string | null;
  try {
    raw = window.localStorage.getItem(CART_KEY);
  } catch {
    cachedRaw = null;
    cachedItems = EMPTY_CART;
    return EMPTY_CART;
  }

  if (raw === cachedRaw) return cachedItems;
  cachedRaw = raw;

  if (!raw) {
    cachedItems = EMPTY_CART;
    return EMPTY_CART;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      Array.isArray(parsed) &&
      parsed.every(
        (item) =>
          typeof item === "object" &&
          item !== null &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.price === "number" &&
          typeof item.image === "string"
      )
    ) {
      cachedItems = parsed as CartItem[];
      return cachedItems;
    }
  } catch {}

  cachedItems = EMPTY_CART;
  return EMPTY_CART;
}

function saveCartItems(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(items);
    window.localStorage.setItem(CART_KEY, serialized);
    cachedRaw = serialized;
    cachedItems = items;
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
  } catch {}
}

export function getCartItems(): CartItem[] {
  return readCartItems();
}

export function getEmptyCartItems(): CartItem[] {
  return EMPTY_CART;
}

export function subscribeToCart(onChange: () => void) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_KEY) {
      cachedRaw = undefined;
      onChange();
    }
  };

  window.addEventListener(CART_CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(CART_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
  };
}

export function addToCart(frame: Frame): { added: boolean; count: number } {
  const current = readCartItems();
  if (current.some((item) => item.id === frame.id)) {
    return { added: false, count: current.length };
  }

  const next: CartItem[] = [
    ...current,
    {
      id: frame.id,
      name: frame.name,
      description: frame.description,
      material: frame.material,
      size: frame.size,
      price: frame.price,
      image: frame.image,
    },
  ];
  saveCartItems(next);
  return { added: true, count: next.length };
}

export function removeFromCart(frameId: string) {
  const next = readCartItems().filter((item) => item.id !== frameId);
  saveCartItems(next);
}

export function clearCart() {
  saveCartItems([]);
}
