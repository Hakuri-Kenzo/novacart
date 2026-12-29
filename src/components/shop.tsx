"use client";

import { useSearchParams } from "next/navigation";
import { SearchX } from "lucide-react";
import { products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { SORTS, searchProducts, type Sort } from "@/lib/shop";
import { CATEGORIES } from "@/lib/types";
import { replaceQuery } from "@/lib/url";
import { cx } from "@/lib/utils";
import { ProductTile } from "./product-tile";
import { Button } from "./ui/button";
import { inputClass } from "./ui/field";
import { Empty, LoadError, Skeleton } from "./ui/states";

export function Shop() {
  const params = useSearchParams();
  const { status, rows, error } = useCollection(products);
  const sortParam = params.get("sort") ?? "";
  const query = {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    sort: (sortParam in SORTS ? sortParam : "newest") as Sort,
    inStock: params.get("stock") === "1",
    reduced: params.get("reduced") === "1",
  };
  const results = searchProducts(rows, query);

  function update(patch: Record<string, string>) {
    const next = new URLSearchParams(window.location.search);
    for (const [k, v] of Object.entries(patch)) if (v) next.set(k, v); else next.delete(k);
    replaceQuery(next.toString());
  }

  const title = query.q ? `Results for “${query.q}”` : query.category || (query.reduced ? "Reduced" : "Everything");
  const toggle = (label: string, on: boolean, key: string) => (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 whitespace-nowrap font-medium">
      <input type="checkbox" checked={on} onChange={(e) => update({ [key]: e.target.checked ? "1" : "" })} className="size-5 accent-accent" />
      {label}
    </label>
  );

  return (
    <>
      <h1 className="text-5xl font-extrabold tracking-[-0.05em] [overflow-wrap:anywhere] md:text-8xl">{title}</h1>
      <div className="mt-8 flex flex-col gap-4 border-b border-line pb-5 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label="Category" className="-mx-4 flex gap-1.5 overflow-x-auto px-4 py-1 lg:mx-0 lg:px-0">
          {["", ...CATEGORIES].map((c) => (
            <button key={c || "all"} type="button" aria-pressed={query.category === c} onClick={() => update({ category: c })} className={cx("min-h-11 shrink-0 cursor-pointer rounded-control px-4 font-semibold", query.category === c ? "bg-ink text-white" : "bg-wash hover:bg-line")}>
              {c || "All"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {toggle("In stock", query.inStock, "stock")}
          {toggle("Reduced", query.reduced, "reduced")}
          <select aria-label="Sort" className={cx(inputClass, "w-auto!")} value={query.sort} onChange={(e) => update({ sort: e.target.value === "newest" ? "" : e.target.value })}>
            {Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>
      <p role="status" className="py-5 text-muted">{status === "ready" ? `${results.length} ${results.length === 1 ? "product" : "products"}` : "Loading products"}</p>
      {status === "loading" && <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="aspect-square" />)}</div>}
      {status === "error" && <LoadError what="the products" detail={error} onRetry={() => products.reload()} />}
      {status === "ready" && results.length === 0 && (
        <Empty icon={SearchX} title="Nothing matches" body="Try a shorter search, or clear the filters to see everything.">
          <Button look="outline" onClick={() => replaceQuery("")}>Clear search and filters</Button>
        </Empty>
      )}
      <div className="grid grid-cols-2 gap-x-3 gap-y-9 md:gap-x-5 lg:grid-cols-3">
        {results.map((p) => <ProductTile key={p.id} product={p} />)}
      </div>
    </>
  );
}
