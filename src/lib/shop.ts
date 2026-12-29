import { rowFromDb } from "./collection";
import { cart, myOrders, orders, products } from "./data";
import { getSupabase, hasBackend } from "./supabase";
import type { CartLine, Customer, Order, OrderStatus, Product } from "./types";
import { money } from "./utils";

export const FREE_SHIPPING_FROM = 15000;
export const SHIPPING = 1200;

export const cents = (amount: number) => money(amount / 100, "USD", amount % 100 ? 2 : 0);

export const seededHref = (id: string, seeded: Set<string>) =>
  seeded.has(id) ? `/product/${id}/` : `/product/view/?id=${encodeURIComponent(id)}`;

export interface FilledLine {
  product: Product;
  qty: number;
}

/** Joins the cart to live products, dropping what is gone and capping at stock. */
export function fillCart(lines: CartLine[], rows: Product[]): FilledLine[] {
  return lines.flatMap(({ id, qty }) => {
    const product = rows.find((p) => p.id === id && p.visible);
    const capped = Math.min(qty, product?.stock ?? 0);
    return product && capped > 0 ? [{ product, qty: capped }] : [];
  });
}

export function totals(lines: FilledLine[]) {
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
  return { subtotal, shipping, total: subtotal + shipping };
}

/** Adds to the cart without passing available stock. Returns how many were added. */
export function addToCart(product: Product, qty = 1): number {
  const inCart = cart.get().find((l) => l.id === product.id)?.qty ?? 0;
  const next = Math.min(product.stock, inCart + qty);
  setQty(product.id, next);
  return next - inCart;
}

export function setQty(id: string, qty: number) {
  cart.set((lines) => {
    if (qty <= 0) return lines.filter((l) => l.id !== id);
    return lines.some((l) => l.id === id) ? lines.map((l) => (l.id === id ? { id, qty } : l)) : [...lines, { id, qty }];
  });
}

/**
 * With Supabase, the place_order function re-reads prices and stock inside one
 * transaction, so a tampered browser cannot change what an order costs.
 */
export async function placeOrder(lines: FilledLine[], customer: Customer): Promise<Order> {
  let order: Order;
  if (hasBackend) {
    const db = await getSupabase();
    const { data, error } = await db.rpc("place_order", {
      p_items: lines.map((l) => ({ product_id: l.product.id, qty: l.qty })),
      p_customer: customer,
    });
    if (error) throw new Error(error.message);
    order = rowFromDb<Order>(data as object);
    void products.reload();
  } else {
    const numbers = orders.getSnapshot().rows.map((o) => Number(o.id.replace(/\D/g, "")) || 0);
    order = {
      id: `NC-${Math.max(1048, ...numbers) + 1}`,
      ...customer,
      items: lines.map(({ product: p, qty }) => ({ productId: p.id, name: p.name, price: p.price, qty, image: p.image })),
      ...totals(lines),
      status: "Placed",
      createdAt: new Date().toISOString(),
    };
    for (const { product, qty } of lines) await products.update(product.id, { stock: product.stock - qty });
    await orders.insert(order);
  }
  myOrders.set((mine) => [order, ...mine]);
  cart.set([]);
  return order;
}

/** Cancelling puts the items back in stock. A cancelled order cannot be reopened. */
export async function setOrderStatus(order: Order, status: OrderStatus) {
  await orders.update(order.id, { status });
  if (status !== "Cancelled") return;
  if (hasBackend) return products.reload();
  for (const item of order.items) {
    const product = products.getSnapshot().rows.find((p) => p.id === item.productId);
    if (product) await products.update(product.id, { stock: product.stock + item.qty });
  }
}

export const SORTS = {
  newest: "Newest",
  "price-low": "Price, low to high",
  "price-high": "Price, high to low",
  name: "Name, A to Z",
} as const;
export type Sort = keyof typeof SORTS;

export interface Query {
  q: string;
  category: string;
  sort: Sort;
  inStock: boolean;
  reduced: boolean;
}

export function searchProducts(rows: Product[], { q, category, sort, inStock, reduced }: Query): Product[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows
    .filter((p) => {
      const text = `${p.name} ${p.category} ${p.blurb} ${p.details.join(" ")}`.toLowerCase();
      return p.visible && words.every((w) => text.includes(w)) && (!category || p.category === category) && (!inStock || p.stock > 0) && (!reduced || p.wasPrice !== null);
    })
    .sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "name") return a.name.localeCompare(b.name);
      return b.createdAt.localeCompare(a.createdAt);
    });
}
