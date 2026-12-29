"use client";

import { Heart } from "lucide-react";
import { products, wishlist } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { ProductTile } from "./product-tile";
import { ButtonLink } from "./ui/button";
import { Empty, LoadError, LoadingRows } from "./ui/states";

export function Wishlist() {
  const ids = usePersisted(wishlist);
  const { status, rows, error } = useCollection(products);
  if (status === "loading") return <LoadingRows />;
  if (status === "error") return <LoadError what="your wishlist" detail={error} onRetry={() => products.reload()} />;
  const saved = rows.filter((p) => p.visible && ids.includes(p.id));
  if (!saved.length)
    return (
      <Empty icon={Heart} title="Nothing saved yet" body="Press the heart on a product to keep it here for later.">
        <ButtonLink href="/shop/">Browse the shop</ButtonLink>
      </Empty>
    );
  return <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:gap-x-5 lg:grid-cols-3">{saved.map((p) => <ProductTile key={p.id} product={p} />)}</div>;
}
