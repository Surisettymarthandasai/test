import { describe, expect, it } from "vitest";
import type { CartLineItem, MenuItem } from "../../types";
import { parseSavedCart } from "../cartStorage";
import { calculateCartTotals } from "../format";
import { filterMenuItems, validateOrderForm } from "../validation";

const SAMPLE_MENU: MenuItem[] = [
  { id: 1, name: "Country Sourdough Boule", description: "Tangy loaf", category: "BREADS", price: 220 },
  { id: 4, name: "Classic Butter Croissant", description: "Flaky pastry", category: "PASTRIES", price: 100 },
  { id: 7, name: "Almond Cinnamon Swirl", description: "Warm swirl", category: "PASTRIES", price: 50 },
  { id: 8, name: "Burnt Basque Cheesecake", description: "Creamy cake", category: "CAKES", price: 320 },
];

describe("calculateCartTotals", () => {
  it("matches acceptance criteria: 2 × ₹100 + 1 × ₹50 -> ₹250.00 / ₹12.50 / ₹262.50", () => {
    const lines: CartLineItem[] = [
      { item: SAMPLE_MENU[1], quantity: 2, lineTotal: 200 },
      { item: SAMPLE_MENU[2], quantity: 1, lineTotal: 50 },
    ];
    expect(calculateCartTotals(lines)).toEqual({
      subtotal: 250,
      tax: 12.5,
      total: 262.5,
      itemCount: 3,
    });
  });

  it("rounds 5% tax half-up to 2 decimals", () => {
    const fractional: MenuItem = { ...SAMPLE_MENU[1], price: 10.1 };
    const lines: CartLineItem[] = [{ item: fractional, quantity: 1, lineTotal: 10.1 }];
    expect(calculateCartTotals(lines).tax).toBe(0.51);
  });
});

describe("parseSavedCart", () => {
  it("drops corrupt JSON and invalid entries without crashing", () => {
    expect(parseSavedCart("{not-json")).toEqual([]);
    expect(
      parseSavedCart(
        JSON.stringify([
          { menuItemId: 4, quantity: 2 },
          { menuItemId: "bad", quantity: 3 },
          { menuItemId: 7, quantity: 0 },
          { menuItemId: 7, quantity: -2 },
          null,
          { menuItemId: 4, quantity: 25 },
        ])
      )
    ).toEqual([{ menuItemId: 4, quantity: 20 }]);
  });
});

describe("filterMenuItems", () => {
  it("filters by category and matches item names ignoring case", () => {
    expect(filterMenuItems(SAMPLE_MENU, "PASTRIES", "crois").map((i) => i.id)).toEqual([4]);
    expect(filterMenuItems(SAMPLE_MENU, "BREADS", "crois")).toEqual([]);
    expect(filterMenuItems(SAMPLE_MENU, "ALL", "SWIRL").map((i) => i.id)).toEqual([7]);
  });
});

describe("validateOrderForm", () => {
  const fixedNow = new Date("2026-12-22T04:00:00Z"); // 09:30 IST

  it("accepts valid customer name, Indian mobile, and future pickup in 08:00–20:00", () => {
    const errors = validateOrderForm(
      { customerName: "Ananya Rao", phone: "9876543210", pickupTime: "2026-12-22T11:30" },
      2,
      fixedNow
    );
    expect(errors).toEqual({});
  });

  it("rejects empty cart, blank name, bad phone, past time, and out-of-hours pickup", () => {
    const errors = validateOrderForm(
      { customerName: "   ", phone: "5123456789", pickupTime: "2026-12-22T09:00" },
      0,
      fixedNow
    );
    expect(errors.items).toBeTruthy();
    expect(errors.customerName).toBeTruthy();
    expect(errors.phone).toBeTruthy();
    expect(errors.pickupTime).toBeTruthy();

    const lateErrors = validateOrderForm(
      { customerName: "Ananya", phone: "9876543210", pickupTime: "2026-12-22T20:01" },
      1,
      fixedNow
    );
    expect(lateErrors.pickupTime).toBeTruthy();
  });
});
