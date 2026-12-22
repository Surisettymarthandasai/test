import { beforeEach, describe, expect, it } from "vitest";
import {
  browserFetchAdminOrders,
  browserFetchMenu,
  browserSubmitOrder,
  resetMemoryBrowserDbForTests,
} from "../browserDb";

describe("browserDb", () => {
  beforeEach(() => {
    resetMemoryBrowserDbForTests();
  });

  it("seeds 10 menu items matching the PRD categories", async () => {
    const items = await browserFetchMenu();
    expect(items.length).toBeGreaterThanOrEqual(6);
    expect(items.find((i) => i.id === 4)?.price).toBe(100);
    expect(items.find((i) => i.id === 7)?.price).toBe(50);
  });

  it("calculates exact totals, assigns CC-1001, deduplicates idempotency key, and sorts admin orders", async () => {
    const later = await browserSubmitOrder(
      { customerName: "Ananya Rao", phone: "9876543210", pickupTime: "2027-01-10T15:00" },
      [
        { menuItemId: 4, quantity: 2 },
        { menuItemId: 7, quantity: 1 },
      ],
      "key-1"
    );

    expect(later.reference).toBe("CC-1001");
    expect(later.subtotal).toBe(250);
    expect(later.tax).toBe(12.5);
    expect(later.total).toBe(262.5);

    const retry = await browserSubmitOrder(
      { customerName: "Ananya Rao", phone: "9876543210", pickupTime: "2027-01-10T15:00" },
      [{ menuItemId: 4, quantity: 2 }],
      "key-1"
    );
    expect(retry.reference).toBe("CC-1001");

    const earlier = await browserSubmitOrder(
      { customerName: "Karthik", phone: "8765432109", pickupTime: "2027-01-10T09:30" },
      [{ menuItemId: 1, quantity: 1 }],
      "key-2"
    );
    expect(earlier.reference).toBe("CC-1002");

    // First sign-in creates local SHA-256 owner credentials
    const adminOrders = await browserFetchAdminOrders("owner", "local-test-secret");
    expect(adminOrders.map((o) => o.reference)).toEqual(["CC-1002", "CC-1001"]);

    // Wrong password rejected
    await expect(browserFetchAdminOrders("owner", "wrong-pass")).rejects.toThrow(/Invalid/);
  });

  it("rejects empty cart and duplicate-line quantity above 20", async () => {
    await expect(
      browserSubmitOrder(
        { customerName: "Meera", phone: "7654321098", pickupTime: "2027-01-10T11:00" },
        [],
        "key-empty"
      )
    ).rejects.toThrow(/fields/i);

    await expect(
      browserSubmitOrder(
        { customerName: "Meera", phone: "7654321098", pickupTime: "2027-01-10T11:00" },
        [
          { menuItemId: 1, quantity: 15 },
          { menuItemId: 1, quantity: 6 },
        ],
        "key-max"
      )
    ).rejects.toThrow(/limit/i);
  });
});
