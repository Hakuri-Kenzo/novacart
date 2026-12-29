"use client";

import { PackageOpen } from "lucide-react";
import { myOrders, orders, products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { addToCart, cents } from "@/lib/shop";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { cx, shortDate } from "@/lib/utils";
import { Button, ButtonLink } from "./ui/button";
import { Photo } from "./ui/photo";
import { Empty } from "./ui/states";
import { toast } from "./ui/toast";

const steps = ORDER_STATUSES.filter((s) => s !== "Cancelled");

export function Progress({ status }: { status: OrderStatus }) {
  if (status === "Cancelled") return <p className="font-semibold text-danger">Cancelled</p>;
  const at = steps.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-1.5" aria-label={`Progress: ${status}`}>
      {steps.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className={cx("border-t-4 pt-1.5 text-sm", i <= at ? "border-accent font-semibold" : "border-line text-muted")}>{s}</li>
      ))}
    </ol>
  );
}

export function OrderHistory() {
  const mine = usePersisted(myOrders);
  const { rows } = useCollection(orders);
  const catalogue = useCollection(products).rows;
  // Staff may have moved an order on since it was placed, so prefer the live copy.
  const list = mine.map((o) => rows.find((r) => r.id === o.id && r.createdAt === o.createdAt) ?? o);

  if (!list.length)
    return (
      <Empty icon={PackageOpen} title="No orders yet" body="Try the demo checkout. It takes under a minute and nothing is charged.">
        <ButtonLink href="/shop/">Browse the shop</ButtonLink>
      </Empty>
    );

  function again(order: Order) {
    let added = 0;
    for (const item of order.items) {
      const p = catalogue.find((x) => x.id === item.productId && x.visible);
      if (p) added += addToCart(p, item.qty);
    }
    if (added) toast(`${added} ${added === 1 ? "item" : "items"} added to your bag`);
    else toast("Those items are out of stock or already in your bag", "bad");
  }

  return (
    <ul className="space-y-5">
      {list.map((o) => (
        <li key={o.id + o.createdAt} className="rounded-panel border border-line p-5 md:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl">Order {o.id}</h2>
            <p className="text-muted">{shortDate(o.createdAt)}, <span className="font-semibold text-ink">{cents(o.total)}</span></p>
          </div>
          <div className="my-5"><Progress status={o.status} /></div>
          <ul className="space-y-3">
            {o.items.map((i) => (
              <li key={i.productId} className="flex items-center gap-4">
                <Photo src={i.image} alt="" sizes="64px" className="size-14 rounded-control" />
                <span className="flex-1">{i.qty} × {i.name}</span>
                <span className="tabular-nums">{cents(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <Button look="outline" small className="mt-5" onClick={() => again(o)}>Buy again</Button>
        </li>
      ))}
    </ul>
  );
}
