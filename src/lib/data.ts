import { Collection } from "./collection";
import { Persisted } from "./persisted";
import { seedOrders, seedProducts } from "./seed";
import type { CartLine, Order, Product } from "./types";

export const products = new Collection<Product>({
  table: "products",
  storagePrefix: "novacart",
  seed: seedProducts,
  orderBy: "createdAt",
  prerender: true,
});

export const orders = new Collection<Order>({
  table: "orders",
  storagePrefix: "novacart",
  seed: seedOrders,
  orderBy: "createdAt",
});

export const cart = new Persisted<CartLine[]>("novacart:cart", []);
export const wishlist = new Persisted<string[]>("novacart:wishlist", []);
/** This visitor's own orders, kept so they can see them without an account. */
export const myOrders = new Persisted<Order[]>("novacart:my-orders", []);
