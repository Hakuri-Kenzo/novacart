"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { cart, products, wishlist } from "@/lib/data";
import { useCollection } from "@/lib/collection";
import { usePersisted } from "@/lib/persisted";
import { fillCart } from "@/lib/shop";
import { CATEGORIES } from "@/lib/types";
import { CartDrawer } from "./cart-drawer";
import { Dialog } from "./ui/dialog";

export function SiteHeader() {
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [bag, setBag] = useState(false);
  const saved = usePersisted(wishlist).length;
  const count = fillCart(usePersisted(cart), useCollection(products).rows).reduce((n, l) => n + l.qty, 0);

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    setMenu(false);
    router.push(q ? `/shop/?q=${encodeURIComponent(q)}` : "/shop/");
  }

  const searchBox = (id: string) => (
    <form role="search" onSubmit={search} className="relative">
      <label htmlFor={id} className="sr-only">Search products</label>
      <Search className="pointer-events-none absolute left-3 top-3 size-5 text-muted" aria-hidden />
      <input id={id} name="q" type="search" placeholder="Search" className="min-h-11 w-full rounded-control bg-wash pl-10 pr-3 text-base placeholder:text-muted" />
    </form>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper">
      <div className="mx-auto flex h-16 max-w-[86rem] items-center gap-6 px-4 md:px-8">
        <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" className="-ml-2 grid size-11 cursor-pointer place-items-center lg:hidden">
          <Menu className="size-6" aria-hidden />
        </button>
        <Link href="/" className="text-2xl font-extrabold tracking-[-0.05em] text-accent">NovaCart</Link>
        <nav aria-label="Categories" className="hidden lg:block">
          <ul className="flex">
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link href={`/shop/?category=${c}`} className="block rounded-control px-3 py-2.5 font-medium hover:bg-wash">{c}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto hidden w-60 md:block">{searchBox("header-search")}</div>
        <div className="ml-auto flex items-center md:ml-0">
          <Link href="/wishlist/" aria-label={`Wishlist: ${saved} saved`} className="relative grid size-11 place-items-center rounded-control hover:bg-wash">
            <Heart className="size-[1.35rem]" aria-hidden />
            {saved > 0 && <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-tag text-[0.65rem] font-bold">{saved}</span>}
          </Link>
          <button type="button" onClick={() => setBag(true)} aria-label={`Open bag: ${count} items`} className="ml-1 flex min-h-11 cursor-pointer items-center gap-2 rounded-control bg-ink px-4 font-semibold text-white hover:bg-accent">
            <ShoppingBag className="size-5" aria-hidden />
            <span className="tabular-nums">{count}</span>
          </button>
        </div>
      </div>
      <Dialog open={menu} onClose={() => setMenu(false)} title="Shop" side>
        {searchBox("menu-search")}
        <ul className="mt-6 text-3xl font-bold tracking-tight">
          {CATEGORIES.map((c) => (
            <li key={c}><Link className="block py-2.5" href={`/shop/?category=${c}`} onClick={() => setMenu(false)}>{c}</Link></li>
          ))}
        </ul>
        <ul className="mt-6 border-t border-line pt-4 text-lg">
          {[["/shop/", "Everything"], ["/orders/", "Your orders"], ["/admin/", "Store admin"]].map(([href, label]) => (
            <li key={href}><Link className="block py-2.5" href={href} onClick={() => setMenu(false)}>{label}</Link></li>
          ))}
        </ul>
      </Dialog>
      <CartDrawer open={bag} onClose={() => setBag(false)} />
    </header>
  );
}
