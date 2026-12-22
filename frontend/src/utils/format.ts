import type { CartLineItem, CartTotals } from "../types";

export const MAX_ITEM_QUANTITY = 20;
export const TAX_RATE_PERCENT = 5;
export const BAKERY_OPEN_HOUR = 8;
export const BAKERY_CLOSE_HOUR = 20;
export const BAKERY_TIMEZONE = "Asia/Kolkata";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatRupees(amount: number): string {
  return currencyFormatter.format(amount);
}

/**
 * Computes exact subtotal, 5% tax (rounded half-up to 2 decimals), and total
 * using integer paise math to avoid floating-point drift.
 */
export function calculateCartTotals(lines: CartLineItem[]): CartTotals {
  let subtotalPaise = 0;
  let itemCount = 0;

  for (const line of lines) {
    const unitPaise = Math.round(line.item.price * 100);
    subtotalPaise += unitPaise * line.quantity;
    itemCount += line.quantity;
  }

  // Exact HALF_UP for 5%: (subtotalPaise * 5 + 50) / 100
  const taxPaise = Math.floor((subtotalPaise * TAX_RATE_PERCENT + 50) / 100);
  const totalPaise = subtotalPaise + taxPaise;

  return {
    subtotal: subtotalPaise / 100,
    tax: taxPaise / 100,
    total: totalPaise / 100,
    itemCount,
  };
}

export function formatPickupTime(isoLocal: string): string {
  const match = isoLocal.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return isoLocal;
  const [, year, month, day, hour, minute] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour), Number(minute)));
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(date);
}

export function getDefaultPickupValue(now: Date = new Date()): string {
  const parts = getKolkataParts(now);
  let targetDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour + 1, 0));
  const candidateHour = targetDate.getUTCHours();

  if (candidateHour < BAKERY_OPEN_HOUR) {
    targetDate.setUTCHours(BAKERY_OPEN_HOUR, 0, 0, 0);
  } else if (candidateHour >= BAKERY_CLOSE_HOUR) {
    targetDate = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1, BAKERY_OPEN_HOUR + 1, 0));
  }

  return toDateTimeLocalString(targetDate);
}

export function getKolkataParts(date: Date): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: BAKERY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const map = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour) === 24 ? 0 : Number(map.hour),
    minute: Number(map.minute),
  };
}

function toDateTimeLocalString(utcDate: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${utcDate.getUTCFullYear()}-${pad(utcDate.getUTCMonth() + 1)}-${pad(utcDate.getUTCDate())}T${pad(utcDate.getUTCHours())}:${pad(utcDate.getUTCMinutes())}`;
}
