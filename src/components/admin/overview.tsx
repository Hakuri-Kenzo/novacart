"use client";

import { useState } from "react";
import { cents } from "@/lib/shop";
import type { Order, Product } from "@/lib/types";

const DAY = 86400000;

export function Overview({ items, sales }: { items: Product[]; sales: Order[] }) {
  const [today] = useState(() => new Date().setHours(0, 0, 0, 0));
  const kept = sales.filter((o) => o.status !== "Cancelled");
  const month = kept.filter((o) => +new Date(o.createdAt) >= today - 29 * DAY);
  const revenue = month.reduce((sum, o) => sum + o.total, 0);

  const days = Array.from({ length: 14 }, (_, i) => {
    const start = new Date(today);
    start.setDate(start.getDate() - (13 - i));
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const total = kept.filter((o) => +new Date(o.createdAt) >= +start && +new Date(o.createdAt) < +end).reduce((sum, o) => sum + o.total, 0);
    return { label: start.toLocaleDateString("en-GB", { day: "numeric", month: "short" }), total };
  });
  const peak = Math.max(1, ...days.map((d) => d.total));

  const sold = new Map<string, number>();
  for (const o of month) for (const i of o.items) sold.set(i.name, (sold.get(i.name) ?? 0) + i.price * i.qty);
  const top = [...sold].sort((a, b) => b[1] - a[1]).slice(0, 5);

  const stats = [
    ["Sales, last 30 days", cents(revenue)],
    ["Orders, last 30 days", month.length],
    ["Average order", month.length ? cents(Math.round(revenue / month.length)) : "None yet"],
    ["Stock at sale price", cents(items.reduce((sum, p) => sum + p.price * p.stock, 0))],
  ];

  return (
    <div className="space-y-12">
      <dl className="grid gap-px overflow-hidden rounded-panel bg-line sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="bg-wash p-5"><dt className="text-muted">{label}</dt><dd className="mt-2 text-3xl font-bold tracking-tight">{value}</dd></div>
        ))}
      </dl>
      <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <section>
          <h2 className="text-2xl">Sales by day</h2>
          <ul className="mt-5 flex h-56 items-end gap-0.5 border-b border-line-strong">
            {days.map((d) => (
              <li key={d.label} tabIndex={0} aria-label={`${d.label}: ${cents(d.total)}`} className="group relative flex h-full flex-1 items-end">
                <div className="w-full rounded-t bg-accent group-hover:bg-accent-strong" style={{ height: `${(d.total / peak) * 88}%` }} />
                <span className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-control bg-ink px-2 py-1 text-xs font-medium text-white group-hover:block group-focus:block">{d.label}, {cents(d.total)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex justify-between text-sm text-muted"><span>{days[0].label}</span><span>Today</span></div>
        </section>
        <section>
          <h2 className="text-2xl">Best sellers, last 30 days</h2>
          {top.length === 0 && <p className="mt-4 text-muted">Sales will be ranked here.</p>}
          <ol className="mt-3">
            {top.map(([name, total]) => <li key={name} className="flex justify-between border-b border-line py-3"><span>{name}</span><span className="font-semibold tabular-nums">{cents(total)}</span></li>)}
          </ol>
        </section>
      </div>
    </div>
  );
}
