"use client";

import { products } from "@/lib/data";
import { useForm, type Errors } from "@/lib/form";
import { photoUrl } from "@/lib/photo-url";
import { CATEGORIES, type Category, type Product } from "@/lib/types";
import { newId, slugify } from "@/lib/utils";
import { Button } from "../ui/button";
import { Field, FormFailure, inputClass } from "../ui/field";
import { toast } from "../ui/toast";

interface Values {
  name: string;
  category: Category;
  price: string;
  wasPrice: string;
  stock: string;
  lowStockAt: string;
  image: string;
  blurb: string;
  description: string;
  details: string;
  visible: boolean;
}

const isMoney = (s: string) => /^\d{1,6}(\.\d{1,2})?$/.test(s.trim()) && Number(s) > 0;
const isCount = (s: string) => /^\d{1,6}$/.test(s.trim());
const toCents = (s: string) => Math.round(Number(s) * 100);
const isLink = (s: string) => {
  try {
    return new URL(s.trim()).protocol === "https:";
  } catch {
    return false;
  }
};

function validate(v: Values): Errors<Values> {
  const e: Errors<Values> = {};
  if (v.name.trim().length < 2) e.name = "Enter a name of at least 2 characters.";
  if (!isMoney(v.price)) e.price = "Enter an amount such as 49 or 49.50.";
  if (v.wasPrice && (!isMoney(v.wasPrice) || Number(v.wasPrice) <= Number(v.price))) e.wasPrice = "Must be higher than the price, or blank.";
  if (!isCount(v.stock)) e.stock = "Enter a whole number.";
  if (!isCount(v.lowStockAt)) e.lowStockAt = "Enter a whole number.";
  if (!isLink(v.image)) e.image = "Enter a full link starting with https://";
  if (v.blurb.trim().length < 5) e.blurb = "Write one short sentence.";
  return e;
}

export function ProductForm({ product: p, takenIds, onDone }: { product: Product | null; takenIds: string[]; onDone: () => void }) {
  const dollars = (n: number | null | undefined) => (n ? String(n / 100) : "");
  const form = useForm<Values>(
    {
      name: p?.name ?? "",
      category: p?.category ?? "Seating",
      price: dollars(p?.price),
      wasPrice: dollars(p?.wasPrice),
      stock: String(p?.stock ?? 0),
      lowStockAt: String(p?.lowStockAt ?? 5),
      image: p ? photoUrl(p.image, 1600) : "",
      blurb: p?.blurb ?? "",
      description: p?.description ?? "",
      details: (p?.details ?? []).join("\n"),
      visible: p?.visible ?? true,
    },
    validate,
  );
  const v = form.values;
  const text = (key: Exclude<keyof Values, "visible" | "category">, label: string, numeric = false) => (
    <Field {...form.field(key)} label={label}>
      <input {...form.field(key).control} inputMode={numeric ? "decimal" : undefined} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value)} />
    </Field>
  );
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={form.submit(async (x) => {
        const record = {
          name: x.name.trim(),
          category: x.category,
          price: toCents(x.price),
          wasPrice: x.wasPrice ? toCents(x.wasPrice) : null,
          stock: Number(x.stock),
          lowStockAt: Number(x.lowStockAt),
          image: x.image.trim(),
          blurb: x.blurb.trim(),
          description: x.description.trim(),
          details: x.details.split("\n").map((s) => s.trim()).filter(Boolean),
          visible: x.visible,
        };
        if (p) await products.update(p.id, record);
        else {
          const slug = slugify(record.name);
          await products.insert({ id: slug && slug !== "view" && !takenIds.includes(slug) ? slug : newId("item"), ...record, createdAt: new Date().toISOString() });
        }
        toast(p ? `${record.name} updated` : `${record.name} added to the shop`);
        onDone();
      })}
    >
      <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
        {text("name", "Name")}
        <Field {...form.field("category")} label="Category">
          <select {...form.field("category").control} className={inputClass} value={v.category} onChange={(e) => form.set("category", e.target.value as Category)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
        {text("price", "Price in USD", true)}
        {text("wasPrice", "Was (optional)", true)}
        {text("stock", "In stock", true)}
        {text("lowStockAt", "Warn at", true)}
      </div>
      {text("image", "Photo link")}
      {text("blurb", "Short description")}
      <Field {...form.field("description")} label="Full description">
        <textarea {...form.field("description").control} rows={4} className={inputClass} value={v.description} onChange={(e) => form.set("description", e.target.value)} />
      </Field>
      <Field {...form.field("details")} label="Details" hint="One per line, such as size or material.">
        <textarea {...form.field("details").control} rows={4} className={inputClass} value={v.details} onChange={(e) => form.set("details", e.target.value)} />
      </Field>
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 font-medium">
        <input type="checkbox" className="size-5 accent-accent" checked={v.visible} onChange={(e) => form.set("visible", e.target.checked)} /> Show in the shop
      </label>
      <FormFailure message={form.failure} />
      <div className="flex justify-end gap-3">
        <Button look="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" busy={form.busy}>{p ? "Save changes" : "Add to shop"}</Button>
      </div>
    </form>
  );
}
