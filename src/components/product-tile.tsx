"use client";

import Link from "next/link";
import { Heart, Plus } from "lucide-react";
import { wishlist } from "@/lib/data";
import { toggleId, usePersisted } from "@/lib/persisted";
import { seedProducts } from "@/lib/seed";
import { addToCart, cents, seededHref } from "@/lib/shop";
import type { Product } from "@/lib/types";
import { cx } from "@/lib/utils";
import { Photo } from "./ui/photo";
import { toast } from "./ui/toast";

export const seededIds = new Set(seedProducts.map((p) => p.id));

export function PriceTag({ product: p, className }: { product: Product; className?: string }) {
  return (
    <span className={cx("price-tag", className)}>
      {cents(p.price)}
      {p.wasPrice && <s className="text-[0.75em] font-medium"><span className="sr-only">Was </span>{cents(p.wasPrice)}</s>}
    </span>
  );
}

export function WishButton({ product: p, className }: { product: Product; className?: string }) {
  const saved = usePersisted(wishlist).includes(p.id);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${p.name} to wishlist`}
      onClick={() => toast(toggleId(wishlist, p.id) ? `${p.name} saved to wishlist` : `${p.name} removed from wishlist`)}
      className={cx("grid size-11 cursor-pointer place-items-center rounded-full bg-white hover:bg-wash", className)}
    >
      <Heart className={cx("size-5", saved && "fill-accent text-accent")} aria-hidden />
    </button>
  );
}

export function quickAdd(p: Product) {
  const added = addToCart(p);
  if (added) toast(`${p.name} added to your bag`);
  else toast(`You already have all ${p.stock} in your bag`, "bad");
}

export function ProductTile({ product: p, className }: { product: Product; className?: string }) {
  return (
    <article className={cx("group relative flex flex-col", className)}>
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-panel bg-wash">
        <Photo src={p.image} alt={p.name} sizes="(min-width: 1024px) 30vw, 50vw" className="aspect-square size-full transition-transform duration-500 group-hover:scale-[1.04]" />
        <PriceTag product={p} className="absolute bottom-3 right-0 text-sm sm:text-lg" />
        {p.stock === 0 && <p className="absolute left-3 top-3 rounded-control bg-white px-2.5 py-1 text-sm font-semibold">Sold out</p>}
      </div>
      <div className="flex items-start justify-between gap-2 pt-3">
        <div className="min-w-0">
          <h3 className="text-lg leading-tight tracking-tight sm:text-xl">
            <Link href={seededHref(p.id, seededIds)} className="after:absolute after:inset-0">{p.name}</Link>
          </h3>
          <p className="mt-1 hidden text-muted sm:block">{p.blurb}</p>
        </div>
        {p.stock > 0 && (
          <button type="button" onClick={() => quickAdd(p)} aria-label={`Add ${p.name} to bag`} className="relative z-10 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-accent text-white hover:bg-accent-strong">
            <Plus className="size-5" aria-hidden />
          </button>
        )}
      </div>
      <WishButton product={p} className="absolute right-3 top-3 z-10" />
    </article>
  );
}
