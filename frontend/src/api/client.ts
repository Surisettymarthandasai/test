import type { ApiErrorBody, CartEntry, MenuItem, OrderFormValues, OrderResponse } from "../types";
import {
  BrowserDbError,
  browserFetchAdminOrders,
  browserFetchMenu,
  browserSubmitOrder,
} from "./browserDb";

export const DATA_MODE =
  (import.meta.env.VITE_DATA_MODE as string | undefined)?.toLowerCase() === "browser"
    ? "browser"
    : "api";

export const IS_BROWSER_DB = DATA_MODE === "browser";

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function fetchMenu(signal?: AbortSignal): Promise<MenuItem[]> {
  if (IS_BROWSER_DB) {
    return browserFetchMenu();
  }
  const response = await fetch("/api/menu", { signal });
  if (!response.ok) {
    throw await toApiError(response, "Could not load the menu. Please try again.");
  }
  return (await response.json()) as MenuItem[];
}

export async function submitOrder(
  values: OrderFormValues,
  items: CartEntry[],
  idempotencyKey: string
): Promise<OrderResponse> {
  if (IS_BROWSER_DB) {
    try {
      return await browserSubmitOrder(values, items, idempotencyKey);
    } catch (err) {
      if (err instanceof BrowserDbError) {
        throw new ApiError(err.status, err.message, err.fieldErrors);
      }
      throw err;
    }
  }

  const normalizedPickup = values.pickupTime.length === 16 ? `${values.pickupTime}:00` : values.pickupTime;
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      customerName: values.customerName.trim(),
      phone: values.phone.trim(),
      pickupTime: normalizedPickup,
      items: items.map((entry) => ({
        menuItemId: entry.menuItemId,
        quantity: entry.quantity,
      })),
    }),
  });

  if (!response.ok) {
    throw await toApiError(response, "We could not place your order. Please try again.");
  }
  return (await response.json()) as OrderResponse;
}

export async function fetchAdminOrders(
  username: string,
  password: string,
  signal?: AbortSignal
): Promise<OrderResponse[]> {
  if (IS_BROWSER_DB) {
    try {
      return await browserFetchAdminOrders(username, password);
    } catch (err) {
      if (err instanceof BrowserDbError) {
        throw new ApiError(err.status, err.message, err.fieldErrors);
      }
      throw err;
    }
  }

  const token = btoa(`${username}:${password}`);
  const response = await fetch("/api/admin/orders", {
    headers: { Authorization: `Basic ${token}` },
    signal,
  });

  if (response.status === 401) {
    throw new ApiError(401, "Invalid username or password.");
  }
  if (!response.ok) {
    throw await toApiError(response, "Could not load submitted orders.");
  }
  return (await response.json()) as OrderResponse[];
}

async function toApiError(response: Response, fallbackMessage: string): Promise<ApiError> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    return new ApiError(
      response.status,
      body.message || fallbackMessage,
      body.fieldErrors ?? {}
    );
  } catch {
    return new ApiError(response.status, fallbackMessage);
  }
}
