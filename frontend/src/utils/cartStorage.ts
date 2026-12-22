import type { CartEntry } from "../types";
import { MAX_ITEM_QUANTITY } from "./format";

export const CART_STORAGE_KEY = "crumb-and-crust-cart-v1";

/**
 * Safely parses and sanitizes persisted cart entries, dropping invalid or
 * outdated records without throwing.
 */
export function parseSavedCart(raw: string | null): CartEntry[] {
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const merged = new Map<number, number>();
    for (const candidate of parsed) {
      if (typeof candidate !== "object" || candidate === null) continue;
      const record = candidate as Record<string, unknown>;
      const id = record.menuItemId;
      const qty = record.quantity;

      if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) continue;
      if (typeof qty !== "number" || !Number.isInteger(qty) || qty <= 0) continue;

      const clamped = Math.min(MAX_ITEM_QUANTITY, (merged.get(id) ?? 0) + qty);
      merged.set(id, clamped);
    }

    return Array.from(merged.entries()).map(([menuItemId, quantity]) => ({
      menuItemId,
      quantity,
    }));
  } catch {
    return [];
  }
}

export function loadCartFromStorage(): CartEntry[] {
  try {
    return parseSavedCart(window.localStorage.getItem(CART_STORAGE_KEY));
  } catch {
    return [];
  }
}

export function saveCartToStorage(entries: CartEntry[]): void {
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota or privacy-mode errors cleanly.
  }
}
