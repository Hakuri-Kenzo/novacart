import Link from "next/link";
import { CATEGORIES } from "@/lib/types";

const link = "inline-block py-1.5 underline-offset-4 hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-accent text-white">
      <div className="mx-auto max-w-[86rem] px-4 pt-14 md:px-8">
        <div className="grid gap-10 sm:grid-cols-[1fr_1fr_1.6fr]">
          <ul>{CATEGORIES.map((c) => <li key={c}><Link className={link} href={`/shop/?category=${c}`}>{c}</Link></li>)}</ul>
          <ul>
            <li><Link className={link} href="/orders/">Your orders</Link></li>
            <li><Link className={link} href="/wishlist/">Wishlist</Link></li>
            <li><Link className={link} href="/admin/">Store admin</Link></li>
            <li><a className={link} href="https://github.com/Hakuri-Kenzo/novacart">Source code</a></li>
          </ul>
          <p className="max-w-md sm:justify-self-end">
            A portfolio demonstration. Nothing here is for sale, no payment is taken and nothing is shipped. Product
            names are invented, and the photographs are stock images from Unsplash.
          </p>
        </div>
        <p aria-hidden className="mt-10 select-none overflow-hidden whitespace-nowrap text-[23.5vw] font-extrabold leading-[0.72] tracking-[-0.07em] text-white/15 lg:text-[21rem]">NovaCart</p>
      </div>
    </footer>
  );
}
