"use client";

import { ShoppingBag } from "lucide-react";
import { cart, products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { fillCart } from "@/lib/shop";
import { CartLines } from "./cart-lines";
import { CartSummary } from "./cart-summary";
import { ButtonLink } from "./ui/button";
import { Empty, LoadError, LoadingRows } from "./ui/states";

export function CartPage() {
  const { status, rows, error } = useCollection(products);
  const lines = fillCart(usePersisted(cart), rows);
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 md:px-8">
      <h1 className="mb-8 text-5xl font-extrabold tracking-[-0.05em] md:text-7xl">Your bag</h1>
      {status === "loading" && <LoadingRows />}
      {status === "error" && <LoadError what="your bag" detail={error} onRetry={() => products.reload()} />}
      {status === "ready" && lines.length === 0 && (
        <Empty icon={ShoppingBag} title="Your bag is empty" body="Items you add will wait here, even if you close the tab.">
          <ButtonLink href="/shop/">Browse the shop</ButtonLink>
        </Empty>
      )}
      {lines.length > 0 && (
        <div className="grid gap-10 md:grid-cols-[1fr_20rem]">
          <CartLines lines={lines} />
          <div className="self-start rounded-panel bg-wash p-6 md:sticky md:top-24">
            <CartSummary lines={lines} />
            <ButtonLink href="/checkout/" className="mt-6 w-full">Go to checkout</ButtonLink>
          </div>
        </div>
      )}
    </div>
  );
}
