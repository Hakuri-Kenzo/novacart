"use client";

import { useState } from "react";
import { products } from "@/lib/data";
import type { Product } from "@/lib/types";
import { cx } from "@/lib/utils";
import { Button } from "../ui/button";
import { inputClass } from "../ui/field";
import { Photo } from "../ui/photo";
import { withToast } from "../ui/toast";

export function Inventory({ rows }: { rows: Product[] }) {
  const [lowOnly, setLowOnly] = useState(false);
  const shown = rows.filter((p) => !lowOnly || p.stock <= p.lowStockAt).sort((a, b) => a.stock - a.lowStockAt - (b.stock - b.lowStockAt));
  return (
    <>
      <label className="mb-4 flex min-h-11 w-fit cursor-pointer items-center gap-2.5 font-medium">
        <input type="checkbox" className="size-5 accent-accent" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} /> Low stock only
      </label>
      <ul>{shown.map((p) => <StockRow key={`${p.id}-${p.stock}`} product={p} />)}</ul>
      {shown.length === 0 && <p className="border-t border-line py-8 text-muted">Everything is above its low-stock level.</p>}
    </>
  );
}

function StockRow({ product: p }: { product: Product }) {
  const [value, setValue] = useState(String(p.stock));
  const valid = /^\d{1,6}$/.test(value);
  const level = p.stock === 0 ? "Sold out" : p.stock <= p.lowStockAt ? "Low" : "Healthy";
  return (
    <li>
      <form
        className="grid grid-cols-[3.5rem_1fr] items-center gap-x-4 gap-y-2 border-t border-line py-3 sm:grid-cols-[3.5rem_1fr_7rem_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          if (valid) void withToast(() => products.update(p.id, { stock: Number(value) }), `${p.name} stock set to ${Number(value)}`);
        }}
      >
        <Photo src={p.image} alt="" sizes="56px" className="size-14 rounded-control" />
        <div><p className="font-semibold">{p.name}</p><p className="text-sm text-muted">Warn at {p.lowStockAt}</p></div>
        <p className={cx("col-start-2 text-sm font-semibold sm:col-start-auto", level === "Healthy" ? "text-muted" : "text-danger")}>{level}</p>
        <div className="col-start-2 flex gap-2 sm:col-start-auto">
          <input aria-label={`Stock of ${p.name}`} inputMode="numeric" aria-invalid={!valid || undefined} className={cx(inputClass, "w-24!")} value={value} onChange={(e) => setValue(e.target.value)} />
          <Button type="submit" look="outline" disabled={!valid || Number(value) === p.stock}>Save</Button>
        </div>
      </form>
    </li>
  );
}
