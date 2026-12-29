export const CATEGORIES = ["Seating", "Lighting", "Table", "Audio", "Carry"] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Product {
  id: string;
  name: string;
  category: Category;
  /** US cents, so totals never pick up rounding errors. */
  price: number;
  /** Earlier price in cents when reduced, otherwise null. */
  wasPrice: number | null;
  image: string;
  blurb: string;
  description: string;
  details: string[];
  stock: number;
  lowStockAt: number;
  visible: boolean;
  createdAt: string;
}

export interface CartLine {
  id: string;
  qty: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  image: string;
}

export const ORDER_STATUSES = ["Placed", "Packed", "Shipped", "Delivered", "Cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Customer {
  name: string;
  email: string;
  address: string;
  city: string;
  postcode: string;
  country: string;
}

export interface Order extends Customer {
  id: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
}
