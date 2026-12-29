"use client";

import { useState } from "react";
import { PackageOpen } from "lucide-react";
import { cents, setOrderStatus } from "@/lib/shop";
import { ORDER_STATUSES, type Order, type OrderStatus } from "@/lib/types";
import { shortDate } from "@/lib/utils";
import { Confirm } from "../ui/dialog";
import { inputClass } from "../ui/field";
import { Empty } from "../ui/states";
import { withToast } from "../ui/toast";

export function OrderDesk({ rows }: { rows: Order[] }) {
  const [filter, setFilter] = useState("");
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const shown = rows.filter((o) => !filter || o.status === filter).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <>
      <label className="mb-5 inline-flex items-center gap-3 font-medium">Show
        <select className={inputClass} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All orders</option>
          {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      {shown.length === 0 && <Empty icon={PackageOpen} title="No orders here" body="Orders appear as soon as checkout finishes." />}
      <ul>
        {shown.map((o) => (
          <li key={o.id} className="grid gap-3 border-t border-line py-5 md:grid-cols-[8rem_1.2fr_1.4fr_6rem_10rem]">
            <div><p className="font-bold">{o.id}</p><p className="text-sm text-muted">{shortDate(o.createdAt)}</p></div>
            <div><p>{o.name}</p><p className="text-sm text-muted">{o.address}, {o.city}, {o.country}</p></div>
            <p>{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</p>
            <p className="font-semibold tabular-nums">{cents(o.total)}</p>
            <select
              aria-label={`Status of order ${o.id}`}
              disabled={o.status === "Cancelled"}
              className={inputClass}
              value={o.status}
              onChange={(e) => {
                const next = e.target.value as OrderStatus;
                if (next === "Cancelled") setCancelling(o);
                else void withToast(() => setOrderStatus(o, next), `${o.id} is now ${next.toLowerCase()}`);
              }}
            >
              {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </li>
        ))}
      </ul>
      <Confirm
        open={Boolean(cancelling)}
        title={`Cancel order ${cancelling?.id}?`}
        body="The items go back into stock. A cancelled order cannot be reopened."
        action="Cancel order"
        onClose={() => setCancelling(null)}
        onConfirm={() => cancelling && withToast(() => setOrderStatus(cancelling, "Cancelled"), `${cancelling.id} cancelled and restocked`)}
      />
    </>
  );
}
