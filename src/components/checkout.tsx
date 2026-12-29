"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, FlaskConical, ShoppingBag } from "lucide-react";
import { cart, products } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { isEmail, useForm, type Errors } from "@/lib/form";
import { usePersisted } from "@/lib/persisted";
import { cents, fillCart, placeOrder, totals } from "@/lib/shop";
import type { Customer, Order } from "@/lib/types";
import { CartSummary } from "./cart-summary";
import { Button, ButtonLink } from "./ui/button";
import { Field, FormFailure, inputClass } from "./ui/field";
import { Photo } from "./ui/photo";
import { Empty, LoadError, LoadingRows } from "./ui/states";

interface Values extends Customer {
  payment: "approve" | "decline";
}

function validate(v: Values): Errors<Values> {
  const e: Errors<Values> = {};
  if (!isEmail(v.email)) e.email = "Enter an email address such as name@example.com.";
  if (v.name.trim().length < 2) e.name = "Enter your full name.";
  if (v.address.trim().length < 4) e.address = "Enter your street and number.";
  if (!v.city.trim()) e.city = "Enter your town or city.";
  if (!/^[\p{L}\d -]{3,12}$/u.test(v.postcode.trim())) e.postcode = "Enter 3 to 12 letters or numbers.";
  if (!v.country.trim()) e.country = "Enter your country.";
  return e;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function Checkout() {
  const { status, rows, error } = useCollection(products);
  const lines = fillCart(usePersisted(cart), rows);
  const [placed, setPlaced] = useState<Order | null>(null);
  const form = useForm<Values>({ email: "", name: "", address: "", city: "", postcode: "", country: "", payment: "approve" }, validate);
  const v = form.values;

  if (placed)
    return (
      <div className="mx-auto max-w-2xl px-4 pt-16 text-center md:px-8" role="status">
        <motion.div initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }} className="mx-auto grid size-20 place-items-center rounded-full bg-tag">
          <Check className="size-10" strokeWidth={3} aria-hidden />
        </motion.div>
        <h1 className="mt-8 text-5xl font-extrabold tracking-[-0.05em] md:text-6xl">Order {placed.id} is placed</h1>
        <p className="mx-auto mt-5 max-w-md text-lg text-muted">The total is {cents(placed.total)}. This is a demo, so no money was taken, no email is sent and nothing will arrive.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/orders/">See your orders</ButtonLink>
          <ButtonLink href="/shop/" look="outline">Keep shopping</ButtonLink>
        </div>
      </div>
    );

  const text = (key: keyof Customer, label: string, autoComplete: string, type = "text") => (
    <Field {...form.field(key)} label={label}>
      <input {...form.field(key).control} type={type} autoComplete={autoComplete} className={inputClass} value={v[key]} onChange={(e) => form.set(key, e.target.value)} />
    </Field>
  );

  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 md:px-8">
      <h1 className="mb-8 text-5xl font-extrabold tracking-[-0.05em] md:text-7xl">Checkout</h1>
      {status === "loading" && <LoadingRows />}
      {status === "error" && <LoadError what="your bag" detail={error} onRetry={() => products.reload()} />}
      {status === "ready" && lines.length === 0 && (
        <Empty icon={ShoppingBag} title="There is nothing to check out" body="Add something to your bag first.">
          <ButtonLink href="/shop/">Browse the shop</ButtonLink>
        </Empty>
      )}
      {lines.length > 0 && (
        <form
          noValidate
          className="grid gap-10 md:grid-cols-[1fr_21rem]"
          onSubmit={form.submit(async ({ payment, ...customer }) => {
            await wait(900); // Stands in for a payment provider's response time.
            if (payment === "decline") throw new Error("The demo card was declined, as chosen. Your bag is unchanged. Pick the approved card to continue.");
            const clean = Object.fromEntries(Object.entries(customer).map(([k, x]) => [k, x.trim()])) as unknown as Customer;
            const order = await placeOrder(lines, clean);
            setPlaced(order);
            window.scrollTo(0, 0);
          })}
        >
          <div className="space-y-10">
            <fieldset className="space-y-4">
              <legend className="mb-4 text-2xl font-bold tracking-tight">Where should it go?</legend>
              {text("email", "Email", "email", "email")}
              {text("name", "Full name", "name")}
              {text("address", "Address", "street-address")}
              <div className="grid gap-4 sm:grid-cols-3">
                {text("city", "Town or city", "address-level2")}
                {text("postcode", "Postcode", "postal-code")}
                {text("country", "Country", "country-name")}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-4 text-2xl font-bold tracking-tight">Payment</legend>
              <p className="mb-4 flex gap-2.5 rounded-control bg-wash p-4">
                <FlaskConical className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                Payment is simulated. No card details are asked for, and nothing is charged.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {([["approve", "Demo card, approved"], ["decline", "Demo card, declined"]] as const).map(([value, label]) => (
                  <label key={value} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-control border border-line-strong px-4 font-medium has-checked:border-accent has-checked:ring-1 has-checked:ring-accent">
                    <input type="radio" name="payment" value={value} checked={v.payment === value} onChange={() => form.set("payment", value)} className="size-5 accent-accent" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="self-start rounded-panel bg-wash p-6 md:sticky md:top-24">
            <ul className="mb-5 space-y-3">
              {lines.map(({ product: p, qty }) => (
                <li key={p.id} className="flex items-center gap-3">
                  <Photo src={p.image} alt="" sizes="56px" className="size-12 rounded-control" />
                  <span className="flex-1 text-sm leading-tight">{qty} × {p.name}</span>
                  <span className="text-sm font-semibold tabular-nums">{cents(p.price * qty)}</span>
                </li>
              ))}
            </ul>
            <CartSummary lines={lines} />
            <div className="mt-5 space-y-3">
              <FormFailure message={form.failure} />
              <Button type="submit" busy={form.busy} className="w-full">{form.busy ? "Checking the demo card" : `Place order, ${cents(totals(lines).total)}`}</Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
