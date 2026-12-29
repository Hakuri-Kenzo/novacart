"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { products } from "@/lib/data";
import { cents } from "@/lib/shop";
import type { Product } from "@/lib/types";
import { Button } from "../ui/button";
import { Confirm, Dialog } from "../ui/dialog";
import { inputClass } from "../ui/field";
import { Photo } from "../ui/photo";
import { withToast } from "../ui/toast";
import { ProductForm } from "./product-form";

export function ProductManager({ rows }: { rows: Product[] }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [removing, setRemoving] = useState<Product | null>(null);
  const shown = rows.filter((p) => `${p.name} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <div className="mb-5 flex flex-wrap gap-3">
        <input type="search" aria-label="Find a product" placeholder="Find by name or category" className={`${inputClass} max-w-sm flex-1`} value={query} onChange={(e) => setQuery(e.target.value)} />
        <Button onClick={() => setEditing("new")}><Plus className="size-4" aria-hidden /> Add product</Button>
      </div>
      <ul>
        {shown.map((p) => (
          <li key={p.id} className="grid grid-cols-[3.5rem_1fr] items-center gap-x-4 gap-y-1 border-t border-line py-3 sm:grid-cols-[3.5rem_1fr_6rem_6rem_auto]">
            <Photo src={p.image} alt="" sizes="56px" className="size-14 rounded-control" />
            <div><p className="font-semibold">{p.name}</p><p className="text-sm text-muted">{p.category}</p></div>
            <p className="col-start-2 tabular-nums sm:col-start-auto">{cents(p.price)}</p>
            <p className="col-start-2 text-muted sm:col-start-auto">{p.visible ? "On sale" : "Hidden"}</p>
            <div className="col-start-2 -ml-3 flex sm:col-start-auto sm:ml-0">
              <Button look="quiet" small aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Pencil className="size-4" aria-hidden /> Edit</Button>
              <Button look="quiet" small aria-label={`Delete ${p.name}`} onClick={() => setRemoving(p)}><Trash2 className="size-4" aria-hidden /> Delete</Button>
            </div>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="border-t border-line py-8 text-muted">No product matches that search.</p>}
      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title={editing === "new" ? "Add product" : `Edit ${editing?.name ?? ""}`} wide>
        {editing && <ProductForm product={editing === "new" ? null : editing} takenIds={rows.map((p) => p.id)} onDone={() => setEditing(null)} />}
      </Dialog>
      <Confirm
        open={Boolean(removing)}
        title={`Delete ${removing?.name}?`}
        body="It leaves the shop and any open bags. Past orders keep their record of it."
        action="Delete product"
        onClose={() => setRemoving(null)}
        onConfirm={() => removing && withToast(() => products.remove(removing.id), `${removing.name} deleted`)}
      />
    </>
  );
}
