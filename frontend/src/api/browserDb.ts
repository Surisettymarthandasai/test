import type {
  CartEntry,
  MenuItem,
  OrderFormValues,
  OrderItemSummary,
  OrderResponse,
} from "../types";
import { calculateCartTotals, MAX_ITEM_QUANTITY } from "../utils/format";
import { validateOrderForm } from "../utils/validation";
import { SEED_MENU_ITEMS } from "./browserSeed";

const DB_NAME = "crumb_and_crust_db";
const DB_VERSION = 1;
const STORE_MENU = "menu_item";
const STORE_ORDERS = "orders";
const STORE_META = "meta";
const META_NEXT_ID = "next_order_id";
const META_ADMIN = "admin_credentials";
const REFERENCE_BASE = 1000;

interface StoredOrder extends OrderResponse {
  id: number;
  idempotencyKey?: string;
}

interface StoredAdminMeta {
  username: string;
  passwordHash: string;
}

export class BrowserDbError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = "BrowserDbError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// In-memory fallback used only when IndexedDB is unavailable (e.g., Node unit tests).
const memoryState = {
  menu: [...SEED_MENU_ITEMS],
  orders: [] as StoredOrder[],
  nextId: 1,
  admin: null as StoredAdminMeta | null,
};

function hasIndexedDb(): boolean {
  return typeof indexedDB !== "undefined";
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_MENU)) {
        db.createObjectStore(STORE_MENU, { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains(STORE_ORDERS)) {
        const orderStore = db.createObjectStore(STORE_ORDERS, { keyPath: "id" });
        orderStore.createIndex("by_idempotency_key", "idempotencyKey", { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open browser database."));
  });
}

function reqToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Browser database error."));
  });
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error("Browser database transaction failed."));
    tx.onabort = () => reject(tx.error ?? new Error("Browser database transaction aborted."));
  });
}

async function ensureSeeded(db: IDBDatabase): Promise<void> {
  const tx = db.transaction([STORE_MENU, STORE_ORDERS, STORE_META], "readwrite");
  const menuStore = tx.objectStore(STORE_MENU);
  const count = await reqToPromise(menuStore.count());
  if (count === 0) {
    for (const item of SEED_MENU_ITEMS) {
      menuStore.put(item);
    }
  }

  const metaStore = tx.objectStore(STORE_META);
  const nextIdRow = await reqToPromise<{ key: string; value: number } | undefined>(
    metaStore.get(META_NEXT_ID)
  );
  if (!nextIdRow) {
    const orderStore = tx.objectStore(STORE_ORDERS);
    const tomorrow = nextDayDateString();
    const demoOrders: StoredOrder[] = [
      {
        id: 1,
        reference: "CC-1001",
        customerName: "Rohan Mehta",
        phone: "9845012345",
        pickupTime: `${tomorrow}T10:30:00`,
        items: [
          { menuItemId: 4, name: "Classic Butter Croissant", quantity: 2, unitPrice: 100, lineTotal: 200 },
          { menuItemId: 7, name: "Almond Cinnamon Swirl", quantity: 1, unitPrice: 50, lineTotal: 50 },
        ],
        subtotal: 250,
        tax: 12.5,
        total: 262.5,
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        reference: "CC-1002",
        customerName: "Priya Krishnan",
        phone: "9900112233",
        pickupTime: `${tomorrow}T16:00:00`,
        items: [
          { menuItemId: 1, name: "Country Sourdough Boule", quantity: 1, unitPrice: 220, lineTotal: 220 },
          { menuItemId: 8, name: "Burnt Basque Cheesecake", quantity: 1, unitPrice: 320, lineTotal: 320 },
        ],
        subtotal: 540,
        tax: 27,
        total: 567,
        createdAt: new Date().toISOString(),
      },
    ];
    for (const demo of demoOrders) {
      orderStore.put(demo);
    }
    metaStore.put({ key: META_NEXT_ID, value: 3 });
  }
  await txDone(tx);
}

function nextDayDateString(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;
}

export async function browserFetchMenu(): Promise<MenuItem[]> {
  if (!hasIndexedDb()) {
    return [...memoryState.menu].sort((a, b) => a.id - b.id);
  }
  const db = await openDatabase();
  await ensureSeeded(db);
  const tx = db.transaction(STORE_MENU, "readonly");
  const items = await reqToPromise<MenuItem[]>(tx.objectStore(STORE_MENU).getAll());
  await txDone(tx);
  return items.sort((a, b) => a.id - b.id);
}

export async function browserSubmitOrder(
  values: OrderFormValues,
  items: CartEntry[],
  idempotencyKey: string
): Promise<OrderResponse> {
  const normalizedPickup = values.pickupTime.length === 16 ? `${values.pickupTime}:00` : values.pickupTime;
  const fieldErrors = validateOrderForm(values, items.length);
  if (Object.keys(fieldErrors).length > 0) {
    throw new BrowserDbError(400, "Please check the highlighted fields.", fieldErrors);
  }

  const merged = mergeQuantities(items);
  const menu = await browserFetchMenu();
  const menuById = new Map(menu.map((item) => [item.id, item]));

  const summaryItems: OrderItemSummary[] = [];
  for (const [menuItemId, quantity] of merged.entries()) {
    const menuItem = menuById.get(menuItemId);
    if (!menuItem) {
      throw new BrowserDbError(400, "One or more items are no longer available.", {
        items: `Unknown menu item ID: ${menuItemId}`,
      });
    }
    const lineTotal = (Math.round(menuItem.price * 100) * quantity) / 100;
    summaryItems.push({
      menuItemId,
      name: menuItem.name,
      quantity,
      unitPrice: menuItem.price,
      lineTotal,
    });
  }

  const totals = calculateCartTotals(
    summaryItems.map((line) => ({
      item: menuById.get(line.menuItemId)!,
      quantity: line.quantity,
      lineTotal: line.lineTotal,
    }))
  );

  if (!hasIndexedDb()) {
    const existing = idempotencyKey
      ? memoryState.orders.find((o) => o.idempotencyKey === idempotencyKey)
      : undefined;
    if (existing) return stripInternal(existing);
    const id = memoryState.nextId++;
    const stored: StoredOrder = {
      id,
      idempotencyKey: idempotencyKey || undefined,
      reference: `CC-${REFERENCE_BASE + id}`,
      customerName: values.customerName.trim(),
      phone: values.phone.trim(),
      pickupTime: normalizedPickup,
      items: summaryItems,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      createdAt: new Date().toISOString(),
    };
    memoryState.orders.push(stored);
    return stripInternal(stored);
  }

  const db = await openDatabase();
  await ensureSeeded(db);
  const tx = db.transaction([STORE_ORDERS, STORE_META], "readwrite");
  const orderStore = tx.objectStore(STORE_ORDERS);

  if (idempotencyKey) {
    const idx = orderStore.index("by_idempotency_key");
    const existing = await reqToPromise<StoredOrder | undefined>(idx.get(idempotencyKey));
    if (existing) {
      await txDone(tx);
      return stripInternal(existing);
    }
  }

  const metaStore = tx.objectStore(STORE_META);
  const nextRow = await reqToPromise<{ key: string; value: number } | undefined>(
    metaStore.get(META_NEXT_ID)
  );
  const id = nextRow?.value ?? 1;
  metaStore.put({ key: META_NEXT_ID, value: id + 1 });

  const stored: StoredOrder = {
    id,
    idempotencyKey: idempotencyKey || undefined,
    reference: `CC-${REFERENCE_BASE + id}`,
    customerName: values.customerName.trim(),
    phone: values.phone.trim(),
    pickupTime: normalizedPickup,
    items: summaryItems,
    subtotal: totals.subtotal,
    tax: totals.tax,
    total: totals.total,
    createdAt: new Date().toISOString(),
  };
  orderStore.add(stored);
  await txDone(tx);
  return stripInternal(stored);
}

export async function browserFetchAdminOrders(
  username: string,
  password: string
): Promise<OrderResponse[]> {
  const passwordHash = await hashPassword(password);
  const envPassword = import.meta.env?.VITE_DEMO_ADMIN_PASSWORD as string | undefined;
  const envUsername = (import.meta.env?.VITE_DEMO_ADMIN_USERNAME as string | undefined) || "owner";

  if (envPassword) {
    const envHash = await hashPassword(envPassword);
    if (username !== envUsername || passwordHash !== envHash) {
      throw new BrowserDbError(401, "Invalid username or password.");
    }
  } else {
    const saved = await getSavedAdminMeta();
    if (!saved) {
      // First owner sign-in in local browser mode sets the owner password hash locally.
      await saveAdminMeta({ username, passwordHash });
    } else if (saved.username !== username || saved.passwordHash !== passwordHash) {
      throw new BrowserDbError(401, "Invalid username or password.");
    }
  }

  const orders = await loadAllStoredOrders();
  return orders
    .sort((a, b) => a.pickupTime.localeCompare(b.pickupTime) || a.id - b.id)
    .map(stripInternal);
}

export async function hasBrowserAdminAccount(): Promise<boolean> {
  if (import.meta.env?.VITE_DEMO_ADMIN_PASSWORD) return true;
  return (await getSavedAdminMeta()) !== null;
}

export function resetMemoryBrowserDbForTests(): void {
  memoryState.menu = [...SEED_MENU_ITEMS];
  memoryState.orders = [];
  memoryState.nextId = 1;
  memoryState.admin = null;
}

function mergeQuantities(items: CartEntry[]): Map<number, number> {
  const merged = new Map<number, number>();
  for (const line of items) {
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new BrowserDbError(400, "Invalid item quantity.", {
        items: "Quantity must be between 1 and 20.",
      });
    }
    const nextQty = (merged.get(line.menuItemId) ?? 0) + line.quantity;
    if (nextQty > MAX_ITEM_QUANTITY) {
      throw new BrowserDbError(400, "Item quantity exceeds the allowed limit.", {
        items: `Maximum quantity per item is ${MAX_ITEM_QUANTITY}.`,
      });
    }
    merged.set(line.menuItemId, nextQty);
  }
  return merged;
}

function stripInternal(stored: StoredOrder): OrderResponse {
  const { id: _id, idempotencyKey: _key, ...response } = stored;
  return response;
}

async function loadAllStoredOrders(): Promise<StoredOrder[]> {
  if (!hasIndexedDb()) return [...memoryState.orders];
  const db = await openDatabase();
  await ensureSeeded(db);
  const tx = db.transaction(STORE_ORDERS, "readonly");
  const orders = await reqToPromise<StoredOrder[]>(tx.objectStore(STORE_ORDERS).getAll());
  await txDone(tx);
  return orders;
}

async function getSavedAdminMeta(): Promise<StoredAdminMeta | null> {
  if (!hasIndexedDb()) return memoryState.admin;
  const db = await openDatabase();
  await ensureSeeded(db);
  const tx = db.transaction(STORE_META, "readonly");
  const row = await reqToPromise<{ key: string; value: StoredAdminMeta } | undefined>(
    tx.objectStore(STORE_META).get(META_ADMIN)
  );
  await txDone(tx);
  return row?.value ?? null;
}

async function saveAdminMeta(meta: StoredAdminMeta): Promise<void> {
  if (!hasIndexedDb()) {
    memoryState.admin = meta;
    return;
  }
  const db = await openDatabase();
  await ensureSeeded(db);
  const tx = db.transaction(STORE_META, "readwrite");
  tx.objectStore(STORE_META).put({ key: META_ADMIN, value: meta });
  await txDone(tx);
}

async function hashPassword(password: string): Promise<string> {
  const data = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
