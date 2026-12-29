"use client";

import Link from "next/link";
import { useState } from "react";
import { PackageX } from "lucide-react";
import { cart, products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { FREE_SHIPPING_FROM, SHIPPING, addToCart, cents } from "@/lib/shop";
import { Quantity } from "./cart-lines";
import { PriceTag, ProductTile, WishButton } from "./product-tile";
import { Button, ButtonLink } from "./ui/button";
import { Photo } from "./ui/photo";
import { Empty, LoadError, Skeleton } from "./ui/states";
import { toast } from "./ui/toast";

export function ProductDetail({ id }: { id: string }) {
  const { status, rows, error } = useCollection(products);
  const [qty, setQty] = useState(1);
  const inBag = usePersisted(cart).find((l) => l.id === id)?.qty ?? 0;
  const p = rows.find((x) => x.id === id && x.visible);

  if (!p)
    return (
      <div className="mx-auto max-w-[86rem] px-4 pt-10 md:px-8">
        {status === "loading" && <Skeleton className="aspect-[2/1]" />}
        {status === "error" && <LoadError what="this product" detail={error} onRetry={() => products.reload()} />}
        {status === "ready" && (
          <Empty icon={PackageX} title="We no longer sell this" body="The product was removed from the shop.">
            <ButtonLink href="/shop/">Shop everything</ButtonLink>
          </Empty>
        )}
      </div>
    );

  const free = Math.max(0, p.stock - inBag);
  const chosen = Math.min(qty, Math.max(1, free));
  const related = rows.filter((x) => x.visible && x.category === p.category && x.id !== p.id).slice(0, 3);

  return (
    <article className="mx-auto max-w-[86rem] px-4 pt-4 md:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
        <div className="relative">
          <Photo src={p.image} alt={p.name} priority sizes="(min-width: 1024px) 56vw, 100vw" className="aspect-square w-full rounded-panel lg:aspect-auto lg:h-[min(80vh,46rem)]" />
          <PriceTag product={p} className="absolute bottom-6 right-0 text-2xl md:text-4xl" />
        </div>
        <div className="lg:py-6">
          <Link href={`/shop/?category=${p.category}`} className="inline-block py-2 font-medium text-accent underline underline-offset-4">{p.category}</Link>
          <h1 className="mt-1 text-5xl font-extrabold tracking-[-0.05em] md:text-6xl">{p.name}</h1>
          <p className="mt-5 text-xl font-medium leading-snug">{p.blurb}</p>
          <p className="mt-3 leading-relaxed text-muted">{p.description}</p>

          <div className="mt-7">
            {p.stock === 0 ? (
              <p className="font-semibold">Sold out. Save it to your wishlist to find it again.</p>
            ) : (
              <p className="font-semibold">{p.stock <= p.lowStockAt ? `Only ${p.stock} left` : "In stock"}</p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {p.stock > 0 && (
                <>
                  <Quantity name={p.name} qty={chosen} max={Math.max(1, free)} onChange={setQty} />
                  <Button
                    className="flex-1"
                    disabled={free === 0}
                    onClick={() => {
                      const added = addToCart(p, chosen);
                      toast(`${added} × ${p.name} added to your bag`);
                      setQty(1);
                    }}
                  >
                    {free === 0 ? "All in your bag" : "Add to bag"}
                  </Button>
                </>
              )}
              <WishButton product={p} className="border border-line-strong" />
            </div>
          </div>

          <h2 className="mt-10 text-xl">Details</h2>
          <ul className="mt-3 border-t border-line">
            {p.details.map((d) => <li key={d} className="border-b border-line py-2.5">{d}</li>)}
          </ul>
          <p className="mt-4 text-muted">Delivery is {cents(SHIPPING)}, or free from {cents(FREE_SHIPPING_FROM)}.</p>
        </div>
      </div>
      {related.length > 0 && (
        <section className="pt-20">
          <h2 className="text-4xl">More in {p.category.toLowerCase()}</h2>
          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:gap-x-5 lg:grid-cols-3">{related.map((x) => <ProductTile key={x.id} product={x} />)}</div>
        </section>
      )}
    </article>
  );
}
