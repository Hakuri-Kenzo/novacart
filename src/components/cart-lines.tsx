"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { cents, seededHref, setQty, type FilledLine } from "@/lib/shop";
import { seededIds } from "./product-tile";
import { Photo } from "./ui/photo";

export function CartLines({ lines, onNavigate }: { lines: FilledLine[]; onNavigate?: () => void }) {
  return (
    <ul>
      <AnimatePresence initial={false}>
        {lines.map(({ product: p, qty }) => (
          <motion.li key={p.id} layout exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="flex gap-4 overflow-hidden border-b border-line py-4">
            <Photo src={p.image} alt="" sizes="96px" className="size-24 shrink-0 rounded-control" />
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <div className="flex justify-between gap-3">
                <Link href={seededHref(p.id, seededIds)} onClick={onNavigate} className="font-semibold leading-tight underline-offset-4 hover:underline">{p.name}</Link>
                <span className="shrink-0 font-semibold tabular-nums">{cents(p.price * qty)}</span>
              </div>
              <div className="flex items-end justify-between">
                <Quantity name={p.name} qty={qty} max={p.stock} onChange={(n) => setQty(p.id, n)} />
                <button type="button" onClick={() => setQty(p.id, 0)} aria-label={`Remove ${p.name}`} className="min-h-10 cursor-pointer px-1 text-sm text-muted underline underline-offset-4 hover:text-ink">Remove</button>
              </div>
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

export function Quantity({ name, qty, max, onChange }: { name: string; qty: number; max: number; onChange: (qty: number) => void }) {
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center rounded-control border border-line-strong">
      <button type="button" aria-label="One fewer" disabled={qty <= 1} onClick={() => onChange(qty - 1)} className="grid size-10 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-35"><Minus className="size-4" aria-hidden /></button>
      <span aria-live="polite" className="min-w-7 text-center font-semibold tabular-nums">{qty}</span>
      <button type="button" aria-label="One more" disabled={qty >= max} onClick={() => onChange(qty + 1)} className="grid size-10 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-35"><Plus className="size-4" aria-hidden /></button>
    </div>
  );
}
