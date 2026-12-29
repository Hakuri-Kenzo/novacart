import type { Metadata } from "next";
import { OrderHistory } from "@/components/order-history";

export const metadata: Metadata = { title: "Your orders" };

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10 md:px-8">
      <h1 className="text-5xl font-extrabold tracking-[-0.05em] md:text-7xl">Your orders</h1>
      <p className="mb-8 mt-4 text-muted">Demo orders placed from this browser.</p>
      <OrderHistory />
    </div>
  );
}
