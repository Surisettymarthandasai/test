import { useCallback, useEffect, useMemo, useState } from "react";
import type { CartEntry, CartLineItem, MenuItem } from "../types";
import { loadCartFromStorage, saveCartToStorage } from "../utils/cartStorage";
import { calculateCartTotals, MAX_ITEM_QUANTITY } from "../utils/format";

export function useCart(menuItems: MenuItem[]) {
  const [entries, setEntries] = useState<CartEntry[]>(() => loadCartFromStorage());

  useEffect(() => {
    saveCartToStorage(entries);
  }, [entries]);

  // Drop stale IDs once the authoritative menu loads from the API.
  useEffect(() => {
    if (menuItems.length === 0) return;
    const validIds = new Set(menuItems.map((item) => item.id));
    setEntries((prev) => {
      const filtered = prev.filter((entry) => validIds.has(entry.menuItemId));
      return filtered.length === prev.length ? prev : filtered;
    });
  }, [menuItems]);

  const addItem = useCallback((menuItemId: number) => {
    setEntries((prev) => {
      const existing = prev.find((entry) => entry.menuItemId === menuItemId);
      if (existing) {
        if (existing.quantity >= MAX_ITEM_QUANTITY) return prev;
        return prev.map((entry) =>
          entry.menuItemId === menuItemId
            ? { ...entry, quantity: Math.min(MAX_ITEM_QUANTITY, entry.quantity + 1) }
            : entry
        );
      }
      return [...prev, { menuItemId, quantity: 1 }];
    });
  }, []);

  const updateQuantity = useCallback((menuItemId: number, nextQuantity: number) => {
    setEntries((prev) => {
      if (nextQuantity <= 0) {
        return prev.filter((entry) => entry.menuItemId !== menuItemId);
      }
      const clamped = Math.min(MAX_ITEM_QUANTITY, nextQuantity);
      return prev.map((entry) =>
        entry.menuItemId === menuItemId ? { ...entry, quantity: clamped } : entry
      );
    });
  }, []);

  const removeItem = useCallback((menuItemId: number) => {
    setEntries((prev) => prev.filter((entry) => entry.menuItemId !== menuItemId));
  }, []);

  const clearCart = useCallback(() => {
    setEntries([]);
  }, []);

  const lines = useMemo<CartLineItem[]>(() => {
    const byId = new Map(menuItems.map((item) => [item.id, item]));
    return entries.flatMap((entry) => {
      const item = byId.get(entry.menuItemId);
      if (!item) return [];
      const lineTotal = Math.round(item.price * 100) * entry.quantity / 100;
      return [{ item, quantity: entry.quantity, lineTotal }];
    });
  }, [entries, menuItems]);

  const totals = useMemo(() => calculateCartTotals(lines), [lines]);

  const quantityById = useMemo(() => {
    const map = new Map<number, number>();
    for (const entry of entries) {
      map.set(entry.menuItemId, entry.quantity);
    }
    return map;
  }, [entries]);

  return {
    entries,
    lines,
    totals,
    quantityById,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
}
