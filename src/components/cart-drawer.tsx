"use client";

import { ShoppingBag } from "lucide-react";
import { cart, products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { fillCart } from "@/lib/shop";
import { CartLines } from "./cart-lines";
import { CartSummary } from "./cart-summary";
import { ButtonLink } from "./ui/button";
import { Dialog } from "./ui/dialog";
import { Empty } from "./ui/states";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lines = fillCart(usePersisted(cart), useCollection(products).rows);
  return (
    <Dialog open={open} onClose={onClose} title="Your bag" side>
      {lines.length === 0 ? (
        <Empty icon={ShoppingBag} title="Your bag is empty" body="Items you add will wait here, even if you close the tab.">
          <ButtonLink href="/shop/" onClick={onClose}>Browse the shop</ButtonLink>
        </Empty>
      ) : (
        <>
          <div className="-mx-5 min-h-0 flex-1 overflow-y-auto px-5"><CartLines lines={lines} onNavigate={onClose} /></div>
          <div className="border-t border-line pt-5">
            <CartSummary lines={lines} />
            <div className="mt-5 grid gap-2">
              <ButtonLink href="/checkout/" onClick={onClose}>Go to checkout</ButtonLink>
              <ButtonLink href="/cart/" look="quiet" onClick={onClose}>View bag</ButtonLink>
            </div>
          </div>
        </>
      )}
    </Dialog>
  );
}
