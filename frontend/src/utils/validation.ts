import type { CategoryFilter, MenuItem, OrderFormErrors, OrderFormValues } from "../types";
import { BAKERY_CLOSE_HOUR, BAKERY_OPEN_HOUR, getKolkataParts } from "./format";

const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
const DATETIME_LOCAL_REGEX = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::\d{2})?$/;

export function filterMenuItems(
  items: MenuItem[],
  category: CategoryFilter,
  query: string
): MenuItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === "ALL" || item.category === category;
    const matchesSearch =
      normalizedQuery.length === 0 || item.name.toLowerCase().includes(normalizedQuery);
    return matchesCategory && matchesSearch;
  });
}

export function validateOrderForm(
  values: OrderFormValues,
  cartItemCount: number,
  now: Date = new Date()
): OrderFormErrors {
  const errors: OrderFormErrors = {};

  if (cartItemCount <= 0) {
    errors.items = "Add at least one item before placing your order.";
  }

  if (values.customerName.trim().length === 0) {
    errors.customerName = "Please enter your name.";
  } else if (values.customerName.trim().length > 120) {
    errors.customerName = "Name must be 120 characters or fewer.";
  }

  const trimmedPhone = values.phone.trim();
  if (trimmedPhone.length === 0) {
    errors.phone = "Please enter your 10-digit mobile number.";
  } else if (!INDIAN_MOBILE_REGEX.test(trimmedPhone)) {
    errors.phone = "Enter a valid 10-digit Indian mobile number starting with 6–9.";
  }

  const pickupError = validatePickupTime(values.pickupTime, now);
  if (pickupError) {
    errors.pickupTime = pickupError;
  }

  return errors;
}

function validatePickupTime(rawValue: string, now: Date): string | null {
  const match = rawValue.trim().match(DATETIME_LOCAL_REGEX);
  if (!match) {
    return "Please choose a valid pickup date and time.";
  }

  const [, yearStr, monthStr, dayStr, hourStr, minuteStr] = match;
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const hour = Number(hourStr);
  const minute = Number(minuteStr);

  const selectedMs = Date.UTC(year, month - 1, day, hour, minute);
  const nowParts = getKolkataParts(now);
  const nowMs = Date.UTC(nowParts.year, nowParts.month - 1, nowParts.day, nowParts.hour, nowParts.minute);

  if (Number.isNaN(selectedMs) || selectedMs <= nowMs) {
    return "Pickup time must be in the future.";
  }

  const totalMinutes = hour * 60 + minute;
  if (totalMinutes < BAKERY_OPEN_HOUR * 60 || totalMinutes > BAKERY_CLOSE_HOUR * 60) {
    return `Pickup time must be between ${String(BAKERY_OPEN_HOUR).padStart(2, "0")}:00 and ${String(BAKERY_CLOSE_HOUR).padStart(2, "0")}:00.`;
  }

  return null;
}
