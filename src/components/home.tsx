"use client";

import Link from "next/link";
import { products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { seedProducts } from "@/lib/seed";
import { cx } from "@/lib/utils";
import { PriceTag, ProductTile } from "./product-tile";
import { Photo } from "./ui/photo";

export function HeroTile({ id, className }: { id: string; className?: string }) {
  const { rows } = useCollection(products);
  const p = rows.find((x) => x.id === id && x.visible) ?? seedProducts.find((x) => x.id === id)!;
  return (
    <Link href={`/product/${id}/`} className={cx("group relative block min-h-52 overflow-hidden rounded-panel bg-wash", className)}>
      <Photo src={p.image} alt={p.name} priority sizes="(min-width: 1024px) 55vw, 100vw" className="absolute inset-0 size-full transition-transform duration-700 group-hover:scale-[1.03]" />
      <span className="absolute bottom-3 left-3 rounded-control bg-white px-3 py-1.5 text-sm font-semibold md:text-base">{p.name}</span>
      <PriceTag product={p} className={cx("absolute right-0 top-4 md:text-xl", id === "orbit-headphones" && "bg-white!")} />
    </Link>
  );
}

export function FeaturedProducts() {
  const { rows } = useCollection(products);
  const reduced = rows.filter((p) => p.visible && p.wasPrice && p.stock > 0);
  if (!reduced.length) return null;
  return (
    <section className="pt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-4xl md:text-6xl">Lower this week</h2>
        <Link href="/shop/?reduced=1" className="py-2 font-semibold text-accent underline underline-offset-4">See everything reduced</Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-5">
        {reduced.slice(0, 3).map((p, i) => <ProductTile key={p.id} product={p} className={i === 2 ? "hidden md:flex" : undefined} />)}
      </div>
    </section>
  );
}
