export type MenuCategory = "BREADS" | "PASTRIES" | "CAKES";
export type CategoryFilter = "ALL" | MenuCategory;

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  category: MenuCategory;
  price: number;
}

export interface CartEntry {
  menuItemId: number;
  quantity: number;
}

export interface CartLineItem {
  item: MenuItem;
  quantity: number;
  lineTotal: number;
}

export interface CartTotals {
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
}

export interface OrderItemSummary {
  menuItemId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderResponse {
  reference: string;
  customerName: string;
  phone: string;
  pickupTime: string;
  items: OrderItemSummary[];
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
}

export interface OrderFormValues {
  customerName: string;
  phone: string;
  pickupTime: string;
}

export type OrderFormErrors = Partial<Record<keyof OrderFormValues | "items", string>>;

export interface ApiErrorBody {
  message?: string;
  fieldErrors?: Record<string, string>;
}
