import type { Metadata } from "next";
import { Wishlist } from "@/components/wishlist";

export const metadata: Metadata = { title: "Wishlist" };

export default function Page() {
  return (
    <div className="mx-auto max-w-[86rem] px-4 pt-10 md:px-8">
      <h1 className="mb-8 text-5xl font-extrabold tracking-[-0.05em] md:text-7xl">Wishlist</h1>
      <Wishlist />
    </div>
  );
}
